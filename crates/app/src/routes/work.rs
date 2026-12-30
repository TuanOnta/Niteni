//! The Today page and the work log.

use axum::{
    Json, Router,
    extract::{Path, Query},
    http::StatusCode,
    routing::{get, put},
};
use niteni_core::{
    Date,
    today::Today,
    work_log::{WorkInput, WorkWeek},
};
use serde::Deserialize;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(week).post(add))
        .route("/today", get(today))
        .route("/{id}", put(update).delete(delete))
}

async fn today(unlocked: Unlocked) -> Result<Json<Today>, ApiError> {
    let today = unlocked.run(|store| store.today_page()).await?;
    Ok(Json(today))
}

#[derive(Deserialize)]
struct WeekQuery {
    /// Any day in the week. This week when it is left out.
    day: Option<String>,
}

async fn week(
    unlocked: Unlocked,
    Query(query): Query<WeekQuery>,
) -> Result<Json<WorkWeek>, ApiError> {
    let day: Option<Date> = match query.day {
        Some(day) => Some(day.parse().map_err(|_| ApiError::BadRequest)?),
        None => None,
    };
    let week = unlocked.run(move |store| store.work_week(day)).await?;
    Ok(Json(week))
}

async fn add(unlocked: Unlocked, Body(input): Body<WorkInput>) -> Result<StatusCode, ApiError> {
    let input = input.check()?;
    unlocked.run(move |store| store.add_work(&input)).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<WorkInput>,
) -> Result<StatusCode, ApiError> {
    let input = input.check()?;
    unlocked
        .run(move |store| store.update_work(id, &input))
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_work(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
