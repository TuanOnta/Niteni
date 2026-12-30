//! Saving the query library.

use std::collections::HashMap;

use niteni_core::{
    Checked,
    query::{Query, QueryInput},
};
use rusqlite::params;

use crate::{Store, StoreError, read::prose};

impl Store {
    /// Lists every query. The one that was used last comes first.
    pub fn queries(&self) -> Result<Vec<Query>, StoreError> {
        self.read_queries("true", [])
    }

    /// Loads one query.
    pub fn query(&self, id: i64) -> Result<Query, StoreError> {
        self.read_queries("id = ?1", [id])?
            .pop()
            .ok_or(StoreError::NotFound)
    }

    /// Adds a query.
    pub fn add_query(&self, input: &Checked<QueryInput>) -> Result<Query, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "INSERT INTO query (name, language, text, note) VALUES (?1, ?2, ?3, ?4)",
                params![input.name, input.language, input.text, input.note],
            )?;
            let id = store.conn.last_insert_rowid();
            store.set_query_techniques(id, &input.techniques)?;
            store.query(id)
        })
    }

    /// Replaces a query.
    pub fn update_query(&self, id: i64, input: &Checked<QueryInput>) -> Result<Query, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "UPDATE query
                 SET name = ?2, language = ?3, text = ?4, note = ?5,
                     updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                 WHERE id = ?1",
                params![id, input.name, input.language, input.text, input.note],
            )?;
            store.set_query_techniques(id, &input.techniques)?;
            store.query(id)
        })
    }

    /// Remembers that a query was copied just now.
    pub fn use_query(&self, id: i64) -> Result<Query, StoreError> {
        self.conn.execute(
            "UPDATE query SET used_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?1",
            [id],
        )?;
        self.query(id)
    }

    /// Deletes a query. Detections that use it stay.
    pub fn delete_query(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM query WHERE id = ?1", id)
    }

    fn set_query_techniques(&self, id: i64, techniques: &[String]) -> Result<(), StoreError> {
        self.conn
            .execute("DELETE FROM query_technique WHERE query_id = ?1", [id])?;
        let mut statement = self
            .conn
            .prepare_cached("INSERT INTO query_technique (query_id, technique) VALUES (?1, ?2)")?;
        for technique in techniques {
            statement.execute(params![id, technique])?;
        }
        Ok(())
    }

    fn read_queries(
        &self,
        condition: &'static str,
        values: impl rusqlite::Params,
    ) -> Result<Vec<Query>, StoreError> {
        let mut techniques: HashMap<i64, Vec<String>> = HashMap::new();
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM query_technique ORDER BY technique")?;
        let mut rows = statement.query([])?;
        while let Some(row) = rows.next()? {
            let of_query = techniques.entry(row.get("query_id")?).or_default();
            of_query.push(row.get("technique")?);
        }

        let mut statement = self.conn.prepare_cached(&format!(
            "SELECT * FROM query WHERE {condition}
             ORDER BY coalesce(used_at, created_at) DESC, id DESC"
        ))?;
        let queries = statement
            .query_map(values, |row| {
                let id = row.get("id")?;
                Ok(Query {
                    id,
                    name: row.get("name")?,
                    language: row.get("language")?,
                    text: row.get("text")?,
                    note: prose(row, "note")?,
                    techniques: techniques.remove(&id).unwrap_or_default(),
                    used_at: row.get("used_at")?,
                    created_at: row.get("created_at")?,
                    updated_at: row.get("updated_at")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(queries)
    }
}
