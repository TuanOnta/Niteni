//! Collects every record that becomes a note.

use jiff::civil::date;
use niteni_core::{notes::NotesData, work_log::WorkDay};

use crate::{FindingFilter, Store, StoreError};

impl Store {
    /// Collects everything. Your words about lessons are added by the app, because only it
    /// knows what the lessons are called.
    pub fn notes_data(&self) -> Result<NotesData, StoreError> {
        // One view of the records, even when another tab changes something.
        self.in_one_go(|store| {
            let assessments = store.assessments()?;
            let findings = store.findings(&FindingFilter::default())?;
            let work = store.work_between(date(1, 1, 1), date(9999, 12, 30))?;
            Ok(NotesData {
                assessments: assessments
                    .iter()
                    .map(|one| store.assessment(one.id))
                    .collect::<Result<_, _>>()?,
                findings: findings
                    .iter()
                    .map(|one| store.finding(one.id))
                    .collect::<Result<_, _>>()?,
                detections: store.detections()?,
                queries: store.queries()?,
                follow_ups: store.follow_ups()?,
                work: WorkDay::group(work),
                lessons: Vec::new(),
            })
        })
    }
}
