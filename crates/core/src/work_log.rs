//! The work log: what you did, day by day.
//!
//! Most of it writes itself, because Niteni knows when a test was logged or a retest
//! passed. You only add what happened somewhere else.

use std::fmt::Write as _;

use jiff::{ToSpan, civil::Date};
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError,
    field::{Form, named},
};

const TEXT_MAX: usize = 2_000;

/// An entry as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct WorkInput {
    /// What you did.
    pub text: String,
    /// When, in any time zone.
    pub at: String,
}

impl WorkInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let text = form.text("text", &self.text, TEXT_MAX);
        let cleaned = Self {
            text: form.needed("text", text, "Say what you did."),
            at: form.moment("at", &self.at),
        };
        form.done(cleaned)
    }
}

/// Where a line in the work log comes from, and so which page has more about it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum WorkKind {
    /// You wrote it yourself.
    Own,
    /// An assessment was started, or a test in it was logged.
    Assessment,
    /// A finding was written, or something happened to it.
    Finding,
    /// A vulnerability was added or checked.
    Cve,
    /// A scan was imported.
    Scan,
    /// Someone was asked.
    FollowUp,
    /// A detection moved on.
    Detection,
    /// A lesson was finished.
    Lesson,
}

/// Something that Niteni noticed by itself.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Event {
    /// You wrote it yourself.
    Own,
    /// An assessment was started.
    AssessmentStarted,
    /// A test was logged.
    TestLogged,
    /// A finding was written down.
    FindingWritten,
    /// Someone says that a finding is fixed.
    FixReported,
    /// A retest showed that a finding is gone.
    RetestPassed,
    /// A retest showed that a finding is still there.
    RetestFailed,
    /// Someone decided to live with a finding.
    RiskAccepted,
    /// A finding came back.
    Reopened,
    /// A vulnerability was added.
    CveAdded,
    /// Assets were checked for a vulnerability.
    CveChecked,
    /// A scan was imported.
    ScanImported,
    /// Someone was asked for something.
    Asked,
    /// Someone was asked for it again.
    AskedAgain,
    /// Someone did what was asked.
    Answered,
    /// A detection was put on the backlog.
    DetectionPlanned,
    /// Someone started to build a detection.
    DetectionBuilding,
    /// A detection is being tested.
    DetectionTesting,
    /// A detection works.
    DetectionLive,
    /// A lesson was finished.
    LessonFinished,
    /// A lesson was repeated, and still known.
    LessonRepeated,
}

named!(Event {
    Own = "own",
    AssessmentStarted = "assessment_started",
    TestLogged = "test_logged",
    FindingWritten = "finding_written",
    FixReported = "fix_reported",
    RetestPassed = "retest_passed",
    RetestFailed = "retest_failed",
    RiskAccepted = "risk_accepted",
    Reopened = "reopened",
    CveAdded = "cve_added",
    CveChecked = "cve_checked",
    ScanImported = "scan_imported",
    Asked = "asked",
    AskedAgain = "asked_again",
    Answered = "answered",
    DetectionPlanned = "detection_idea",
    DetectionBuilding = "detection_building",
    DetectionTesting = "detection_testing",
    DetectionLive = "detection_live",
    LessonFinished = "lesson_finished",
    LessonRepeated = "lesson_repeated",
});

impl Event {
    /// Which page has more about it.
    pub fn kind(self) -> WorkKind {
        match self {
            Self::Own => WorkKind::Own,
            Self::AssessmentStarted | Self::TestLogged => WorkKind::Assessment,
            Self::FindingWritten
            | Self::FixReported
            | Self::RetestPassed
            | Self::RetestFailed
            | Self::RiskAccepted
            | Self::Reopened => WorkKind::Finding,
            Self::CveAdded | Self::CveChecked => WorkKind::Cve,
            Self::ScanImported => WorkKind::Scan,
            Self::Asked | Self::AskedAgain | Self::Answered => WorkKind::FollowUp,
            Self::DetectionPlanned
            | Self::DetectionBuilding
            | Self::DetectionTesting
            | Self::DetectionLive => WorkKind::Detection,
            Self::LessonFinished | Self::LessonRepeated => WorkKind::Lesson,
        }
    }

    /// The line for the work log. `about` is the name of what it happened to.
    pub fn sentence(self, about: &str) -> String {
        let start = match self {
            Self::Own => return about.to_owned(),
            Self::AssessmentStarted => "Started an assessment",
            Self::TestLogged => "Tested",
            Self::FindingWritten => "Wrote a finding",
            Self::FixReported => "Fix reported",
            Self::RetestPassed => "Retest passed",
            Self::RetestFailed => "Retest failed",
            Self::RiskAccepted => "Risk accepted",
            Self::Reopened => "Opened again",
            Self::CveAdded => "Added a CVE",
            Self::CveChecked => "Checked assets for",
            Self::ScanImported => "Imported a scan",
            Self::Asked => "Asked",
            Self::AskedAgain => "Asked again",
            Self::Answered => "Got an answer",
            Self::DetectionPlanned => "Planned a detection",
            Self::DetectionBuilding => "Started to build a detection",
            Self::DetectionTesting => "Started to test a detection",
            Self::DetectionLive => "A detection is live",
            Self::LessonFinished => "Finished a lesson",
            Self::LessonRepeated => "Repeated a lesson",
        };
        match self {
            Self::CveChecked => format!("{start} {about}"),
            _ => format!("{start}: {about}"),
        }
    }
}

/// One line in the work log.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Work {
    /// Where it comes from.
    pub kind: WorkKind,
    /// The record it is about. For your own entries, the entry itself.
    pub id: String,
    /// What was done.
    pub text: String,
    /// When, in UTC.
    pub at: String,
}

/// One day of work, in the order in which it happened.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct WorkDay {
    /// The day, for example `2026-12-29`.
    pub day: String,
    /// What was done.
    pub work: Vec<Work>,
}

/// One week of work, from Monday to Sunday.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct WorkWeek {
    /// The Monday.
    pub first: String,
    /// The Sunday.
    pub last: String,
    /// The days on which something was done.
    pub days: Vec<WorkDay>,
    /// The whole week as plain text, for an email or a report.
    pub text: String,
}

/// The Monday of the week in which a day lies.
pub fn monday_of(day: Date) -> Date {
    let since = i64::from(day.weekday().to_monday_zero_offset());
    day.saturating_sub(since.days())
}

impl WorkDay {
    /// Groups work by day. It has to be in the order in which it happened.
    pub fn group(work: impl IntoIterator<Item = (Date, Work)>) -> Vec<Self> {
        let mut days: Vec<Self> = Vec::new();
        for (day, work) in work {
            let day = day.to_string();
            match days.last_mut() {
                Some(last) if last.day == day => last.work.push(work),
                _ => days.push(Self {
                    day,
                    work: vec![work],
                }),
            }
        }
        days
    }
}

impl WorkWeek {
    /// Puts a week together, starting on this Monday.
    pub fn new(first: Date, work: impl IntoIterator<Item = (Date, Work)>) -> Self {
        let last = first.saturating_add(6.days());
        let days = WorkDay::group(work);
        Self {
            text: as_text(first, last, &days),
            first: first.to_string(),
            last: last.to_string(),
            days,
        }
    }
}

fn as_text(first: Date, last: Date, days: &[WorkDay]) -> String {
    let day_and_month = "%-d %b %Y";
    let mut text = format!(
        "Work log, {} to {}\n",
        first.strftime(day_and_month),
        last.strftime(day_and_month)
    );
    if days.is_empty() {
        text.push_str("\nNothing was logged.\n");
    }
    for WorkDay { day, work } in days {
        let name = day
            .parse::<Date>()
            .map_or_else(|_| day.clone(), |day| day.strftime("%A %-d %B").to_string());
        let _ = writeln!(text, "\n{name}");
        for Work { text: what, .. } in work {
            // Longer entries stay together under their own dash.
            let _ = writeln!(text, "- {}", what.replace('\n', "\n  "));
        }
    }
    text
}

#[cfg(test)]
mod tests {
    use jiff::civil::date;

    use super::*;
    use crate::field::problems;

    fn work(text: &str) -> Work {
        Work {
            kind: WorkKind::Own,
            id: "1".to_owned(),
            text: text.to_owned(),
            at: "2026-12-29T08:00:00Z".to_owned(),
        }
    }

    #[test]
    fn an_entry_needs_a_text_and_a_time() {
        let input = WorkInput {
            text: "  ".to_owned(),
            at: "later".to_owned(),
        };
        assert_eq!(problems(input.check()), ["text", "at"]);
    }

    #[test]
    fn every_event_becomes_one_line() {
        assert_eq!(Event::Own.sentence("Met the team."), "Met the team.");
        for event in Event::ALL.iter().filter(|event| **event != Event::Own) {
            let line = event.sentence("Something");
            assert!(line.ends_with("Something") && line.len() > 12, "{line}");
        }
    }

    #[test]
    fn a_week_starts_on_monday() {
        let monday = date(2026, 12, 28);
        for day in 28..=31 {
            assert_eq!(monday_of(date(2026, 12, day)), monday);
        }
        assert_eq!(monday_of(date(2027, 1, 3)), monday);
        assert_eq!(monday_of(date(2027, 1, 4)), date(2027, 1, 4));
    }

    #[test]
    fn a_week_is_ready_to_be_sent() {
        let week = WorkWeek::new(
            date(2026, 12, 28),
            [
                (date(2026, 12, 28), work("Met the platform team.")),
                (date(2026, 12, 28), work("Talked about:\npasswords")),
                (date(2027, 1, 2), work("Wrote the report.")),
            ],
        );
        assert_eq!(week.days.len(), 2);
        assert_eq!(week.last, "2027-01-03");
        assert_eq!(
            week.text,
            "Work log, 28 Dec 2026 to 3 Jan 2027\n\n\
             Monday 28 December\n\
             - Met the platform team.\n\
             - Talked about:\n  passwords\n\n\
             Saturday 2 January\n\
             - Wrote the report.\n"
        );
    }
}
