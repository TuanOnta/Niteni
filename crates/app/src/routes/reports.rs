//! Reports, their templates and the files they can be saved as. Also everything as notes.

use axum::{
    Json, Router,
    extract::{Path, Query},
    http::{HeaderValue, StatusCode, header::CONTENT_TYPE},
    response::{IntoResponse, Response},
    routing::{get, post, put},
};
use jiff::tz::TimeZone;
use niteni_content::curriculum;
use niteni_core::{
    FieldError,
    evidence::media_type,
    notes::{LessonNote, NotesAbout},
    report::{Report, Template, TemplateInput},
};
use niteni_report::{NAMES, Name, Notes, render, web_page, workbook};
use niteni_store::{Store, StoreError};
use serde::Deserialize;
use ts_rs::TS;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/preview", post(preview))
        .route("/page", post(page))
        .route("/excel", get(excel))
        .route("/names", get(names))
        .route("/notes", get(notes))
        .route("/notes/about", get(about_notes))
        .route("/templates", get(list).post(add))
        .route("/templates/{id}", put(update).delete(delete))
}

/// What to put into which template.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct ReportInput {
    /// The template itself, so that changes can be seen before they are saved.
    pub body: String,
    /// The assessment to report on, or nothing for all findings.
    #[ts(type = "number | null")]
    pub assessment: Option<i64>,
}

impl ReportInput {
    fn fill(&self, store: &Store) -> Result<Report, StoreError> {
        let data = store.report_data(self.assessment)?;
        render(&self.body, &data, TimeZone::system())
            .map_err(|error| StoreError::Invalid(vec![FieldError::new("body", error.0)]))
    }
}

async fn preview(
    unlocked: Unlocked,
    Body(input): Body<ReportInput>,
) -> Result<Json<Report>, ApiError> {
    let report = unlocked.run(move |store| input.fill(store)).await?;
    Ok(Json(report))
}

/// One web page with everything in it. It isn't encrypted, and the app says so.
async fn page(unlocked: Unlocked, Body(input): Body<ReportInput>) -> Result<Response, ApiError> {
    let page = unlocked
        .run(move |store| {
            let report = input.fill(store)?;
            Ok(web_page(&report, |id| {
                let data = store.evidence_content(id).ok()?;
                Some((media_type(&data), data)).filter(|(kind, _)| kind.starts_with("image/"))
            }))
        })
        .await?;
    // Sent as data, so that a browser never opens it inside Niteni.
    let kind = HeaderValue::from_static("application/octet-stream");
    Ok(([(CONTENT_TYPE, kind)], page).into_response())
}

#[derive(Deserialize)]
struct ExcelQuery {
    assessment: Option<i64>,
}

async fn excel(unlocked: Unlocked, Query(query): Query<ExcelQuery>) -> Result<Response, ApiError> {
    let data = unlocked
        .run(move |store| store.report_data(query.assessment))
        .await?;
    let book = workbook(&data, &TimeZone::system()).map_err(ApiError::unexpected)?;
    let kind = HeaderValue::from_static("application/octet-stream");
    Ok(([(CONTENT_TYPE, kind)], book).into_response())
}

/// Every record as a note of its own.
async fn load_notes(unlocked: Unlocked) -> Result<Notes, ApiError> {
    let data = unlocked
        .run(|store| {
            let mut data = store.notes_data()?;
            let written = store.learned()?.into_iter();
            data.lessons = written
                .filter(|(_, learned)| !learned.note.is_empty())
                .filter_map(|(key, learned)| {
                    let lesson = curriculum().lesson(&key)?;
                    Some(LessonNote {
                        key,
                        title: lesson.title.clone(),
                        attack: lesson.attack.clone(),
                        note: learned.note,
                    })
                })
                .collect();
            data.lessons.sort_by(|a, b| a.key.cmp(&b.key));
            Ok(data)
        })
        .await?;
    Ok(Notes::new(&data, TimeZone::system()))
}

/// One zip file with all of them. It isn't encrypted, and the app says so.
async fn notes(unlocked: Unlocked) -> Result<Response, ApiError> {
    let packed = load_notes(unlocked).await?.zip();
    let kind = HeaderValue::from_static("application/octet-stream");
    let packed = packed.map_err(ApiError::unexpected)?;
    Ok(([(CONTENT_TYPE, kind)], packed).into_response())
}

async fn about_notes(unlocked: Unlocked) -> Result<Json<NotesAbout>, ApiError> {
    Ok(Json(load_notes(unlocked).await?.about()))
}

async fn names(_unlocked: Unlocked) -> Json<&'static [Name]> {
    Json(NAMES)
}

/// Your own come first.
async fn list(unlocked: Unlocked) -> Result<Json<Vec<Template>>, ApiError> {
    let mut templates = unlocked.run(|store| store.templates()).await?;
    templates.extend_from_slice(niteni_content::templates());
    Ok(Json(templates))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<TemplateInput>,
) -> Result<(StatusCode, Json<Template>), ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.add_template(&input))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<TemplateInput>,
) -> Result<Json<Template>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_template(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_template(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
