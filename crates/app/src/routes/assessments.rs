//! Assessments and their checklists. Tests are logged here too, and changed in
//! `tests.rs`.

use axum::{
    Json, Router,
    extract::Path,
    http::StatusCode,
    routing::{get, post, put},
};
use niteni_core::{
    assessment::{Assessment, AssessmentInput, AssessmentSummary},
    log::TestInput,
};
use serde::Deserialize;
use ts_rs::TS;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/{id}", get(show).put(update).delete(delete))
        .route("/{id}/checks/{key}", put(check))
        .route("/{id}/tests", post(add_test))
}

async fn list(unlocked: Unlocked) -> Result<Json<Vec<AssessmentSummary>>, ApiError> {
    let assessments = unlocked.run(|store| store.assessments()).await?;
    Ok(Json(assessments))
}

async fn show(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Assessment>, ApiError> {
    let assessment = unlocked.run(move |store| store.assessment(id)).await?;
    Ok(Json(assessment))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<AssessmentInput>,
) -> Result<(StatusCode, Json<Assessment>), ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.add_assessment(&input))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<AssessmentInput>,
) -> Result<Json<Assessment>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_assessment(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked
        .run(move |store| store.delete_assessment(id))
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

/// Ticks or unticks one check.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct CheckInput {
    /// True to tick it.
    pub done: bool,
}

async fn check(
    unlocked: Unlocked,
    Path((id, key)): Path<(i64, String)>,
    Body(input): Body<CheckInput>,
) -> Result<Json<Assessment>, ApiError> {
    let saved = unlocked
        .run(move |store| store.set_check(id, &key, input.done))
        .await?;
    Ok(Json(saved))
}

async fn add_test(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<TestInput>,
) -> Result<(StatusCode, Json<Assessment>), ApiError> {
    let saved = unlocked
        .run(move |store| store.add_test(id, &input))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}
