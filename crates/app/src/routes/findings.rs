//! Findings and what happens to them.

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Multipart, Path, Query},
    http::StatusCode,
    routing::{get, post},
};
use niteni_core::{
    evidence::Evidence,
    finding::{Finding, FindingInput, FindingSummary, StepInput},
};
use niteni_store::{EvidenceOf, FindingFilter};
use serde::Deserialize;

use crate::{
    AppState,
    error::{ApiError, Body},
    routes::evidence::{UPLOAD_MAX, save},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/{id}", get(show).put(update).delete(delete))
        .route("/{id}/steps", post(take_step))
        .route("/{id}/steps/last", axum::routing::delete(undo_step))
        .route(
            "/{id}/evidence",
            post(add_evidence).layer(DefaultBodyLimit::max(UPLOAD_MAX)),
        )
}

#[derive(Deserialize)]
struct ListQuery {
    #[serde(default)]
    search: String,
    assessment: Option<i64>,
    asset: Option<i64>,
}

async fn list(
    unlocked: Unlocked,
    Query(query): Query<ListQuery>,
) -> Result<Json<Vec<FindingSummary>>, ApiError> {
    let filter = FindingFilter {
        search: query.search,
        assessment: query.assessment,
        asset: query.asset,
    };
    let findings = unlocked.run(move |store| store.findings(&filter)).await?;
    Ok(Json(findings))
}

async fn show(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Finding>, ApiError> {
    let finding = unlocked.run(move |store| store.finding(id)).await?;
    Ok(Json(finding))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<FindingInput>,
) -> Result<(StatusCode, Json<Finding>), ApiError> {
    let input = input.check()?;
    let saved = unlocked.run(move |store| store.add_finding(&input)).await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<FindingInput>,
) -> Result<Json<Finding>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_finding(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_finding(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn take_step(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<StepInput>,
) -> Result<Json<Finding>, ApiError> {
    let saved = unlocked
        .run(move |store| store.take_step(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn undo_step(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Finding>, ApiError> {
    let saved = unlocked.run(move |store| store.undo_step(id)).await?;
    Ok(Json(saved))
}

async fn add_evidence(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    form: Multipart,
) -> Result<(StatusCode, Json<Evidence>), ApiError> {
    save(unlocked, EvidenceOf::Finding(id), form).await
}
