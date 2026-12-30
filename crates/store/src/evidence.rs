//! Files that prove a finding or a test, saved inside the encrypted database.

use niteni_core::{
    Checked,
    evidence::{Evidence, FileKind, checksum},
};
use rusqlite::{Row, params};

use crate::{Store, StoreError, read::known};

const SELECT: &str = "SELECT id, name, kind, size, sha256, added_at FROM evidence";

/// What a file proves.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EvidenceOf {
    /// A finding.
    Finding(i64),
    /// A test in the log.
    Test(i64),
}

impl EvidenceOf {
    fn columns(self) -> (Option<i64>, Option<i64>) {
        match self {
            Self::Finding(id) => (Some(id), None),
            Self::Test(id) => (None, Some(id)),
        }
    }
}

impl Store {
    /// Lists the files of a finding or a test, in the order they were added.
    pub fn evidence_of(&self, of: EvidenceOf) -> Result<Vec<Evidence>, StoreError> {
        let mut statement = self.conn.prepare_cached(&format!(
            "{SELECT} WHERE finding_id = ?1 OR test_id = ?2 ORDER BY id"
        ))?;
        let files = statement
            .query_map(of.columns(), read_evidence)?
            .collect::<Result<_, _>>()?;
        Ok(files)
    }

    /// Adds a file. Its content is kept exactly as it is.
    pub fn add_evidence(
        &self,
        of: EvidenceOf,
        name: &Checked<String>,
        data: &[u8],
    ) -> Result<Evidence, StoreError> {
        let (finding, test) = of.columns();
        self.conn.execute(
            "INSERT INTO evidence (finding_id, test_id, name, kind, size, sha256, data)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
            params![
                finding,
                test,
                name.as_str(),
                FileKind::of(data).as_str(),
                i64::try_from(data.len()).unwrap_or(i64::MAX),
                checksum(data),
                data,
            ],
        )?;
        self.evidence(self.conn.last_insert_rowid())
    }

    /// Loads one file without its content.
    pub fn evidence(&self, id: i64) -> Result<Evidence, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached(&format!("{SELECT} WHERE id = ?1"))?;
        Ok(statement.query_row([id], read_evidence)?)
    }

    /// Loads the content of a file.
    pub fn evidence_content(&self, id: i64) -> Result<Vec<u8>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT data FROM evidence WHERE id = ?1")?;
        Ok(statement.query_row([id], |row| row.get(0))?)
    }

    /// Deletes a file.
    pub fn delete_evidence(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM evidence WHERE id = ?1", id)
    }
}

fn read_evidence(row: &Row<'_>) -> rusqlite::Result<Evidence> {
    Ok(Evidence {
        id: row.get("id")?,
        name: row.get("name")?,
        kind: known(row, "kind")?,
        size: row.get("size")?,
        sha256: row.get("sha256")?,
        added_at: row.get("added_at")?,
    })
}
