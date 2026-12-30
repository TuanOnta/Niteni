//! What you wait for from someone else.

use axum::{
    Json, Router,
    extract::Path,
    http::StatusCode,
    routing::{get, post, put},
};
use niteni_core::follow_up::{AskInput, FollowUp, FollowUpInput};

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/{id}", put(update).delete(delete))
        .route("/{id}/asks", post(ask))
}

async fn list(unlocked: Unlocked) -> Result<Json<Vec<FollowUp>>, ApiError> {
    let follow_ups = unlocked.run(|store| store.follow_ups()).await?;
    Ok(Json(follow_ups))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<FollowUpInput>,
) -> Result<(StatusCode, Json<FollowUp>), ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.add_follow_up(&input))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<FollowUpInput>,
) -> Result<Json<FollowUp>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_follow_up(id, &input))
        .await?;
    Ok(Json(saved))
}

/// Someone was asked again. Without a new day, it is done.
async fn ask(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<AskInput>,
) -> Result<Json<FollowUp>, ApiError> {
    let saved = unlocked
        .run(move |store| store.ask_again(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked
        .run(move |store| store.delete_follow_up(id))
        .await?;
    Ok(StatusCode::NO_CONTENT)
}
