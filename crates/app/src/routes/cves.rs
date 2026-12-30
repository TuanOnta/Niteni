//! Known vulnerabilities, and which assets have them.
//!
//! Nothing here goes online. Official records arrive as pasted text or as a file.

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Multipart, Path, Query},
    http::StatusCode,
    routing::{get, post},
};
use niteni_core::{
    asset::AssetNames,
    cve::{Candidate, Cve, CveAssetInput, CveInput, CveSummary, KevStatus, read_kev, read_record},
};
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    AppState,
    error::{ApiError, Body},
    routes::evidence::{UPLOAD_MAX, read_file},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/read", post(read))
        .route(
            "/exploited",
            get(exploited)
                .post(import_exploited)
                .layer(DefaultBodyLimit::max(UPLOAD_MAX)),
        )
        .route("/{id}", get(show).put(update).delete(delete))
        .route("/{id}/candidates", get(candidates))
        .route("/{id}/assets", post(link).put(set_state))
        .route("/{id}/assets/{asset}", axum::routing::delete(unlink))
}

#[derive(Deserialize)]
struct ListQuery {
    #[serde(default)]
    search: String,
}

async fn list(
    unlocked: Unlocked,
    Query(query): Query<ListQuery>,
) -> Result<Json<Vec<CveSummary>>, ApiError> {
    let cves = unlocked.run(move |store| store.cves(&query.search)).await?;
    Ok(Json(cves))
}

async fn show(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Cve>, ApiError> {
    let cve = unlocked.run(move |store| store.cve(id)).await?;
    Ok(Json(cve))
}

/// The official record of a vulnerability, as text.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct RecordInput {
    /// The whole JSON text.
    record: String,
}

/// Reads an official record, and answers with a form that is filled in. Saves nothing.
async fn read(
    _unlocked: Unlocked,
    Body(input): Body<RecordInput>,
) -> Result<Json<CveInput>, ApiError> {
    Ok(Json(read_record(&input.record)?))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<CveInput>,
) -> Result<(StatusCode, Json<Cve>), ApiError> {
    let input = input.check()?;
    let saved = unlocked.run(move |store| store.add_cve(&input)).await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<CveInput>,
) -> Result<Json<Cve>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_cve(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_cve(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn link(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<AssetNames>,
) -> Result<Json<Cve>, ApiError> {
    let assets = input.check()?;
    let saved = unlocked
        .run(move |store| store.link_assets(id, &assets))
        .await?;
    Ok(Json(saved))
}

async fn set_state(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<CveAssetInput>,
) -> Result<Json<Cve>, ApiError> {
    let input = input.check()?;
    let saved = unlocked
        .run(move |store| store.set_cve_assets(id, &input))
        .await?;
    Ok(Json(saved))
}

async fn unlink(
    unlocked: Unlocked,
    Path((id, asset)): Path<(i64, i64)>,
) -> Result<Json<Cve>, ApiError> {
    let saved = unlocked
        .run(move |store| store.unlink_asset(id, asset))
        .await?;
    Ok(Json(saved))
}

#[derive(Deserialize)]
struct CandidatesQuery {
    #[serde(default)]
    product: String,
}

async fn candidates(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Query(query): Query<CandidatesQuery>,
) -> Result<Json<Vec<Candidate>>, ApiError> {
    let candidates = unlocked
        .run(move |store| store.candidates(id, &query.product))
        .await?;
    Ok(Json(candidates))
}

/// The copy of CISA's list of exploited vulnerabilities, if there is one.
#[derive(Debug, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Exploited {
    /// What is known about the copy.
    list: Option<KevStatus>,
}

async fn exploited(unlocked: Unlocked) -> Result<Json<Exploited>, ApiError> {
    let list = unlocked.run(|store| store.kev_status()).await?;
    Ok(Json(Exploited { list }))
}

async fn import_exploited(
    unlocked: Unlocked,
    form: Multipart,
) -> Result<Json<Exploited>, ApiError> {
    let (_, file) = read_file(form).await?;
    let kev = read_kev(&file)?;
    let list = unlocked.run(move |store| store.import_kev(&kev)).await?;
    Ok(Json(Exploited { list: Some(list) }))
}
