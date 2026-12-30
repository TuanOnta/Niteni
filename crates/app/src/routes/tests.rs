//! Logged tests, wherever they were logged.

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Multipart, Path, Query},
    http::StatusCode,
    routing::{get, post, put},
};
use niteni_core::{
    assessment::Assessment,
    evidence::Evidence,
    log::{Test, TestInput},
};
use niteni_store::EvidenceOf;
use serde::Deserialize;

use crate::{
    AppState,
    error::{ApiError, Body},
    routes::evidence::{UPLOAD_MAX, save},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(of_technique))
        .route("/{id}", put(update).delete(delete))
        .route(
            "/{id}/evidence",
            post(add_evidence).layer(DefaultBodyLimit::max(UPLOAD_MAX)),
        )
}

#[derive(Deserialize)]
struct TechniqueQuery {
    technique: String,
}

async fn of_technique(
    unlocked: Unlocked,
    Query(query): Query<TechniqueQuery>,
) -> Result<Json<Vec<Test>>, ApiError> {
    let tests = unlocked
        .run(move |store| store.tests_of(&query.technique))
        .await?;
    Ok(Json(tests))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<TestInput>,
) -> Result<Json<Assessment>, ApiError> {
    let saved = unlocked
        .run(move |store| store.update_test(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Assessment>, ApiError> {
    let saved = unlocked.run(move |store| store.delete_test(id)).await?;
    Ok(Json(saved))
}

async fn add_evidence(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    form: Multipart,
) -> Result<(StatusCode, Json<Evidence>), ApiError> {
    save(unlocked, EvidenceOf::Test(id), form).await
}
