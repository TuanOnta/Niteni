//! Single facts that Niteni remembers about itself.

use rusqlite::{OptionalExtension, params};

use crate::{Store, StoreError};

/// The version of CISA's list that was imported last.
pub(crate) const KEV_VERSION: &str = "kev_version";

/// When the last backup was made, in UTC.
pub(crate) const LAST_BACKUP: &str = "last_backup";

/// The role path that someone follows.
const MY_PATH: &str = "my_path";

impl Store {
    /// The role path that someone follows, if they chose one.
    pub fn my_path(&self) -> Result<Option<String>, StoreError> {
        self.setting(MY_PATH)
    }

    /// Remembers which role path someone follows, or that they follow none.
    pub fn follow_path(&self, path: Option<&str>) -> Result<(), StoreError> {
        match path {
            Some(path) => self.remember(MY_PATH, path),
            None => {
                self.conn
                    .execute("DELETE FROM setting WHERE key = ?1", [MY_PATH])?;
                Ok(())
            }
        }
    }

    pub(crate) fn setting(&self, key: &'static str) -> Result<Option<String>, StoreError> {
        Ok(self
            .conn
            .prepare_cached("SELECT value FROM setting WHERE key = ?1")?
            .query_row([key], |row| row.get(0))
            .optional()?)
    }

    pub(crate) fn remember(&self, key: &'static str, value: &str) -> Result<(), StoreError> {
        self.conn.execute(
            "INSERT INTO setting (key, value) VALUES (?1, ?2)
             ON CONFLICT (key) DO UPDATE SET value = excluded.value",
            params![key, value],
        )?;
        Ok(())
    }
}
