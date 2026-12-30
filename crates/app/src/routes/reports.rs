//! Reports, their templates and the files they can be saved as.

use axum::{
    Json, Router,
    extract::{Path, Query},
    http::{HeaderValue, StatusCode, header::CONTENT_TYPE},
    response::{IntoResponse, Response},
    routing::{get, post, put},
};
use jiff::tz::TimeZone;
use niteni_core::{
    FieldError,
    evidence::media_type,
    report::{Report, Template, TemplateInput},
};
use niteni_report::{NAMES, Name, render, web_page, workbook};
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
