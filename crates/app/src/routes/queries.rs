//! The query library.

use axum::{
    Json, Router,
    extract::Path,
    http::StatusCode,
    routing::{get, post, put},
};
use niteni_core::query::{Query, QueryInput};

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/{id}", put(update).delete(delete))
        .route("/{id}/used", post(used))
}

async fn list(unlocked: Unlocked) -> Result<Json<Vec<Query>>, ApiError> {
    let queries = unlocked.run(|store| store.queries()).await?;
    Ok(Json(queries))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<QueryInput>,
) -> Result<(StatusCode, Json<Query>), ApiError> {
    let input = input.check()?;
    let saved = unlocked.run(move |store| store.add_query(&input)).await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<QueryInput>,
) -> Result<Json<Query>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_query(id, &input))
        .await?;
    Ok(Json(saved))
}

/// Remembers that it was copied, so that it is easy to find again.
async fn used(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Query>, ApiError> {
    let saved = unlocked.run(move |store| store.use_query(id)).await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_query(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
