//! The ATT&CK matrix that ships with Niteni, and how it is coloured.

use axum::{Json, Router, extract::Path, routing::get};
use niteni_core::{
    attack::{CURRENT, Matrix, matrix},
    coverage::Cell,
};

use crate::{AppState, error::ApiError, state::Unlocked};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(current))
        .route("/versions/{version}", get(version))
        .route("/coverage", get(coverage))
}

async fn current(_unlocked: Unlocked) -> Result<Json<&'static Matrix>, ApiError> {
    matrix(CURRENT).map(Json).ok_or(ApiError::NotFound)
}

async fn version(
    _unlocked: Unlocked,
    Path(version): Path<String>,
) -> Result<Json<&'static Matrix>, ApiError> {
    matrix(&version).map(Json).ok_or(ApiError::NotFound)
}

/// All assessments together. One assessment brings its own.
async fn coverage(unlocked: Unlocked) -> Result<Json<Vec<Cell>>, ApiError> {
    let cells = unlocked.run(|store| store.coverage()).await?;
    Ok(Json(cells))
}
