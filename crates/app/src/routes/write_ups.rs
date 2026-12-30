//! Ready texts for findings: the ones that ship with Niteni, and your own.

use axum::{
    Json, Router,
    extract::Path,
    http::StatusCode,
    routing::{get, put},
};
use niteni_core::write_up::{WriteUp, WriteUpInput};

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/{id}", put(update).delete(delete))
}

/// Your own come first.
async fn list(unlocked: Unlocked) -> Result<Json<Vec<WriteUp>>, ApiError> {
    let mut write_ups = unlocked.run(|store| store.write_ups()).await?;
    write_ups.extend_from_slice(niteni_content::write_ups());
    Ok(Json(write_ups))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<WriteUpInput>,
) -> Result<(StatusCode, Json<WriteUp>), ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.add_write_up(&input))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<WriteUpInput>,
) -> Result<Json<WriteUp>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_write_up(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_write_up(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
