//! The names of what was tested, or what a finding is on.
//!
//! They have a table of their own, so that one name is always written the same way. The
//! table is older than that: it also has columns that nothing uses any more.

use niteni_core::Checked;
use rusqlite::{OptionalExtension, params};

use crate::{Store, StoreError};

/// How many names are suggested at once.
const SUGGESTED: u32 = 20;

impl Store {
    /// Finds names that a test or a finding uses, to suggest them while someone types.
    pub fn places(&self, search: &str) -> Result<Vec<String>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT name FROM asset
             WHERE instr(fold(name), ?1)
               AND (EXISTS (SELECT 1 FROM test WHERE asset_id = asset.id)
                    OR EXISTS (SELECT 1 FROM finding_asset WHERE asset_id = asset.id))
             ORDER BY name LIMIT ?2",
        )?;
        let search = search.trim().to_lowercase();
        let names = statement
            .query_map(params![search, SUGGESTED], |row| row.get(0))?
            .collect::<Result<_, _>>()?;
        Ok(names)
    }

    /// Finds the row with this name, or adds it.
    pub(crate) fn asset_named(&self, name: &Checked<String>) -> Result<i64, StoreError> {
        let known = self
            .conn
            .query_row(
                "SELECT id FROM asset WHERE name = ?1",
                [name.as_str()],
                |row| row.get(0),
            )
            .optional()?;
        if let Some(id) = known {
            return Ok(id);
        }
        self.conn.execute(
            "INSERT INTO asset (name, kind, exposure, note) VALUES (?1, 'other', 'unknown', '')",
            [name.as_str()],
        )?;
        Ok(self.conn.last_insert_rowid())
    }
}
