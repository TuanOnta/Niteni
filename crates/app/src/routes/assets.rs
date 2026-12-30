//! Assets, and the tests that were done on them.

use axum::{
    Json, Router,
    extract::{Path, Query},
    http::StatusCode,
    routing::get,
};
use niteni_core::{
    asset::{Asset, AssetInput, AssetSummary},
    cve::AssetCve,
    log::Test,
    scan::LastSeen,
};
use niteni_store::AssetFilter;
use serde::Deserialize;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(add))
        .route("/summary", get(summary))
        .route("/{id}", get(show).put(update).delete(delete))
        .route("/{id}/tests", get(tests))
        .route("/{id}/last-seen", get(last_seen))
        .route("/{id}/cves", get(cves))
}

#[derive(Deserialize)]
struct ListQuery {
    #[serde(default)]
    search: String,
    #[serde(default)]
    needs_owner: bool,
}

async fn list(
    unlocked: Unlocked,
    Query(query): Query<ListQuery>,
) -> Result<Json<Vec<Asset>>, ApiError> {
    let filter = AssetFilter {
        search: query.search,
        needs_owner: query.needs_owner,
    };
    let assets = unlocked.run(move |store| store.assets(&filter)).await?;
    Ok(Json(assets))
}

async fn summary(unlocked: Unlocked) -> Result<Json<AssetSummary>, ApiError> {
    let summary = unlocked.run(|store| store.asset_summary()).await?;
    Ok(Json(summary))
}

async fn show(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Asset>, ApiError> {
    let asset = unlocked.run(move |store| store.asset(id)).await?;
    Ok(Json(asset))
}

async fn tests(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Vec<Test>>, ApiError> {
    let tests = unlocked.run(move |store| store.tests_on(id)).await?;
    Ok(Json(tests))
}

/// What the newest scan says about it, or nothing when no scan has seen it.
async fn last_seen(
    unlocked: Unlocked,
    Path(id): Path<i64>,
) -> Result<Json<Option<LastSeen>>, ApiError> {
    let seen = unlocked.run(move |store| store.last_seen(id)).await?;
    Ok(Json(seen))
}

async fn cves(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Json<Vec<AssetCve>>, ApiError> {
    let cves = unlocked.run(move |store| store.cves_of_asset(id)).await?;
    Ok(Json(cves))
}

async fn add(
    unlocked: Unlocked,
    Body(input): Body<AssetInput>,
) -> Result<(StatusCode, Json<Asset>), ApiError> {
    let asset = input.check()?;
    let saved = unlocked.run(move |store| store.add_asset(&asset)).await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

async fn update(
    unlocked: Unlocked,
    Path(id): Path<i64>,
    Body(input): Body<AssetInput>,
) -> Result<Json<Asset>, ApiError> {
    let asset = input.check()?;
    let saved = unlocked
        .run(move |store| store.update_asset(id, &asset))
        .await?;
    Ok(Json(saved))
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_asset(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
