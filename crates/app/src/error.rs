//! Turns every failure into an answer the web app can show.

use std::error::Error;

use axum::{
    Json,
    extract::{FromRequest, Request, rejection::JsonRejection},
    http::StatusCode,
    response::{IntoResponse, Response},
};
use niteni_core::FieldError;
use niteni_store::StoreError;
use serde::Serialize;
use ts_rs::TS;

/// Tells the web app what happened, without having to read the message.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum ErrorCode {
    /// Some fields need fixing. `fields` says which.
    Invalid,
    /// The request itself makes no sense.
    BadRequest,
    /// The database is locked, or this session has ended.
    Locked,
    /// The passphrase is wrong, or the file is damaged.
    WrongPassphrase,
    /// A rule doesn't allow this yet. The message says what is missing.
    Blocked,
    /// It already exists.
    Exists,
    /// It doesn't exist, or no longer does.
    NotFound,
    /// The request did not come from Niteni's own page.
    NotOurPage,
    /// A newer version of Niteni wrote the database.
    NewerVersion,
    /// Something went wrong that the user can't fix in the form.
    Unexpected,
}

/// The body of every failed request.
#[derive(Debug, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct ErrorBody {
    /// What happened.
    pub code: ErrorCode,
    /// The same, written for people.
    pub message: String,
    /// The fields to fix, if any.
    pub fields: Vec<FieldError>,
}

#[derive(Debug, thiserror::Error)]
pub(crate) enum ApiError {
    #[error("some fields need fixing")]
    Invalid(Vec<FieldError>),
    #[error("the request makes no sense")]
    BadRequest,
    #[error("Niteni is locked")]
    Locked,
    #[error("there is nothing here")]
    NotFound,
    #[error("the request did not come from Niteni's own page")]
    NotOurPage,
    #[error(transparent)]
    Store(#[from] StoreError),
    #[error(transparent)]
    Unexpected(Box<dyn Error + Send + Sync>),
}

impl ApiError {
    pub(crate) fn unexpected(error: impl Into<Box<dyn Error + Send + Sync>>) -> Self {
        Self::Unexpected(error.into())
    }
}

impl From<Vec<FieldError>> for ApiError {
    fn from(fields: Vec<FieldError>) -> Self {
        Self::Invalid(fields)
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        use ErrorCode as Code;

        let (status, code, message) = match &self {
            Self::Store(StoreError::Blocked(blocked)) => {
                (StatusCode::CONFLICT, Code::Blocked, blocked.0.as_str())
            }
            Self::Invalid(_) | Self::Store(StoreError::Invalid(_)) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                Code::Invalid,
                "Some fields need fixing.",
            ),
            Self::BadRequest => (
                StatusCode::BAD_REQUEST,
                Code::BadRequest,
                "Niteni could not read this request.",
            ),
            Self::Locked => (
                StatusCode::UNAUTHORIZED,
                Code::Locked,
                "Niteni is locked. Enter your passphrase to continue.",
            ),
            Self::NotFound | Self::Store(StoreError::NotFound) => (
                StatusCode::NOT_FOUND,
                Code::NotFound,
                "This no longer exists.",
            ),
            Self::NotOurPage => (
                StatusCode::FORBIDDEN,
                Code::NotOurPage,
                "This request did not come from Niteni's own page.",
            ),
            Self::Store(StoreError::WrongPassphrase) => (
                StatusCode::FORBIDDEN,
                Code::WrongPassphrase,
                "That passphrase doesn't open this file.",
            ),
            Self::Store(StoreError::AlreadyExists) => (
                StatusCode::CONFLICT,
                Code::Exists,
                "There is already a database here. It was not changed.",
            ),
            Self::Store(StoreError::DuplicateAsset) => (
                StatusCode::CONFLICT,
                Code::Exists,
                "Another asset already has this name.",
            ),
            Self::Store(StoreError::DuplicateCve) => (
                StatusCode::CONFLICT,
                Code::Exists,
                "This CVE is in your list already.",
            ),
            Self::Store(StoreError::Missing) => (
                StatusCode::NOT_FOUND,
                Code::NotFound,
                "There is no database here yet.",
            ),
            Self::Store(StoreError::NewerVersion) => (
                StatusCode::CONFLICT,
                Code::NewerVersion,
                "A newer version of Niteni wrote this file. Update Niteni to open it.",
            ),
            Self::Store(StoreError::NoEncryption) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                Code::Unexpected,
                "This copy of Niteni was built without encryption, so it won't save anything.",
            ),
            Self::Store(StoreError::File(_) | StoreError::Database(_)) | Self::Unexpected(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                Code::Unexpected,
                "Something went wrong. Nothing was changed.",
            ),
        };

        if status.is_server_error() {
            // Causes go to the log only. They never contain passphrases.
            tracing::error!(error = &self as &dyn Error, "request failed");
        }

        let message = message.to_owned();
        let fields = match self {
            Self::Invalid(fields) | Self::Store(StoreError::Invalid(fields)) => fields,
            _ => Vec::new(),
        };
        let body = ErrorBody {
            code,
            message,
            fields,
        };
        (status, Json(body)).into_response()
    }
}

/// Reads a JSON body and answers with our own error when that fails.
pub(crate) struct Body<T>(pub T);

impl<S, T> FromRequest<S> for Body<T>
where
    S: Send + Sync,
    Json<T>: FromRequest<S, Rejection = JsonRejection>,
{
    type Rejection = ApiError;

    async fn from_request(request: Request, state: &S) -> Result<Self, Self::Rejection> {
        match Json::from_request(request, state).await {
            Ok(Json(body)) => Ok(Self(body)),
            Err(_) => Err(ApiError::BadRequest),
        }
    }
}
