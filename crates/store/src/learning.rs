//! Saving what you did with the lessons and role paths.

use std::collections::{HashMap, HashSet};

use niteni_core::{
    Checked, Date,
    lesson::{Attempt, AttemptInput, LessonNoteInput, Progress, TickKind},
    prose::Prose,
};
use rusqlite::params;

use crate::{Store, StoreError, read::known, work_log::day_of};

/// What someone did with one lesson.
#[derive(Debug, Clone, Default)]
pub struct Learned {
    attempts: Vec<Attempt>,
    /// Your own words about it.
    pub note: String,
    /// When the practice was done, in UTC.
    pub practised_at: Option<String>,
}

impl Learned {
    /// Works out where someone is with the lesson.
    pub fn progress(&self, today: Date) -> Progress {
        let has_begun = !self.note.is_empty() || self.practised_at.is_some();
        Progress::of(&self.attempts, has_begun, today)
    }

    /// Your own words, ready to be shown.
    pub fn prose(&self) -> Prose {
        Prose::new(&*self.note)
    }
}

impl Store {
    /// Loads everything that was done with every lesson, by its key.
    pub fn learned(&self) -> Result<HashMap<String, Learned>, StoreError> {
        let mut learned: HashMap<String, Learned> = HashMap::new();
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM lesson_attempt ORDER BY id")?;
        let mut rows = statement.query([])?;
        while let Some(row) = rows.next()? {
            let at: String = row.get("at")?;
            let Ok(at) = at.parse() else { continue };
            let (correct, asked): (u32, u32) = (row.get("correct")?, row.get("asked")?);
            let of_lesson = learned.entry(row.get("lesson")?).or_default();
            of_lesson.attempts.push(Attempt {
                day: day_of(at),
                passed: correct == asked,
            });
        }
        let mut statement = self.conn.prepare_cached("SELECT * FROM lesson_note")?;
        let mut rows = statement.query([])?;
        while let Some(row) = rows.next()? {
            let of_lesson = learned.entry(row.get("lesson")?).or_default();
            of_lesson.note = row.get("note")?;
            of_lesson.practised_at = row.get("practised_at")?;
        }
        Ok(learned)
    }

    /// Writes down that every question of a lesson was answered.
    pub fn add_attempt(
        &self,
        lesson: &str,
        title: &str,
        input: &Checked<AttemptInput>,
    ) -> Result<(), StoreError> {
        self.conn.execute(
            "INSERT INTO lesson_attempt (lesson, title, correct, asked) VALUES (?1, ?2, ?3, ?4)",
            params![lesson, title, input.right, input.asked],
        )?;
        Ok(())
    }

    /// Replaces your own words about a lesson.
    pub fn set_lesson_note(
        &self,
        lesson: &str,
        input: &Checked<LessonNoteInput>,
    ) -> Result<(), StoreError> {
        self.conn.execute(
            "INSERT INTO lesson_note (lesson, note) VALUES (?1, ?2)
             ON CONFLICT (lesson) DO UPDATE SET note = excluded.note",
            params![lesson, input.note],
        )?;
        Ok(())
    }

    /// Ticks or unticks the practice of a lesson.
    pub fn set_practised(&self, lesson: &str, done: bool) -> Result<(), StoreError> {
        let at = done.then(|| self.now());
        self.conn.execute(
            "INSERT INTO lesson_note (lesson, practised_at) VALUES (?1, ?2)
             ON CONFLICT (lesson) DO UPDATE SET practised_at = excluded.practised_at",
            params![lesson, at],
        )?;
        Ok(())
    }

    /// Loads what was ticked in a role path.
    pub fn path_ticks(&self, path: &str) -> Result<HashSet<(TickKind, String)>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT kind, text FROM path_tick WHERE path = ?1")?;
        let ticks = statement
            .query_map([path], |row| Ok((known(row, "kind")?, row.get("text")?)))?
            .collect::<Result<_, _>>()?;
        Ok(ticks)
    }

    /// Ticks or unticks something in a role path.
    pub fn set_path_tick(
        &self,
        path: &str,
        kind: TickKind,
        text: &str,
        done: bool,
    ) -> Result<(), StoreError> {
        let statement = if done {
            "INSERT OR IGNORE INTO path_tick (path, kind, text) VALUES (?1, ?2, ?3)"
        } else {
            "DELETE FROM path_tick WHERE path = ?1 AND kind = ?2 AND text = ?3"
        };
        self.conn
            .execute(statement, params![path, kind.as_str(), text])?;
        Ok(())
    }
}
