//! Everything that can go wrong with the database.

use niteni_core::{Blocked, FieldError};
use rusqlite::{ErrorCode, ffi};

/// A database error, already sorted by what the user can do about it.
#[derive(Debug, thiserror::Error)]
pub enum StoreError {
    /// The passphrase is wrong, or the file is not a Niteni database.
    #[error("the passphrase is wrong, or the file is damaged")]
    WrongPassphrase,

    /// Some fields need fixing first.
    #[error("some fields need fixing")]
    Invalid(Vec<FieldError>),

    /// A rule doesn't allow this yet. The text says what is missing.
    #[error("this is not allowed yet: {}", .0.0)]
    Blocked(Blocked),

    /// There is already a database here. It is never overwritten.
    #[error("a database already exists here")]
    AlreadyExists,

    /// There is no database here yet.
    #[error("there is no database here yet")]
    Missing,

    /// A newer version of Niteni wrote this file.
    #[error("this file was written by a newer version of Niteni")]
    NewerVersion,

    /// Niteni was built without SQLCipher, so it would write readable data.
    #[error("this build has no encryption and must not be used")]
    NoEncryption,

    /// Another asset already has this name.
    #[error("an asset with this name already exists")]
    DuplicateAsset,

    /// This vulnerability was added before.
    #[error("this vulnerability exists already")]
    DuplicateCve,

    /// The record doesn't exist.
    #[error("this record no longer exists")]
    NotFound,

    /// The file could not be read or written.
    #[error("the file could not be read or written")]
    File(#[from] std::io::Error),

    /// The database reported something unexpected.
    #[error("the database reported an error")]
    Database(#[source] rusqlite::Error),
}

impl From<Vec<FieldError>> for StoreError {
    fn from(fields: Vec<FieldError>) -> Self {
        Self::Invalid(fields)
    }
}

impl From<Blocked> for StoreError {
    fn from(blocked: Blocked) -> Self {
        Self::Blocked(blocked)
    }
}

impl From<rusqlite::Error> for StoreError {
    fn from(error: rusqlite::Error) -> Self {
        match (&error, error.sqlite_error_code()) {
            (rusqlite::Error::QueryReturnedNoRows, _) => Self::NotFound,
            // Something it refers to was deleted in the meantime.
            (rusqlite::Error::SqliteFailure(cause, _), _)
                if cause.extended_code.get() == ffi::SQLITE_CONSTRAINT_FOREIGNKEY =>
            {
                Self::NotFound
            }
            // SQLCipher can't tell a wrong key from a file that isn't a database.
            (_, Some(ErrorCode::NotADatabase)) => Self::WrongPassphrase,
            _ => Self::Database(error),
        }
    }
}
