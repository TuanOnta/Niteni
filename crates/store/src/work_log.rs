//! The work log, and everything that needs you today.

use jiff::{Timestamp, ToSpan, tz::TimeZone};
use niteni_core::{
    Checked, Date,
    today::{Today, Todo, sorted},
    work_log::{Event, Work, WorkInput, WorkWeek, monday_of},
};
use rusqlite::params;

use crate::{FindingFilter, Store, StoreError, read::known, settings::LAST_BACKUP};

/// Everything that happened between two moments, in order. Each row has a code for what
/// happened, the record it is about and its name. The words are in niteni-core.
const EVENTS: &str = "
    SELECT 'own' AS event, CAST(id AS TEXT) AS id, text AS about, at FROM work_entry
    UNION ALL
    SELECT 'assessment_started', CAST(id AS TEXT), title, created_at FROM assessment
    UNION ALL
    SELECT 'test_logged', CAST(assessment_id AS TEXT),
           technique || ' on ' || asset.name || '. ' || activity, happened_at
    FROM test JOIN asset ON asset.id = asset_id
    UNION ALL
    SELECT 'finding_written', CAST(id AS TEXT), title, created_at FROM finding
    UNION ALL
    SELECT kind, CAST(finding_id AS TEXT), title, at
    FROM finding_step JOIN finding ON finding.id = finding_id
    UNION ALL
    SELECT 'cve_added', CAST(id AS TEXT), name, created_at FROM cve
    UNION ALL
    SELECT 'cve_checked', CAST(cve_id AS TEXT), name, max(cve_asset.updated_at)
    FROM cve_asset JOIN cve ON cve.id = cve_id
    WHERE state <> 'unchecked'
    GROUP BY cve_id, substr(cve_asset.updated_at, 1, 10)
    UNION ALL
    SELECT 'scan_imported', CAST(id AS TEXT), name, imported_at FROM scan
    UNION ALL
    SELECT 'asked', CAST(id AS TEXT), person || ', ' || what, created_at FROM follow_up
    UNION ALL
    SELECT CASE WHEN ask.due IS NULL THEN 'answered' ELSE 'asked_again' END,
           CAST(follow_up_id AS TEXT), person || ', ' || what, at
    FROM follow_up_ask AS ask JOIN follow_up ON follow_up.id = follow_up_id
    UNION ALL
    SELECT 'detection_' || stage, CAST(detection_id AS TEXT), name, at
    FROM detection_step JOIN detection ON detection.id = detection_id
    UNION ALL
    SELECT CASE WHEN EXISTS (SELECT 1 FROM lesson_attempt AS before
                             WHERE before.lesson = this.lesson AND before.id < this.id
                               AND before.correct = before.asked)
                THEN 'lesson_repeated' ELSE 'lesson_finished' END,
           lesson, title, at
    FROM lesson_attempt AS this WHERE correct = asked";

impl Store {
    /// Collects the week in which a day lies, or this week.
    pub fn work_week(&self, day: Option<Date>) -> Result<WorkWeek, StoreError> {
        let first = monday_of(day.unwrap_or_else(|| self.today()));
        let next = first.saturating_add(7.days());
        Ok(WorkWeek::new(first, self.work_between(first, next)?))
    }

    /// Adds an entry of your own.
    pub fn add_work(&self, input: &Checked<WorkInput>) -> Result<(), StoreError> {
        self.conn.execute(
            "INSERT INTO work_entry (text, at) VALUES (?1, ?2)",
            params![input.text, input.at],
        )?;
        Ok(())
    }

    /// Replaces an entry of your own.
    pub fn update_work(&self, id: i64, input: &Checked<WorkInput>) -> Result<(), StoreError> {
        let changed = self.conn.execute(
            "UPDATE work_entry SET text = ?2, at = ?3 WHERE id = ?1",
            params![id, input.text, input.at],
        )?;
        match changed {
            0 => Err(StoreError::NotFound),
            _ => Ok(()),
        }
    }

    /// Deletes an entry of your own.
    pub fn delete_work(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM work_entry WHERE id = ?1", id)
    }

    /// Collects everything for the first page.
    pub fn today_page(&self) -> Result<Today, StoreError> {
        // One view of the records, even when another tab changes something.
        self.in_one_go(|store| {
            let today = store.today();
            let assessments = store.assessments()?;
            let assets = store.asset_summary()?;
            let cves = store.cves("")?;

            let mut todos: Vec<Todo> = Vec::new();
            todos.extend(store.open_follow_ups()?.iter().filter_map(Todo::follow_up));
            let findings = store.findings(&FindingFilter::default())?;
            todos.extend(findings.iter().filter_map(Todo::finding));
            for cve in &cves {
                let has_finding = !store.findings_about(&cve.name)?.is_empty();
                todos.extend(Todo::cve(cve, has_finding));
            }
            todos.extend(assessments.iter().filter_map(Todo::assessment));
            todos.extend(store.detections()?.iter().filter_map(Todo::detection));
            let learned = store.learned()?;
            let due = learned.values().filter(|one| one.progress(today).is_due);
            todos.extend(Todo::lessons(
                u32::try_from(due.count()).unwrap_or(u32::MAX),
            ));
            todos.extend(Todo::assets(assets.needs_owner));

            let has_work: bool =
                store
                    .conn
                    .query_row(&format!("SELECT EXISTS ({EVENTS})"), [], |row| row.get(0))?;
            let is_empty = !has_work && assets.total == 0;
            if !is_empty {
                todos.extend(Todo::backup(store.last_backup()?, today));
            }

            let tomorrow = today.saturating_add(1.day());
            let work = store.work_between(today, tomorrow)?;
            Ok(Today {
                day: today.to_string(),
                is_empty,
                todos: sorted(todos),
                running: assessments
                    .into_iter()
                    .filter(|assessment| assessment.stage.is_some())
                    .collect(),
                work: work.into_iter().map(|(_, work)| work).collect(),
            })
        })
    }

    /// The day of the last backup, if there was one.
    fn last_backup(&self) -> Result<Option<Date>, StoreError> {
        let at = self.setting(LAST_BACKUP)?;
        Ok(at.and_then(|at| at.parse().ok().map(day_of)))
    }

    /// Everything from the start of one day up to the start of another, each with the day
    /// on which it happened.
    fn work_between(&self, from: Date, to: Date) -> Result<Vec<(Date, Work)>, StoreError> {
        let mut statement = self.conn.prepare_cached(&format!(
            "SELECT * FROM ({EVENTS}) WHERE at >= ?1 AND at < ?2 ORDER BY at, event, id"
        ))?;
        let work = statement
            .query_map([start_of(from), start_of(to)], |row| {
                let event: Event = known(row, "event")?;
                let about: String = row.get("about")?;
                let at: String = row.get("at")?;
                let day = at.parse().map_or(from, day_of);
                Ok((
                    day,
                    Work {
                        kind: event.kind(),
                        id: row.get("id")?,
                        text: event.sentence(&about),
                        at,
                    },
                ))
            })?
            .collect::<Result<_, _>>()?;
        Ok(work)
    }
}

/// The day on the wall of this computer.
pub(crate) fn day_of(moment: Timestamp) -> Date {
    moment.to_zoned_datetime(TimeZone::system()).date()
}

/// The moment at which a day starts here, in UTC and written like every saved moment.
fn start_of(day: Date) -> String {
    day.to_zoned_datetime(TimeZone::system()).map_or_else(
        |_| format!("{day}T00:00:00Z"),
        |start| start.timestamp().to_string(),
    )
}
