//! Lessons, their animations, areas and role paths.

use std::{collections::HashMap, sync::LazyLock};

use niteni_core::{
    lesson::{
        Animation, AreaText, Choice, LessonStatus, LessonText, PathText, Question, Section, Side,
        Source,
    },
    prose::{Block, Inline, blocks_of_file, plain_blocks},
};
use serde::Deserialize;

use crate::file::{FileError, part, parts, read_all, split};

/// Most people read about this many words in a minute, when they want to remember them.
const WORDS_PER_MINUTE: usize = 180;

const GOALS: &str = "You will be able to";
const PRACTICE: &str = "Practice";
const QUESTIONS: &str = "Check yourself";

/// What stands at the top of a lesson.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct LessonSettings {
    title: String,
    status: LessonStatus,
    #[serde(default)]
    attack: Vec<String>,
    /// The name of a file in `animations`.
    animation: Option<String>,
    sources: Vec<Source>,
}

/// What stands at the top of an area.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct AreaSettings {
    title: String,
    /// Where it stands in the map.
    order: u32,
    side: Side,
    about: String,
    lessons: Vec<String>,
    /// Lessons that aren't written yet, with their titles.
    #[serde(default)]
    planned: HashMap<String, String>,
    sources: Vec<Source>,
}

/// A role path.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct PathSettings {
    title: String,
    side: Side,
    about: String,
    core: Vec<String>,
    #[serde(default)]
    advanced: Vec<String>,
    #[serde(default)]
    skills: Vec<String>,
    #[serde(default)]
    project: String,
    #[serde(default)]
    portfolio: String,
}

/// Everything there is to learn, as it ships with Niteni.
#[derive(Debug)]
pub struct Curriculum {
    lessons: HashMap<String, LessonText>,
    /// The areas, in the order of the map.
    pub areas: Vec<AreaText>,
    /// What every role needs first.
    pub basics: PathText,
    /// The role paths, by title.
    pub paths: Vec<PathText>,
}

static CURRICULUM: LazyLock<Curriculum> = LazyLock::new(Curriculum::read);

/// Everything there is to learn.
pub fn curriculum() -> &'static Curriculum {
    &CURRICULUM
}

impl Curriculum {
    /// Finds a lesson.
    pub fn lesson(&self, key: &str) -> Option<&LessonText> {
        self.lessons.get(key)
    }

    /// Finds the area that a lesson belongs to.
    pub fn area_of(&self, lesson: &str) -> Option<&AreaText> {
        self.areas
            .iter()
            .find(|area| area.lessons.iter().any(|key| key == lesson))
    }

    /// The lessons that explain a technique, best match first.
    pub fn lessons_about(&self, technique: &str) -> Vec<&LessonText> {
        let mut found: Vec<_> = self
            .areas
            .iter()
            .flat_map(|area| &area.lessons)
            .filter_map(|key| self.lesson(key))
            .filter_map(|lesson| Some((lesson.distance_to(technique)?, lesson)))
            .collect();
        found.sort_by_key(|(distance, _)| *distance);
        found.into_iter().map(|(_, lesson)| lesson).collect()
    }

    /// Finds lessons by their words. The ones with a match in the title come first.
    pub fn search(&self, text: &str) -> Vec<&LessonText> {
        let wanted = text.trim().to_lowercase();
        let mut found: Vec<_> = self
            .areas
            .iter()
            .flat_map(|area| &area.lessons)
            .filter_map(|key| self.lesson(key))
            .filter_map(|lesson| {
                let in_title = lesson.title.to_lowercase().contains(&wanted);
                (in_title || words_of(lesson).contains(&wanted)).then_some((!in_title, lesson))
            })
            .collect();
        found.sort_by_key(|(only_in_text, _)| *only_in_text);
        found.into_iter().map(|(_, lesson)| lesson).collect()
    }

    fn read() -> Self {
        let animations: HashMap<_, _> = read_all("animations", read_animation)
            .filter_map(|(key, animation)| Some((key, animation.ok()?)))
            .collect();
        let mut lessons: HashMap<_, _> =
            read_all("lessons", |key, text| read_lesson(key, text, &animations))
                .filter_map(|(key, lesson)| Some((key, lesson.ok()?)))
                .collect();

        let mut areas: Vec<_> = read_all("areas", read_area)
            .filter_map(|(_, area)| area.ok())
            .collect();
        areas.sort_by_key(|(settings, _)| settings.order);
        for (settings, _) in &areas {
            for (key, title) in &settings.planned {
                lessons
                    .entry(key.clone())
                    .or_insert_with(|| LessonText::planned(key, title));
            }
        }

        let mut paths: Vec<_> = read_all("paths", read_path)
            .filter_map(|(_, path)| path.ok())
            .collect();
        paths.sort_by_key(|path| path.title.to_lowercase());
        let basics = paths
            .iter()
            .position(|path| path.side == Side::Shared)
            .map_or_else(empty_path, |index| paths.remove(index));
        Self {
            lessons,
            areas: areas.into_iter().map(|(_, area)| area).collect(),
            basics,
            paths,
        }
    }
}

fn read_animation(_key: &str, text: &str) -> Result<Animation, FileError> {
    Ok(serde_saphyr::from_str(text)?)
}

fn read_lesson(
    key: &str,
    text: &str,
    animations: &HashMap<String, Animation>,
) -> Result<LessonText, FileError> {
    let (settings, body): (LessonSettings, _) = split(text)?;
    let (intro, parts) = parts(body);
    let animation = match settings.animation {
        Some(name) => match animations.get(&name) {
            Some(animation) => Some(animation.clone()),
            None => return Err(FileError::Unknown("animation", name)),
        },
        None => None,
    };
    let sections: Vec<_> = parts
        .iter()
        .filter(|(title, _)| !matches!(*title, GOALS | PRACTICE | QUESTIONS))
        .map(|(title, text)| Section {
            title: (*title).to_owned(),
            blocks: blocks_of_file(text),
        })
        .collect();
    let words = body.split_whitespace().count();
    Ok(LessonText {
        key: key.to_owned(),
        title: settings.title,
        status: settings.status,
        attack: settings.attack,
        minutes: u32::try_from(words.div_ceil(WORDS_PER_MINUTE)).unwrap_or(u32::MAX),
        intro: blocks_of_file(&intro),
        goals: blocks_of_file(&part(body, GOALS)?),
        sections,
        animation,
        practice: blocks_of_file(&part(body, PRACTICE)?),
        questions: questions(blocks_of_file(&part(body, QUESTIONS)?))?,
        sources: settings.sources,
    })
}

/// Reads questions: a bold line, a list of answers with a box each, and the reason.
///
/// ```md
/// **How many answers are right?**
///
/// - [ ] None
/// - [x] One
///
/// The others are there to make you think.
/// ```
fn questions(blocks: Vec<Block>) -> Result<Vec<Question>, FileError> {
    let mut questions: Vec<Question> = Vec::new();
    for block in blocks {
        match (block, questions.last_mut()) {
            (Block::Paragraph { mut text }, _)
                if text.len() == 1 && matches!(text[0], Inline::Strong { .. }) =>
            {
                if let Some(Inline::Strong { text }) = text.pop() {
                    questions.push(Question {
                        text,
                        choices: Vec::new(),
                        why: Vec::new(),
                    });
                }
            }
            (Block::List { items, .. }, Some(question)) if question.choices.is_empty() => {
                question.choices = items
                    .into_iter()
                    .map(choice)
                    .collect::<Option<_>>()
                    .ok_or(FileError::Question("an answer has no box, like [ ] or [x]"))?;
            }
            (block, Some(question)) => question.why.push(block),
            (_, None) => return Err(FileError::Question("it starts without a question in bold")),
        }
    }
    for question in &questions {
        let right = question
            .choices
            .iter()
            .filter(|choice| choice.right)
            .count();
        if question.choices.len() < 2 || right != 1 {
            return Err(FileError::Question(
                "every question needs at least two answers, and exactly one that is right",
            ));
        }
        if question.why.is_empty() {
            return Err(FileError::Question("every question needs a reason"));
        }
    }
    if questions.is_empty() {
        return Err(FileError::Question("there is none"));
    }
    Ok(questions)
}

fn choice(item: Vec<Block>) -> Option<Choice> {
    let mut blocks = item.into_iter();
    let Some(Block::Paragraph { mut text }) = blocks.next() else {
        return None;
    };
    let Some(Inline::Text { text: first }) = text.first_mut() else {
        return None;
    };
    let (right, rest) = match (first.strip_prefix("[x] "), first.strip_prefix("[ ] ")) {
        (Some(rest), _) => (true, rest.to_owned()),
        (_, Some(rest)) => (false, rest.to_owned()),
        _ => return None,
    };
    *first = rest;
    if first.is_empty() {
        text.remove(0);
    }
    Some(Choice { text, right })
}

fn read_area(key: &str, text: &str) -> Result<(AreaSettings, AreaText), FileError> {
    let (settings, body): (AreaSettings, _) = split(text)?;
    let area = AreaText {
        key: key.to_owned(),
        title: settings.title.clone(),
        side: settings.side,
        about: settings.about.clone(),
        lessons: settings.lessons.clone(),
        cheat_sheet: blocks_of_file(&part(body, "Cheat sheet")?),
        words: blocks_of_file(&part(body, "Words")?),
        case: blocks_of_file(&part(body, "What really happened")?),
        sources: settings.sources.clone(),
    };
    Ok((settings, area))
}

fn read_path(key: &str, text: &str) -> Result<PathText, FileError> {
    let settings: PathSettings = serde_saphyr::from_str(text)?;
    Ok(PathText {
        key: key.to_owned(),
        title: settings.title,
        side: settings.side,
        about: settings.about,
        core: settings.core,
        advanced: settings.advanced,
        skills: settings.skills,
        project: settings.project,
        portfolio: settings.portfolio,
    })
}

fn empty_path() -> PathText {
    PathText {
        key: "shared-basics".to_owned(),
        title: "Shared basics".to_owned(),
        side: Side::Shared,
        about: String::new(),
        core: Vec::new(),
        advanced: Vec::new(),
        skills: Vec::new(),
        project: String::new(),
        portfolio: String::new(),
    }
}

/// Everything that can be found in a lesson, in small letters.
fn words_of(lesson: &LessonText) -> String {
    let mut words = lesson.attack.join(" ");
    words.push('\n');
    words.push_str(&plain_blocks(&lesson.intro));
    for Section { title, blocks } in &lesson.sections {
        words.push_str(title);
        words.push('\n');
        words.push_str(&plain_blocks(blocks));
    }
    words.to_lowercase()
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use niteni_core::attack::is_known;

    use super::*;

    fn all_animations() -> HashMap<String, Animation> {
        read_all("animations", read_animation)
            .map(|(key, animation)| {
                let animation =
                    animation.unwrap_or_else(|error| panic!("animations/{key}.yaml: {error}"));
                (key, animation)
            })
            .collect()
    }

    #[test]
    fn every_lesson_can_be_read() {
        let animations = all_animations();
        for (key, lesson) in read_all("lessons", |key, text| read_lesson(key, text, &animations)) {
            let lesson = lesson.unwrap_or_else(|error| panic!("lessons/{key}.md: {error}"));
            for id in &lesson.attack {
                assert!(is_known(id), "lessons/{key}.md: {id} is not a technique");
            }
            assert!(!lesson.sources.is_empty(), "lessons/{key}.md: no source");
            assert_https(&format!("lessons/{key}.md"), &lesson.sources);
        }
    }

    #[test]
    fn every_animation_moves_between_its_own_actors() {
        for (key, animation) in all_animations() {
            let actors = animation.actors.len();
            assert!(
                (2..=6).contains(&actors),
                "animations/{key}.yaml: {actors} actors"
            );
            for step in &animation.steps {
                assert!(
                    step.from < actors && step.to < actors,
                    "animations/{key}.yaml: \"{}\" goes to an actor that isn't there",
                    step.label
                );
            }
        }
    }

    #[test]
    fn every_lesson_belongs_to_one_area() {
        let mut seen = HashSet::new();
        for (key, area) in read_all("areas", read_area) {
            let (settings, area) = area.unwrap_or_else(|error| panic!("areas/{key}.md: {error}"));
            assert_https(&format!("areas/{key}.md"), &area.sources);
            for lesson in &area.lessons {
                assert!(
                    seen.insert(lesson.clone()),
                    "areas/{key}.md: {lesson} is there twice"
                );
                assert!(
                    curriculum().lesson(lesson).is_some(),
                    "areas/{key}.md: {lesson} is neither written nor planned"
                );
            }
            for planned in settings.planned.keys() {
                assert!(
                    area.lessons.contains(planned),
                    "areas/{key}.md: {planned} has no place"
                );
            }
        }
        for (key, _) in read_all("lessons", |_, _| Ok(())) {
            assert!(seen.contains(&key), "lessons/{key}.md belongs to no area");
        }
    }

    #[test]
    fn every_path_uses_lessons_that_exist_once() {
        for (key, path) in read_all("paths", read_path) {
            let path = path.unwrap_or_else(|error| panic!("paths/{key}.yaml: {error}"));
            let mut seen = HashSet::new();
            for lesson in path.core.iter().chain(&path.advanced) {
                assert!(
                    curriculum().lesson(lesson).is_some(),
                    "paths/{key}.yaml: there is no lesson {lesson}"
                );
                assert!(
                    seen.insert(lesson),
                    "paths/{key}.yaml: {lesson} is there twice"
                );
            }
            if path.side != Side::Shared {
                let is_whole = !path.skills.is_empty()
                    && !path.project.is_empty()
                    && !path.portfolio.is_empty();
                assert!(
                    is_whole,
                    "paths/{key}.yaml: skills, project or portfolio is missing"
                );
            }
        }
        assert!(!curriculum().basics.core.is_empty());
    }

    #[test]
    fn a_question_has_one_right_answer_and_a_reason() {
        let read = |text: &str| questions(blocks_of_file(text)).map_err(|error| error.to_string());
        let good = "**Is `a` right?**\n\n- [x] `a` is\n- [ ] No\n\nBecause.\n\nReally.";
        let questions = read(good).unwrap();
        assert_eq!(questions[0].why.len(), 2);
        assert!(questions[0].choices[0].right);
        for (text, reason) in [
            ("", "there is none"),
            ("Text", "without a question"),
            ("**Why?**\n\n- [x] A\n- [x] B\n\nC", "exactly one"),
            ("**Why?**\n\n- [x] A\n- [ ] B", "a reason"),
            ("**Why?**\n\n- A\n- B\n\nC", "no box"),
        ] {
            let error = read(text).unwrap_err();
            assert!(error.contains(reason), "{error}");
        }
    }

    #[test]
    fn a_lesson_is_found_by_its_technique() {
        let found = curriculum().search("t1505.003");
        assert!(found.iter().any(|lesson| lesson.key == "file-upload"));
    }

    #[test]
    fn lessons_are_found_by_their_words_and_techniques() {
        let found = curriculum().search("KERBEROS");
        assert!(!found.is_empty());
        let about = curriculum().lessons_about("T1552.001");
        assert!(
            about
                .iter()
                .any(|lesson| lesson.key == "secrets-management")
        );
        assert!(curriculum().lessons_about("T9999").is_empty());
    }

    #[test]
    fn the_lesson_that_is_mostly_about_a_technique_comes_first() {
        let about = curriculum().lessons_about("T1552.001");
        let place = |key: &str| about.iter().position(|lesson| lesson.key == key);
        assert!(place("secrets-management").unwrap() < place("git-basics").unwrap());
    }

    fn assert_https(file: &str, sources: &[Source]) {
        for Source { url, .. } in sources {
            assert!(url.starts_with("https://"), "{file}: {url} isn't https");
        }
    }
}
