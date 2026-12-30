//! Results of port scans, read from files that nmap wrote.

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Multipart, Path, Query},
    http::{
        HeaderValue, StatusCode,
        header::{CONTENT_DISPOSITION, CONTENT_TYPE},
    },
    response::{IntoResponse, Response},
    routing::get,
};
use niteni_core::{
    evidence::file_name,
    scan::{Comparison, SavedScan, ScanSummary},
};
use serde::Deserialize;

use crate::{
    AppState,
    error::ApiError,
    routes::evidence::{UPLOAD_MAX, read_file},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route(
            "/",
            get(list)
                .post(import)
                .layer(DefaultBodyLimit::max(UPLOAD_MAX)),
        )
        .route("/compare", get(compare))
        .route("/{id}", get(show).delete(delete))
        .route("/{id}/original", get(original))
}

async fn list(unlocked: Unlocked) -> Result<Json<Vec<ScanSummary>>, ApiError> {
    let scans = unlocked.run(|store| store.scans()).await?;
    Ok(Json(scans))
}

async fn show(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<SavedScan>, ApiError> {
    let scan = unlocked.run(move |store| store.scan(id)).await?;
    Ok(Json(scan))
}

#[derive(Deserialize)]
struct ImportQuery {
    /// Hosts that aren't known yet become new assets.
    #[serde(default)]
    add_assets: bool,
}

async fn import(
    unlocked: Unlocked,
    Query(query): Query<ImportQuery>,
    form: Multipart,
) -> Result<(StatusCode, Json<SavedScan>), ApiError> {
    let (name, file) = read_file(form).await?;
    let name = file_name(&name)?;
    let saved = unlocked
        .run(move |store| store.import_scan(&name, &file, query.add_assets))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

#[derive(Deserialize)]
struct CompareQuery {
    before: i64,
    after: i64,
}

async fn compare(
    unlocked: Unlocked,
    Query(query): Query<CompareQuery>,
) -> Result<Json<Comparison>, ApiError> {
    let comparison = unlocked
        .run(move |store| store.compare_scans(query.before, query.after))
        .await?;
    Ok(Json(comparison))
}

/// Sends the file exactly as it was imported.
async fn original(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Response, ApiError> {
    let file = unlocked.run(move |store| store.original_scan(id)).await?;
    let headers = [
        (
            CONTENT_TYPE,
            HeaderValue::from_static("application/octet-stream"),
        ),
        (CONTENT_DISPOSITION, HeaderValue::from_static("attachment")),
    ];
    Ok((headers, file).into_response())
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_scan(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
