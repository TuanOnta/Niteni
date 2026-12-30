//! What needs you today, from every part of Niteni, in one list.

use jiff::civil::Date;
use serde::Serialize;
use ts_rs::TS;

use crate::{
    assessment::AssessmentSummary,
    attention::{Attention, days_between},
    cve::{CveSummary, Urgency},
    detection::Detection,
    finding::FindingSummary,
    follow_up::FollowUp,
    text::count,
    work_log::Work,
};

/// A backup that is older than this is worth a reminder.
const BACKUP_DAYS: i64 = 7;

/// Which part of Niteni something comes from, and so which page to open.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum TodoKind {
    /// Someone has to be asked again.
    FollowUp,
    /// A finding has to be fixed, tested or reviewed.
    Finding,
    /// Assets have to be checked for a vulnerability.
    Cve,
    /// Blue has to look for a test.
    Assessment,
    /// A detection has to be tested.
    Detection,
    /// Lessons are waiting to be repeated.
    Lessons,
    /// Assets have no owner.
    Assets,
    /// There is no recent backup.
    Backup,
}

/// One thing that needs you.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Todo {
    /// Where it comes from.
    pub kind: TodoKind,
    /// The record to open, if it is about one.
    #[ts(type = "number | null")]
    pub id: Option<i64>,
    /// What it is about.
    pub title: String,
    /// Why it needs you.
    pub attention: Attention,
}

impl Todo {
    /// A finding that needs work soon.
    pub fn finding(finding: &FindingSummary) -> Option<Self> {
        Some(Self {
            kind: TodoKind::Finding,
            id: Some(finding.id),
            title: finding.title.clone(),
            attention: finding.attention.clone()?,
        })
    }

    /// Someone who has to be asked again.
    pub fn follow_up(follow_up: &FollowUp) -> Option<Self> {
        Some(Self {
            kind: TodoKind::FollowUp,
            id: Some(follow_up.id),
            title: format!("Ask {}: {}", follow_up.person, follow_up.what),
            attention: follow_up.attention.clone()?,
        })
    }

    /// A vulnerability that can't wait, and that isn't checked or written down yet.
    pub fn cve(cve: &CveSummary, has_finding: bool) -> Option<Self> {
        let urgent = match cve.advice.urgency {
            Urgency::Now => true,
            Urgency::Soon => false,
            _ => return None,
        };
        let text = match (cve.unchecked, cve.affected) {
            (0, _) if has_finding => return None,
            (0, _) => "Affected, and no finding says who fixes it".to_owned(),
            (unchecked, _) => format!("{} to check", count(unchecked, "asset")),
        };
        Some(Self {
            kind: TodoKind::Cve,
            id: Some(cve.id),
            title: match &*cve.title {
                "" => cve.name.clone(),
                title => format!("{}: {title}", cve.name),
            },
            attention: Attention { text, urgent },
        })
    }

    /// An assessment with tests that blue hasn't looked for.
    pub fn assessment(assessment: &AssessmentSummary) -> Option<Self> {
        let unchecked = assessment.outcomes.unchecked;
        (unchecked > 0).then(|| Self {
            kind: TodoKind::Assessment,
            id: Some(assessment.id),
            title: assessment.title.clone(),
            attention: Attention::soon(format!(
                "Blue has to look for {}",
                count(unchecked, "test")
            )),
        })
    }

    /// A detection that needs a test, or that stopped working.
    pub fn detection(detection: &Detection) -> Option<Self> {
        Some(Self {
            kind: TodoKind::Detection,
            id: Some(detection.id),
            title: detection.name.clone(),
            attention: detection.attention.clone()?,
        })
    }

    /// Lessons that should be repeated, so that they aren't forgotten.
    pub fn lessons(due: u32) -> Option<Self> {
        (due > 0).then(|| Self {
            kind: TodoKind::Lessons,
            id: None,
            title: format!("Repeat {}", count(due, "lesson")),
            attention: Attention::soon("A few minutes, before you forget them"),
        })
    }

    /// Assets that nobody could fix anything on.
    pub fn assets(without_owner: u32) -> Option<Self> {
        (without_owner > 0).then(|| Self {
            kind: TodoKind::Assets,
            id: None,
            title: format!("{} without an owner", count(without_owner, "asset")),
            attention: Attention::soon("Nobody can fix what is found on them"),
        })
    }

    /// A reminder when the last backup is old, or when there is none.
    pub fn backup(last: Option<Date>, today: Date) -> Option<Self> {
        let text = match last.map(|last| days_between(last, today)) {
            Some(days) if days < BACKUP_DAYS => return None,
            Some(days) => format!("The last one is {days} days old"),
            None => "There is none yet".to_owned(),
        };
        Some(Self {
            kind: TodoKind::Backup,
            id: None,
            title: "Download a backup".to_owned(),
            attention: Attention::soon(text),
        })
    }
}

/// Everything on the first page.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Today {
    /// The day, for example `2026-12-29`.
    pub day: String,
    /// True while there is nothing in Niteni at all.
    pub is_empty: bool,
    /// What needs you: what can't wait comes first.
    pub todos: Vec<Todo>,
    /// Assessments that aren't finished. The one that changed last comes first.
    pub running: Vec<AssessmentSummary>,
    /// What you did today.
    pub work: Vec<Work>,
}

/// Puts what can't wait first. Otherwise, the order of the kinds decides.
pub fn sorted(mut todos: Vec<Todo>) -> Vec<Todo> {
    todos.sort_by_key(|todo| (!todo.attention.urgent, todo.kind));
    todos
}

#[cfg(test)]
mod tests {
    use jiff::civil::date;

    use super::*;
    use crate::cve::Advice;

    fn cve(urgency: Urgency, affected: u32, unchecked: u32) -> CveSummary {
        CveSummary {
            id: 1,
            name: "CVE-2099-10001".to_owned(),
            title: String::new(),
            score: None,
            severity: None,
            advice: Advice {
                urgency,
                reasons: Vec::new(),
            },
            affected,
            unchecked,
        }
    }

    #[test]
    fn a_vulnerability_needs_you_until_it_is_checked_and_written_down() {
        let text = |cve, has_finding| Todo::cve(&cve, has_finding).map(|todo| todo.attention.text);
        assert_eq!(
            text(cve(Urgency::Now, 1, 2), true).unwrap(),
            "2 assets to check"
        );
        assert!(text(cve(Urgency::Soon, 1, 0), false).is_some());
        assert_eq!(text(cve(Urgency::Soon, 1, 0), true), None);
        assert_eq!(text(cve(Urgency::Later, 1, 2), false), None);
        assert_eq!(text(cve(Urgency::Nothing, 0, 0), false), None);
    }

    #[test]
    fn an_old_backup_is_mentioned() {
        let today = date(2026, 12, 29);
        assert!(Todo::backup(None, today).is_some());
        assert_eq!(Todo::backup(Some(date(2026, 12, 23)), today), None);
        let old = Todo::backup(Some(date(2026, 12, 19)), today).unwrap();
        assert_eq!(old.attention.text, "The last one is 10 days old");
    }

    #[test]
    fn what_cannot_wait_comes_first() {
        let todos = sorted(vec![
            Todo::assets(3).unwrap(),
            Todo::cve(&cve(Urgency::Now, 0, 1), false).unwrap(),
            Todo::lessons(1).unwrap(),
        ]);
        let kinds: Vec<_> = todos.iter().map(|todo| todo.kind).collect();
        assert_eq!(kinds, [TodoKind::Cve, TodoKind::Lessons, TodoKind::Assets]);
    }
}
