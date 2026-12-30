//! What the server remembers while it runs: the open database and its session.

use std::{
    fmt::Write as _,
    sync::{Arc, Mutex, PoisonError},
    time::Duration,
};

use axum::{
    extract::FromRequestParts,
    http::{header::AUTHORIZATION, request::Parts},
};
use niteni_store::{Passphrase, Store, StoreError, Vault};
use subtle::ConstantTimeEq;
use tokio::sync::{Mutex as AsyncMutex, RwLock};

use crate::error::ApiError;

/// Slows down guessing. SQLCipher's own key stretching adds to this.
const WRONG_PASSPHRASE_DELAY: Duration = Duration::from_millis(500);

/// Shared by every request.
#[derive(Clone)]
pub struct AppState(Arc<Inner>);

struct Inner {
    vault: Vault,
    port: u16,
    session: RwLock<Option<Session>>,
    /// Held while opening the database, so guesses happen one at a time.
    turn: AsyncMutex<()>,
}

/// Exists only while the database is unlocked.
struct Session {
    token: Token,
    store: Arc<Mutex<Store>>,
}

impl AppState {
    /// Starts with the database locked.
    pub fn new(vault: Vault, port: u16) -> Self {
        Self(Arc::new(Inner {
            vault,
            port,
            session: RwLock::new(None),
            turn: AsyncMutex::new(()),
        }))
    }

    pub(crate) fn vault(&self) -> &Vault {
        &self.0.vault
    }

    /// True for the addresses under which Niteni serves its own page.
    pub(crate) fn is_own_host(&self, host: &str) -> bool {
        host.strip_prefix("127.0.0.1:")
            .or_else(|| host.strip_prefix("localhost:"))
            .is_some_and(|port| port == self.0.port.to_string())
    }

    /// Creates, opens or restores the database, then starts a session.
    pub(crate) async fn unlock_with(
        &self,
        passphrase: Passphrase,
        open: impl FnOnce(&Vault, &Passphrase) -> Result<Store, StoreError> + Send + 'static,
    ) -> Result<Token, ApiError> {
        let _turn = self.0.turn.lock().await;
        let vault = self.0.vault.clone();
        let opened = blocking(move || open(&vault, &passphrase)).await;
        if matches!(opened, Err(ApiError::Store(StoreError::WrongPassphrase))) {
            tokio::time::sleep(WRONG_PASSPHRASE_DELAY).await;
        }
        let store = opened?;

        let mut session = self.0.session.write().await;
        if let Some(session) = &*session {
            // Another tab already unlocked the same database. Share its session.
            return Ok(session.token.clone());
        }
        let token = Token::random()?;
        *session = Some(Session {
            token: token.clone(),
            store: Arc::new(Mutex::new(store)),
        });
        Ok(token)
    }

    /// Ends the session. The file closes once running requests finish.
    pub async fn lock(&self) {
        self.0.session.write().await.take();
    }

    async fn store_for(&self, token: &str) -> Option<Arc<Mutex<Store>>> {
        let session = self.0.session.read().await;
        session
            .as_ref()
            .filter(|session| session.token.matches(token))
            .map(|session| Arc::clone(&session.store))
    }
}

/// Proves that a request comes from someone who unlocked the database.
///
/// Every route that takes this answers 401 while Niteni is locked.
pub(crate) struct Unlocked(Arc<Mutex<Store>>);

impl Unlocked {
    /// Runs database work without blocking the rest of the server.
    pub(crate) async fn run<T: Send + 'static>(
        self,
        work: impl FnOnce(&Store) -> Result<T, StoreError> + Send + 'static,
    ) -> Result<T, ApiError> {
        blocking(move || work(&self.0.lock().unwrap_or_else(PoisonError::into_inner))).await
    }
}

impl FromRequestParts<AppState> for Unlocked {
    type Rejection = ApiError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let token = parts
            .headers
            .get(AUTHORIZATION)
            .and_then(|value| value.to_str().ok())
            .and_then(|value| value.strip_prefix("Bearer "))
            .ok_or(ApiError::Locked)?;
        state
            .store_for(token)
            .await
            .map(Self)
            .ok_or(ApiError::Locked)
    }
}

/// A random session key. It dies with the session.
#[derive(Clone)]
pub(crate) struct Token(String);

impl Token {
    fn random() -> Result<Self, ApiError> {
        let mut bytes = [0u8; 32];
        getrandom::fill(&mut bytes).map_err(ApiError::unexpected)?;
        let text = bytes.iter().fold(String::new(), |mut text, byte| {
            let _ = write!(text, "{byte:02x}");
            text
        });
        Ok(Self(text))
    }

    /// Compares without revealing how much of a guess was right.
    fn matches(&self, guess: &str) -> bool {
        self.0.as_bytes().ct_eq(guess.as_bytes()).into()
    }

    pub(crate) fn into_string(self) -> String {
        self.0
    }
}

async fn blocking<T: Send + 'static>(
    work: impl FnOnce() -> Result<T, StoreError> + Send + 'static,
) -> Result<T, ApiError> {
    let result = tokio::task::spawn_blocking(work)
        .await
        .map_err(ApiError::unexpected)?;
    Ok(result?)
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::*;

    #[test]
    fn only_exact_addresses_are_ours() {
        let state = AppState::new(Vault::in_dir(Path::new("unused")), 6483);
        assert!(state.is_own_host("127.0.0.1:6483"));
        assert!(state.is_own_host("localhost:6483"));
        for host in [
            "evil.example:6483",
            "127.0.0.1",
            "127.0.0.1:80",
            "localhost:64830",
            "localhost.evil.example:6483",
            "",
        ] {
            assert!(!state.is_own_host(host), "{host}");
        }
    }

    #[test]
    fn tokens_are_long_and_never_repeat() {
        let first = Token::random().unwrap();
        let second = Token::random().unwrap();
        assert_eq!(first.0.len(), 64);
        assert!(first.matches(&first.0));
        assert!(!first.matches(&second.0));
        assert!(!first.matches(""));
    }
}
