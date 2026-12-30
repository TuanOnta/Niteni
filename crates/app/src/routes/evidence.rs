//! Files that prove something. They are added through a finding or a test.

use axum::{
    Json, Router,
    extract::{Multipart, Path},
    http::{
        HeaderValue, StatusCode,
        header::{CONTENT_DISPOSITION, CONTENT_TYPE},
    },
    response::{IntoResponse, Response},
    routing::get,
};
use niteni_core::{
    FieldError,
    evidence::{EVIDENCE_MAX, Evidence, file_name, media_type},
};
use niteni_store::EvidenceOf;

use crate::{AppState, error::ApiError, state::Unlocked};

/// A little more than the largest file, for the form around it.
pub(crate) const UPLOAD_MAX: usize = EVIDENCE_MAX + 64 * 1024;

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/{id}", axum::routing::delete(delete))
        .route("/{id}/content", get(content))
}

/// Reads the one file in a form. Files that are too large get an answer that helps.
pub(crate) async fn read_file(mut form: Multipart) -> Result<(String, Vec<u8>), ApiError> {
    let too_large = || {
        ApiError::Invalid(vec![FieldError::new(
            "file",
            format!(
                "Choose a file of at most {} MB.",
                EVIDENCE_MAX / 1024 / 1024
            ),
        )])
    };
    while let Some(field) = form.next_field().await.map_err(|_| ApiError::BadRequest)? {
        if field.name() == Some("file") {
            let name = field.file_name().unwrap_or_default().to_owned();
            let data = field.bytes().await.map_err(|_| too_large())?;
            if data.len() > EVIDENCE_MAX {
                return Err(too_large());
            }
            return Ok((name, data.into()));
        }
    }
    Err(ApiError::BadRequest)
}

/// Saves an uploaded file as evidence.
pub(crate) async fn save(
    unlocked: Unlocked,
    of: EvidenceOf,
    form: Multipart,
) -> Result<(StatusCode, Json<Evidence>), ApiError> {
    let (name, data) = read_file(form).await?;
    let name = file_name(&name)?;
    let saved = unlocked
        .run(move |store| store.add_evidence(of, &name, &data))
        .await?;
    Ok((StatusCode::CREATED, Json(saved)))
}

/// Sends a file as it was added. Browsers may only show pictures and plain text.
async fn content(unlocked: Unlocked, Path(id): Path<i64>) -> Result<Response, ApiError> {
    let data = unlocked
        .run(move |store| store.evidence_content(id))
        .await?;
    let headers = [
        (CONTENT_TYPE, HeaderValue::from_static(media_type(&data))),
        (CONTENT_DISPOSITION, HeaderValue::from_static("attachment")),
    ];
    Ok((headers, data).into_response())
}

async fn delete(unlocked: Unlocked, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    unlocked.run(move |store| store.delete_evidence(id)).await?;
    Ok(StatusCode::NO_CONTENT)
}
