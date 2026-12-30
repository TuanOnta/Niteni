//! Creating, unlocking, locking, backing up and restoring the database.

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Multipart, State, multipart::Field},
    http::{HeaderValue, StatusCode, header::CONTENT_TYPE},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use niteni_store::{PASSPHRASE_MIN, Passphrase, Vault};
use serde::{Deserialize, Serialize};
use tempfile::{NamedTempFile, TempPath};
use tokio::io::AsyncWriteExt;
use ts_rs::TS;

use crate::{
    AppState,
    error::{ApiError, Body},
    state::Unlocked,
};

/// Larger than any backup is expected to be, small enough to protect the disk.
const BACKUP_MAX: usize = 2 * 1024 * 1024 * 1024;

pub(crate) fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(status))
        .route("/create", post(create))
        .route("/unlock", post(unlock))
        .route("/lock", post(lock))
        .route("/backup", get(backup))
        .route(
            "/restore",
            post(restore).layer(DefaultBodyLimit::max(BACKUP_MAX)),
        )
}

/// What the app should show first.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum VaultState {
    /// Nothing has been created yet.
    New,
    /// A passphrase is needed.
    Locked,
    /// This browser has an open session.
    Open,
}

/// The state of the encrypted database.
#[derive(Debug, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct VaultStatus {
    /// What the app should show first.
    pub state: VaultState,
    /// The shortest passphrase allowed for a new database.
    pub passphrase_min: usize,
    /// The running version of Niteni.
    pub version: &'static str,
    /// Where the encrypted file is. Only shown once unlocked.
    pub file: Option<String>,
}

async fn status(
    State(state): State<AppState>,
    unlocked: Result<Unlocked, ApiError>,
) -> Json<VaultStatus> {
    let vault = state.vault();
    let file = unlocked.ok().map(|_| vault.file().display().to_string());
    Json(VaultStatus {
        state: match (&file, vault.exists()) {
            (Some(_), _) => VaultState::Open,
            (None, true) => VaultState::Locked,
            (None, false) => VaultState::New,
        },
        passphrase_min: PASSPHRASE_MIN,
        version: env!("CARGO_PKG_VERSION"),
        file,
    })
}

/// A passphrase on its way in. It has no `Debug`, so it can't be logged.
#[derive(Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct PassphraseInput {
    /// Exactly as typed.
    pub passphrase: String,
}

/// Proof that the database was unlocked. Send it as `Authorization: Bearer`.
#[derive(Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct SessionStarted {
    /// Works until Niteni is locked or stopped.
    pub token: String,
}

async fn create(
    State(state): State<AppState>,
    Body(input): Body<PassphraseInput>,
) -> Result<Json<SessionStarted>, ApiError> {
    start(&state, input.passphrase, Vault::create).await
}

async fn unlock(
    State(state): State<AppState>,
    Body(input): Body<PassphraseInput>,
) -> Result<Json<SessionStarted>, ApiError> {
    start(&state, input.passphrase, Vault::open).await
}

async fn start(
    state: &AppState,
    passphrase: String,
    open: impl FnOnce(&Vault, &Passphrase) -> Result<niteni_store::Store, niteni_store::StoreError>
    + Send
    + 'static,
) -> Result<Json<SessionStarted>, ApiError> {
    let token = state.unlock_with(Passphrase::new(passphrase), open).await?;
    Ok(Json(SessionStarted {
        token: token.into_string(),
    }))
}

async fn lock(State(state): State<AppState>, _unlocked: Unlocked) -> StatusCode {
    state.lock().await;
    StatusCode::NO_CONTENT
}

/// Sends a complete copy, still encrypted with the passphrase.
async fn backup(State(state): State<AppState>, unlocked: Unlocked) -> Result<Response, ApiError> {
    let dir = state.vault().dir().to_owned();
    let copy = unlocked
        .run(move |store| {
            let folder = tempfile::tempdir_in(dir)?;
            let file = folder.path().join("backup");
            store.backup_to(&file)?;
            Ok(std::fs::read(file)?)
        })
        .await?;
    let kind = HeaderValue::from_static("application/octet-stream");
    Ok(([(CONTENT_TYPE, kind)], copy).into_response())
}

/// Takes a form with `passphrase` and `file`, in that order.
async fn restore(
    State(state): State<AppState>,
    mut form: Multipart,
) -> Result<Json<SessionStarted>, ApiError> {
    let mut passphrase = None;
    while let Some(field) = form.next_field().await.map_err(|_| ApiError::BadRequest)? {
        match (field.name(), passphrase.take()) {
            (Some("passphrase"), None) => {
                passphrase = Some(field.text().await.map_err(|_| ApiError::BadRequest)?);
            }
            (Some("file"), Some(passphrase)) => {
                let copy = save(state.vault(), field).await?;
                return start(&state, passphrase, move |vault, passphrase| {
                    vault.restore(&copy, passphrase)
                })
                .await;
            }
            _ => return Err(ApiError::BadRequest),
        }
    }
    Err(ApiError::BadRequest)
}

/// Saves an uploaded file next to the database. It is deleted when dropped,
/// unless restoring moves it into place first.
async fn save(vault: &Vault, mut upload: Field<'_>) -> Result<TempPath, ApiError> {
    vault.prepare_dir()?;
    let temporary = NamedTempFile::new_in(vault.dir()).map_err(ApiError::unexpected)?;
    let (file, path) = temporary.into_parts();
    let mut file = tokio::fs::File::from_std(file);
    while let Some(part) = upload.chunk().await.map_err(|_| ApiError::BadRequest)? {
        file.write_all(&part).await.map_err(ApiError::unexpected)?;
    }
    file.flush().await.map_err(ApiError::unexpected)?;
    Ok(path)
}
