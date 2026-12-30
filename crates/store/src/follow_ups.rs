//! Saving what you wait for from someone else.

use std::collections::HashMap;

use niteni_core::{
    Checked, Mention,
    follow_up::{Ask, AskInput, FollowUp, FollowUpInput},
};
use rusqlite::{Row, params};

use crate::{Store, StoreError};

const SELECT: &str = "SELECT follow_up.*, finding.title AS finding, cve.name AS cve
                      FROM follow_up
                      LEFT JOIN finding ON finding.id = finding_id
                      LEFT JOIN cve ON cve.id = cve_id";

impl Store {
    /// Lists every follow-up: open ones by date, then the ones that were done last.
    pub fn follow_ups(&self) -> Result<Vec<FollowUp>, StoreError> {
        let mut follow_ups = self.read_follow_ups("true", [])?;
        follow_ups.sort_by(|a, b| {
            (a.done_at.is_some().cmp(&b.done_at.is_some()))
                .then_with(|| b.done_at.cmp(&a.done_at))
                .then_with(|| a.due.cmp(&b.due))
                .then_with(|| a.id.cmp(&b.id))
        });
        Ok(follow_ups)
    }

    /// Lists the ones that aren't done, by date.
    pub(crate) fn open_follow_ups(&self) -> Result<Vec<FollowUp>, StoreError> {
        let mut follow_ups = self.follow_ups()?;
        follow_ups.retain(|follow_up| follow_up.done_at.is_none());
        Ok(follow_ups)
    }

    /// Loads one follow-up with its history.
    pub fn follow_up(&self, id: i64) -> Result<FollowUp, StoreError> {
        self.read_follow_ups("follow_up.id = ?1", [id])?
            .pop()
            .ok_or(StoreError::NotFound)
    }

    /// Writes a follow-up down.
    pub fn add_follow_up(&self, input: &Checked<FollowUpInput>) -> Result<FollowUp, StoreError> {
        self.conn.execute(
            "INSERT INTO follow_up (what, person, due, note, finding_id, cve_id)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![
                input.what,
                input.person,
                input.due,
                input.note,
                input.finding_id,
                input.cve_id
            ],
        )?;
        self.follow_up(self.conn.last_insert_rowid())
    }

    /// Replaces a follow-up. Its history stays.
    pub fn update_follow_up(
        &self,
        id: i64,
        input: &Checked<FollowUpInput>,
    ) -> Result<FollowUp, StoreError> {
        self.conn.execute(
            "UPDATE follow_up
             SET what = ?2, person = ?3, due = ?4, note = ?5, finding_id = ?6, cve_id = ?7
             WHERE id = ?1",
            params![
                id,
                input.what,
                input.person,
                input.due,
                input.note,
                input.finding_id,
                input.cve_id
            ],
        )?;
        self.follow_up(id)
    }

    /// Writes down that someone was asked again, or that it is done.
    pub fn ask_again(&self, id: i64, input: &AskInput) -> Result<FollowUp, StoreError> {
        let input = input.check(self.today())?;
        let due = Some(&*input.due).filter(|due| !due.is_empty());
        self.in_one_go(|store| {
            store.conn.execute(
                "INSERT INTO follow_up_ask (follow_up_id, note, due) VALUES (?1, ?2, ?3)",
                params![id, input.note, due],
            )?;
            if let Some(due) = due {
                store.conn.execute(
                    "UPDATE follow_up SET due = ?2 WHERE id = ?1",
                    params![id, due],
                )?;
            }
            store.follow_up(id)
        })
    }

    /// Deletes a follow-up and its history.
    pub fn delete_follow_up(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM follow_up WHERE id = ?1", id)
    }

    fn read_follow_ups(
        &self,
        condition: &'static str,
        values: impl rusqlite::Params,
    ) -> Result<Vec<FollowUp>, StoreError> {
        let today = self.today();
        let mut asked = self.asked()?;
        let mut statement = self
            .conn
            .prepare_cached(&format!("{SELECT} WHERE {condition}"))?;
        let follow_ups = statement
            .query_map(values, |row| {
                let id = row.get("id")?;
                let due: String = row.get("due")?;
                let history: Vec<Ask> = asked.remove(&id).unwrap_or_default();
                let done_at = history
                    .last()
                    .filter(|last| last.due.is_none())
                    .map(|last| last.at.clone());
                Ok(FollowUp {
                    id,
                    what: row.get("what")?,
                    person: row.get("person")?,
                    attention: FollowUp::attention(&due, done_at.is_some(), today),
                    due,
                    note: row.get("note")?,
                    finding: mention(row, "finding_id", "finding")?,
                    cve: mention(row, "cve_id", "cve")?,
                    history,
                    done_at,
                    created_at: row.get("created_at")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(follow_ups)
    }

    fn asked(&self) -> Result<HashMap<i64, Vec<Ask>>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM follow_up_ask ORDER BY id")?;
        let mut rows = statement.query([])?;
        let mut asked: HashMap<i64, Vec<Ask>> = HashMap::new();
        while let Some(row) = rows.next()? {
            asked
                .entry(row.get("follow_up_id")?)
                .or_default()
                .push(Ask {
                    note: row.get("note")?,
                    at: row.get("at")?,
                    due: row.get("due")?,
                });
        }
        Ok(asked)
    }
}

/// Reads another record that may be missing.
pub(crate) fn mention(row: &Row<'_>, id: &str, name: &str) -> rusqlite::Result<Option<Mention>> {
    Ok(match (row.get(id)?, row.get(name)?) {
        (Some(id), Some(name)) => Some(Mention { id, name }),
        _ => None,
    })
}
