//! The detection backlog.

use axum::{
    Json, Router,
    extract::Path,
    http::StatusCode,
    routing::{get, put},
};
use niteni_core::detection::{Detection, DetectionInput, DetectionStage};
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
        .route("/{id}/stage", put(move_on))
}

async fn list(unlocked: Unlocked) -> Result<Json<Vec<Detection>>, ApiError> {
    let detections = unlocked.run(|store| store.detections()).await?;
    Ok(Json(detections))
}

async fn show(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Detection>, ApiError> {
    let detection = unlocked.run(move |store| store.detection(id)).await?;
    Ok(Json(detection))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<DetectionInput>,
) -> Result<(StatusCode, Json<Detection>), ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.add_detection(&input))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<DetectionInput>,
) -> Result<Json<Detection>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_detection(id, &input))
        .await?;
    Ok(Json(saved))
}

/// Where a detection should go.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct StageInput {
    /// The new stage.
    stage: DetectionStage,
}

async fn move_on(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<StageInput>,
) -> Result<Json<Detection>, ApiError> {
    let saved = unlocked
        .run(move |store| store.move_detection(id, input.stage))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked
        .run(move |store| store.delete_detection(id))
        .await?;
    Ok(StatusCode::NO_CONTENT)
}
