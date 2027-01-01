//! Lessons, areas and role paths. The texts ship with Niteni, the progress is yours.

use std::collections::HashMap;

use axum::{
    Json, Router,
    extract::{Path, Query},
    http::{HeaderValue, header::CONTENT_TYPE},
    response::{IntoResponse, Response},
    routing::{get, post, put},
};
use niteni_content::{Curriculum, curriculum, film, sound};
use niteni_core::{
    Date,
    lesson::{
        Area, AreaSummary, AreaText, AttemptInput, LearnMap, LearnState, Lesson, LessonNoteInput,
        LessonSummary, LessonText, MyPath, Named, PathSummary, PathText, RolePath, Tick, TickKind,
    },
};
use niteni_store::{Learned, Store, StoreError};
use serde::Deserialize;
use ts_rs::TS;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(map))
        .route("/lessons", get(search))
        .route("/lessons/{key}", get(lesson))
        .route("/lessons/{key}/attempts", post(attempt))
        .route("/lessons/{key}/note", put(note))
        .route("/lessons/{key}/practice", put(practice))
        .route("/films/{key}/voice", get(voice))
        .route("/areas/{key}", get(area))
        .route("/paths/{key}", get(path))
        .route("/paths/{key}/follow", put(follow))
        .route("/paths/{key}/ticks", put(tick))
}

/// What someone did with every lesson, on one day.
struct Progressed {
    learned: HashMap<String, Learned>,
    /// The role path that they follow.
    mine: Option<String>,
    today: Date,
}

impl Progressed {
    fn load(store: &Store) -> Result<Self, StoreError> {
        Ok(Self {
            learned: store.learned()?,
            mine: store.my_path()?,
            today: store.today(),
        })
    }

    fn summary(&self, lesson: &LessonText) -> LessonSummary {
        let learned = self.learned.get(&lesson.key).cloned().unwrap_or_default();
        LessonSummary {
            key: lesson.key.clone(),
            title: lesson.title.clone(),
            status: lesson.status,
            attack: lesson.attack.clone(),
            minutes: lesson.minutes,
            progress: learned.progress(self.today),
        }
    }

    fn summaries(&self, keys: &[String]) -> Vec<LessonSummary> {
        keys.iter()
            .filter_map(|key| curriculum().lesson(key))
            .map(|lesson| self.summary(lesson))
            .collect()
    }

    fn area(&self, area: &AreaText) -> AreaSummary {
        AreaSummary {
            key: area.key.clone(),
            title: area.title.clone(),
            side: area.side,
            about: area.about.clone(),
            lessons: self.summaries(&area.lessons),
        }
    }

    /// The first lesson of a path that wasn't learned yet. The shared basics come first.
    fn next(&self, path: &PathText) -> Option<Named> {
        let basics = &curriculum().basics.core;
        basics
            .iter()
            .chain(&path.core)
            .chain(&path.advanced)
            .filter_map(|key| curriculum().lesson(key))
            .find(|lesson| self.summary(lesson).progress.state != LearnState::Learned)
            .map(named)
    }

    fn path(&self, path: &PathText) -> PathSummary {
        let lessons = self.summaries(&[path.core.as_slice(), &path.advanced].concat());
        let learned = lessons
            .iter()
            .filter(|lesson| lesson.progress.state == LearnState::Learned);
        PathSummary {
            key: path.key.clone(),
            title: path.title.clone(),
            side: path.side,
            about: path.about.clone(),
            learned: u32::try_from(learned.count()).unwrap_or(u32::MAX),
            lessons: u32::try_from(lessons.len()).unwrap_or(u32::MAX),
        }
    }
}

fn named(lesson: &LessonText) -> Named {
    Named {
        key: lesson.key.clone(),
        title: lesson.title.clone(),
    }
}

async fn map(unlocked: Unlocked) -> Result<Json<LearnMap>, ApiError> {
    let progressed = unlocked.run(Progressed::load).await?;
    let Curriculum { areas, paths, .. } = curriculum();
    let mine = progressed
        .mine
        .as_ref()
        .and_then(|mine| paths.iter().find(|path| path.key == *mine));
    Ok(Json(LearnMap {
        areas: areas.iter().map(|area| progressed.area(area)).collect(),
        paths: paths.iter().map(|path| progressed.path(path)).collect(),
        mine: mine.map(|path| MyPath {
            path: progressed.path(path),
            next: progressed.next(path),
        }),
    }))
}

#[derive(Deserialize)]
struct SearchQuery {
    /// Words to find in the lessons.
    search: Option<String>,
    /// A technique that the lessons should explain.
    technique: Option<String>,
}

async fn search(
    unlocked: Unlocked,
    Query(query): Query<SearchQuery>,
) -> Result<Json<Vec<LessonSummary>>, ApiError> {
    let progressed = unlocked.run(Progressed::load).await?;
    let found = match (&query.technique, &query.search) {
        (Some(technique), _) => curriculum().lessons_about(technique),
        (None, search) => curriculum().search(search.as_deref().unwrap_or_default()),
    };
    let found = found.into_iter().map(|lesson| progressed.summary(lesson));
    Ok(Json(found.collect()))
}

fn find_lesson(key: &str) -> Result<&'static LessonText, ApiError> {
    curriculum().lesson(key).ok_or(ApiError::NotFound)
}

async fn lesson(unlocked: Unlocked, Path(key): Path<String>) -> Result<Json<Lesson>, ApiError> {
    answer(unlocked, find_lesson(&key)?, |_| Ok(())).await
}

/// Changes something, and answers with the whole lesson.
async fn answer(
    unlocked: Unlocked,
    text: &'static LessonText,
    change: impl FnOnce(&Store) -> Result<(), StoreError> + Send + 'static,
) -> Result<Json<Lesson>, ApiError> {
    let progressed = unlocked
        .run(move |store| {
            change(store)?;
            Progressed::load(store)
        })
        .await?;
    let curriculum = curriculum();
    let learned = progressed
        .learned
        .get(&text.key)
        .cloned()
        .unwrap_or_default();
    let area = curriculum.area_of(&text.key).ok_or(ApiError::NotFound)?;
    let next = area
        .lessons
        .iter()
        .skip_while(|key| **key != text.key)
        .nth(1)
        .and_then(|key| curriculum.lesson(key));
    let needs_it =
        |path: &&PathText| path.core.contains(&text.key) || path.advanced.contains(&text.key);
    Ok(Json(Lesson {
        text: text.clone(),
        film: text.film.as_deref().and_then(film),
        progress: learned.progress(progressed.today),
        note: learned.prose(),
        practised_at: learned.practised_at,
        area: Named {
            key: area.key.clone(),
            title: area.title.clone(),
        },
        next: next.map(named),
        paths: curriculum
            .paths
            .iter()
            .filter(needs_it)
            .map(|path| Named {
                key: path.key.clone(),
                title: path.title.clone(),
            })
            .collect(),
    }))
}

/// Everything that is spoken in a film, as one sound file.
async fn voice(_unlocked: Unlocked, Path(key): Path<String>) -> Result<Response, ApiError> {
    let sound = sound(&key).ok_or(ApiError::NotFound)?;
    let kind = HeaderValue::from_static("audio/webm");
    Ok(([(CONTENT_TYPE, kind)], sound).into_response())
}

async fn attempt(
    unlocked: Unlocked,
    Path(key): Path<String>,
    Body(input): Body<AttemptInput>,
) -> Result<Json<Lesson>, ApiError> {
    let lesson = find_lesson(&key)?;
    let input = input.check(lesson.questions.len())?;
    answer(unlocked, lesson, move |store| {
        store.add_attempt(&lesson.key, &lesson.title, &input)
    })
    .await
}

async fn note(
    unlocked: Unlocked,
    Path(key): Path<String>,
    Body(input): Body<LessonNoteInput>,
) -> Result<Json<Lesson>, ApiError> {
    let lesson = find_lesson(&key)?;
    let input = input.check()?;
    answer(unlocked, lesson, move |store| {
        store.set_lesson_note(&lesson.key, &input)
    })
    .await
}

/// Whether something was done.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct DoneInput {
    /// The new state.
    done: bool,
}

async fn practice(
    unlocked: Unlocked,
    Path(key): Path<String>,
    Body(input): Body<DoneInput>,
) -> Result<Json<Lesson>, ApiError> {
    let lesson = find_lesson(&key)?;
    answer(unlocked, lesson, move |store| {
        store.set_practised(&lesson.key, input.done)
    })
    .await
}

async fn area(unlocked: Unlocked, Path(key): Path<String>) -> Result<Json<Area>, ApiError> {
    let progressed = unlocked.run(Progressed::load).await?;
    let area = curriculum()
        .areas
        .iter()
        .find(|area| area.key == key)
        .ok_or(ApiError::NotFound)?;
    Ok(Json(Area {
        summary: progressed.area(area),
        cheat_sheet: area.cheat_sheet.clone(),
        words: area.words.clone(),
        case: area.case.clone(),
        sources: area.sources.clone(),
    }))
}

fn find_path(key: &str) -> Result<&'static PathText, ApiError> {
    curriculum()
        .paths
        .iter()
        .find(|path| path.key == key)
        .ok_or(ApiError::NotFound)
}

async fn path(unlocked: Unlocked, Path(key): Path<String>) -> Result<Json<RolePath>, ApiError> {
    show_path(unlocked, find_path(&key)?, |_| Ok(())).await
}

/// Changes something, and answers with the whole path.
async fn show_path(
    unlocked: Unlocked,
    path: &'static PathText,
    change: impl FnOnce(&Store) -> Result<(), StoreError> + Send + 'static,
) -> Result<Json<RolePath>, ApiError> {
    let (progressed, ticks) = unlocked
        .run(move |store| {
            change(store)?;
            Ok((Progressed::load(store)?, store.path_ticks(&path.key)?))
        })
        .await?;
    let tick = |kind: TickKind, text: &str| Tick {
        text: text.to_owned(),
        done: ticks.contains(&(kind, text.to_owned())),
    };
    Ok(Json(RolePath {
        summary: progressed.path(path),
        is_mine: progressed.mine.as_ref() == Some(&path.key),
        basics: progressed.summaries(&curriculum().basics.core),
        core: progressed.summaries(&path.core),
        advanced: progressed.summaries(&path.advanced),
        next: progressed.next(path),
        skills: path
            .skills
            .iter()
            .map(|skill| tick(TickKind::Skill, skill))
            .collect(),
        project: tick(TickKind::Project, &path.project),
        portfolio: tick(TickKind::Portfolio, &path.portfolio),
    }))
}

/// Chooses a path to follow, or leaves it again.
async fn follow(
    unlocked: Unlocked,
    Path(key): Path<String>,
    Body(input): Body<DoneInput>,
) -> Result<Json<RolePath>, ApiError> {
    let path = find_path(&key)?;
    show_path(unlocked, path, move |store| {
        store.follow_path(input.done.then_some(&*path.key))
    })
    .await
}

/// Something to tick in a role path.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct TickInput {
    /// What kind of thing it is.
    kind: TickKind,
    /// Exactly what it says in the path.
    text: String,
    /// The new state.
    done: bool,
}

async fn tick(
    unlocked: Unlocked,
    Path(key): Path<String>,
    Body(input): Body<TickInput>,
) -> Result<Json<RolePath>, ApiError> {
    let path = find_path(&key)?;
    let exists = match input.kind {
        TickKind::Skill => path.skills.contains(&input.text),
        TickKind::Project => path.project == input.text,
        TickKind::Portfolio => path.portfolio == input.text,
    };
    if !exists {
        return Err(ApiError::BadRequest);
    }
    show_path(unlocked, path, move |store| {
        store.set_path_tick(&path.key, input.kind, &input.text, input.done)
    })
    .await
}
