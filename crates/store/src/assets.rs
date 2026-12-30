//! Saving and finding assets.

use niteni_core::{
    Checked,
    asset::{Asset, AssetInput, AssetSummary, may_delete, only_named},
    log::Test,
};
use rusqlite::{ErrorCode, OptionalExtension, Row, params};

use crate::{
    Store, StoreError,
    read::{filled, known},
};

const SELECT: &str = "SELECT asset.*,
            (SELECT count(*) FROM test WHERE asset_id = asset.id) AS tests,
            (SELECT count(*) FROM finding_asset WHERE asset_id = asset.id) AS findings
     FROM asset";

/// Which assets to list.
#[derive(Debug, Clone, Default)]
pub struct AssetFilter {
    /// Text to find in the name, owner or note. Empty finds everything.
    pub search: String,
    /// Only assets that nobody owns.
    pub needs_owner: bool,
}

impl Store {
    /// Lists matching assets by name.
    pub fn assets(&self, filter: &AssetFilter) -> Result<Vec<Asset>, StoreError> {
        let mut statement = self.conn.prepare_cached(&format!(
            "{SELECT}
             WHERE (?1 = '' OR instr(fold(name), ?1) OR instr(fold(note), ?1)
                    OR instr(fold(coalesce(owner, '')), ?1))
               AND (NOT ?2 OR owner IS NULL)
             ORDER BY name"
        ))?;
        let search = filter.search.trim().to_lowercase();
        let assets = statement
            .query_map(params![search, filter.needs_owner], read_asset)?
            .collect::<Result<_, _>>()?;
        Ok(assets)
    }

    /// Counts assets, and the ones that need attention.
    pub fn asset_summary(&self) -> Result<AssetSummary, StoreError> {
        Ok(self.conn.query_row(
            "SELECT count(*), count(*) FILTER (WHERE owner IS NULL) FROM asset",
            [],
            |row| {
                Ok(AssetSummary {
                    total: row.get(0)?,
                    needs_owner: row.get(1)?,
                })
            },
        )?)
    }

    /// Loads one asset.
    pub fn asset(&self, id: i64) -> Result<Asset, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached(&format!("{SELECT} WHERE id = ?1"))?;
        Ok(statement.query_row([id], read_asset)?)
    }

    /// Finds the tests that were done on an asset in every assessment, newest first.
    pub fn tests_on(&self, asset: i64) -> Result<Vec<Test>, StoreError> {
        self.tests_where("asset_id = ?1", [asset])
    }

    /// Adds an asset.
    pub fn add_asset(&self, asset: &Checked<AssetInput>) -> Result<Asset, StoreError> {
        self.conn
            .execute(
                "INSERT INTO asset (name, kind, owner, exposure, note)
                 VALUES (?1, ?2, ?3, ?4, ?5)",
                params![
                    asset.name,
                    asset.kind.as_str(),
                    filled(&asset.owner),
                    asset.exposure.as_str(),
                    asset.note,
                ],
            )
            .map_err(explain)?;
        let id = self.conn.last_insert_rowid();
        self.link_scans(id, &asset.name)?;
        self.asset(id)
    }

    /// Replaces the details of an asset.
    pub fn update_asset(&self, id: i64, asset: &Checked<AssetInput>) -> Result<Asset, StoreError> {
        self.conn
            .execute(
                "UPDATE asset
                 SET name = ?2, kind = ?3, owner = ?4, exposure = ?5, note = ?6,
                     updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                 WHERE id = ?1",
                params![
                    id,
                    asset.name,
                    asset.kind.as_str(),
                    filled(&asset.owner),
                    asset.exposure.as_str(),
                    asset.note,
                ],
            )
            .map_err(explain)?;
        self.link_scans(id, &asset.name)?;
        self.asset(id)
    }

    /// Deletes an asset. Refused while tests or findings refer to it.
    pub fn delete_asset(&self, id: i64) -> Result<(), StoreError> {
        self.in_one_go(|store| {
            let asset = store.asset(id)?;
            may_delete(asset.tests, asset.findings)?;
            store.delete_one("DELETE FROM asset WHERE id = ?1", id)
        })
    }

    /// Finds the asset with this name, or adds it.
    pub(crate) fn asset_named(&self, name: &Checked<String>) -> Result<i64, StoreError> {
        let known = self
            .conn
            .query_row(
                "SELECT id FROM asset WHERE name = ?1",
                [name.as_str()],
                |row| row.get(0),
            )
            .optional()?;
        match known {
            Some(id) => Ok(id),
            None => Ok(self.add_asset(&only_named(name))?.id),
        }
    }
}

fn read_asset(row: &Row<'_>) -> rusqlite::Result<Asset> {
    Ok(Asset {
        id: row.get("id")?,
        name: row.get("name")?,
        kind: known(row, "kind")?,
        owner: row.get("owner")?,
        exposure: known(row, "exposure")?,
        note: row.get("note")?,
        tests: row.get("tests")?,
        findings: row.get("findings")?,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
    })
}

/// Turns the one error people can cause here into one they can understand.
fn explain(error: rusqlite::Error) -> StoreError {
    match error.sqlite_error_code() {
        Some(ErrorCode::ConstraintViolation) => StoreError::DuplicateAsset,
        _ => error.into(),
    }
}
