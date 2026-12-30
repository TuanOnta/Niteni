//! Brings a database up to the current layout.

use rusqlite::Connection;

use crate::StoreError;

/// Every change to the layout, in order.
///
/// Never edit a file that has shipped. Add the next one instead: users' data
/// was written by the old files.
const MIGRATIONS: &[&str] = &[
    include_str!("../migrations/0001_start.sql"),
    include_str!("../migrations/0002_findings.sql"),
    include_str!("../migrations/0003_scans.sql"),
    include_str!("../migrations/0004_reports.sql"),
    include_str!("../migrations/0005_cves.sql"),
    include_str!("../migrations/0006_daily_work.sql"),
    include_str!("../migrations/0007_learning.sql"),
];

/// Runs the migrations this database hasn't had yet.
pub(crate) fn run(conn: &mut Connection) -> Result<(), StoreError> {
    let applied: u32 = conn.pragma_query_value(None, "user_version", |row| row.get(0))?;
    let applied = applied as usize;
    if applied > MIGRATIONS.len() {
        return Err(StoreError::NewerVersion);
    }

    for (sql, version) in MIGRATIONS.iter().zip(1u32..).skip(applied) {
        // The change and the new version number are saved together or not at all.
        let tx = conn.transaction()?;
        tx.execute_batch(sql)?;
        tx.pragma_update(None, "user_version", version)?;
        tx.commit()?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn running_twice_changes_nothing() {
        let mut conn = Connection::open_in_memory().unwrap();
        run(&mut conn).unwrap();
        run(&mut conn).unwrap();
        let version: u32 = conn
            .pragma_query_value(None, "user_version", |row| row.get(0))
            .unwrap();
        assert_eq!(version as usize, MIGRATIONS.len());
    }

    #[test]
    fn a_file_from_a_newer_version_is_left_alone() {
        let mut conn = Connection::open_in_memory().unwrap();
        conn.pragma_update(None, "user_version", 9_999).unwrap();
        assert!(matches!(run(&mut conn), Err(StoreError::NewerVersion)));
    }
}
