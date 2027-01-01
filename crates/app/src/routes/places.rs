//! Names of hosts, websites and applications, to suggest them while someone types.

use axum::{Json, Router, extract::Query, routing::get};
use serde::Deserialize;

use crate::{AppState, error::ApiError, state::Unlocked};

pub(crate) fn routes() -> Router<AppState> {
    Router::new().route("/", get(suggest))
}

#[derive(Deserialize)]
struct SuggestQuery {
    #[serde(default)]
    search: String,
}

async fn suggest(
    unlocked: Unlocked,
    Query(query): Query<SuggestQuery>,
) -> Result<Json<Vec<String>>, ApiError> {
    let names = unlocked
        .run(move |store| store.places(&query.search))
        .await?;
    Ok(Json(names))
}
