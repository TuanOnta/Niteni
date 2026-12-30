//! The passphrase that unlocks the database.

use std::fmt;

use niteni_core::FieldError;
use zeroize::Zeroizing;

use crate::StoreError;

/// The shortest passphrase allowed for a new database.
///
/// Anyone who copies the file can guess for as long as they like, so length is
/// the only real protection. NIST SP 800-63B-4 asks for 15 characters when a
/// password is the only factor.
pub const PASSPHRASE_MIN: usize = 15;

/// A passphrase that is wiped from memory after use and never printed.
pub struct Passphrase(Zeroizing<String>);

impl Passphrase {
    /// Wraps a passphrase exactly as typed. Spaces count.
    pub fn new(text: String) -> Self {
        Self(Zeroizing::new(text))
    }

    /// Checks that a new passphrase is long enough.
    pub fn check_strength(&self) -> Result<(), StoreError> {
        if self.0.chars().count() < PASSPHRASE_MIN {
            return Err(StoreError::Invalid(vec![FieldError::new(
                "passphrase",
                format!("Use at least {PASSPHRASE_MIN} characters. Four random words work well."),
            )]));
        }
        Ok(())
    }

    pub(crate) fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for Passphrase {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("Passphrase(hidden)")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn short_passphrases_are_refused() {
        assert!(Passphrase::new("x".repeat(14)).check_strength().is_err());
        assert!(Passphrase::new("x".repeat(15)).check_strength().is_ok());
    }

    #[test]
    fn length_counts_characters_not_bytes() {
        assert!(Passphrase::new("é".repeat(14)).check_strength().is_err());
    }

    #[test]
    fn a_passphrase_never_appears_in_logs() {
        let text = format!("{:?}", Passphrase::new("correct horse battery".to_owned()));
        assert!(!text.contains("horse"));
    }
}
