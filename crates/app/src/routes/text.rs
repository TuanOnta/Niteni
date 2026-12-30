//! Help with writing. Nothing that is sent here is saved.

use axum::{Json, Router, routing::post};
use niteni_core::{
    prose::Prose,
    secret::{self, Secrets},
};
use serde::Deserialize;
use ts_rs::TS;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/secrets", post(secrets))
        .route("/preview", post(preview))
}

/// Text that isn't saved yet.
#[derive(Debug, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct TextInput {
    /// Exactly as typed.
    pub text: String,
}

/// Looks for passwords, keys and ID numbers.
async fn secrets(
    _unlocked: Unlocked,
    Body(input): Body<TextInput>,
) -> Result<Json<Secrets>, ApiError> {
    Ok(Json(secret::find(&input.text)))
}

/// Shows what Markdown will look like.
async fn preview(
    _unlocked: Unlocked,
    Body(input): Body<TextInput>,
) -> Result<Json<Prose>, ApiError> {
    Ok(Json(Prose::new(input.text)))
}
