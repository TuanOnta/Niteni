//! The API. Each file holds one area.

pub(crate) mod assessments;
mod assets;
mod attack;
pub(crate) mod cves;
pub(crate) mod detections;
pub(crate) mod evidence;
mod findings;
mod follow_ups;
pub(crate) mod learn;
mod queries;
pub(crate) mod reports;
mod scans;
mod tests;
pub(crate) mod text;
pub(crate) mod vault;
mod work;
mod write_ups;

use axum::Router;

use crate::{AppState, error::ApiError};

pub(crate) fn api() -> Router<AppState> {
    Router::new()
        .nest("/vault", vault::routes())
        .nest("/assessments", assessments::routes())
        .nest("/assets", assets::routes())
        .nest("/attack", attack::routes())
        .nest("/cves", cves::routes())
        .nest("/detections", detections::routes())
        .nest("/evidence", evidence::routes())
        .nest("/findings", findings::routes())
        .nest("/follow-ups", follow_ups::routes())
        .nest("/learn", learn::routes())
        .nest("/queries", queries::routes())
        .nest("/reports", reports::routes())
        .nest("/scans", scans::routes())
        .nest("/tests", tests::routes())
        .nest("/text", text::routes())
        .nest("/work", work::routes())
        .nest("/write-ups", write_ups::routes())
        .fallback(|| async { ApiError::NotFound })
        .method_not_allowed_fallback(|| async { ApiError::BadRequest })
}
