//! Follow-ups: what you wait for from someone else, and when to ask again.

use jiff::civil::Date;
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{Checked, FieldError, Mention, asset, attention::Attention, field::Form};

const WHAT_MAX: usize = 200;
const NOTE_MAX: usize = 5_000;

/// A follow-up as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct FollowUpInput {
    /// What you wait for, in one line.
    pub what: String,
    /// Who has to do it.
    pub person: String,
    /// The day to ask again.
    pub due: String,
    /// Anything worth remembering.
    pub note: String,
    /// The finding it is about, if there is one.
    #[ts(type = "number | null")]
    pub finding_id: Option<i64>,
    /// The vulnerability it is about, if there is one.
    #[ts(type = "number | null")]
    pub cve_id: Option<i64>,
}

impl FollowUpInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let what = form.line("what", &self.what, WHAT_MAX);
        let person = form.line("person", &self.person, asset::OWNER_MAX);
        let due = form.day("due", &self.due);
        let cleaned = Self {
            what: form.needed("what", what, "Say what you wait for."),
            person: form.needed("person", person, "Say who has to do it."),
            due: form.needed("due", due, "Choose when to ask again."),
            note: form.text("note", &self.note, NOTE_MAX),
            finding_id: self.finding_id,
            cve_id: self.cve_id,
        };
        form.done(cleaned)
    }
}

/// Asking again, or getting an answer.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AskInput {
    /// What was said.
    pub note: String,
    /// The next day to ask. Empty means that nothing is left to wait for.
    pub due: String,
}

impl AskInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self, today: Date) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let due = form.day("due", &self.due);
        if due.parse().is_ok_and(|due: Date| due <= today) {
            form.problem("due", "Choose a day after today.");
        }
        let cleaned = Self {
            note: form.text("note", &self.note, NOTE_MAX),
            due,
        };
        form.done(cleaned)
    }
}

/// One time that someone was asked, or answered.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Ask {
    /// What was said.
    pub note: String,
    /// When, in UTC.
    pub at: String,
    /// The day to ask again that was chosen then. Nothing when it was done.
    pub due: Option<String>,
}

/// One follow-up with its history.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct FollowUp {
    /// Identifies the follow-up.
    #[ts(type = "number")]
    pub id: i64,
    /// What you wait for.
    pub what: String,
    /// Who has to do it.
    pub person: String,
    /// The day to ask again.
    pub due: String,
    /// Anything worth remembering.
    pub note: String,
    /// The finding it is about.
    pub finding: Option<Mention>,
    /// The vulnerability it is about.
    pub cve: Option<Mention>,
    /// Every time that someone was asked again, oldest first.
    pub history: Vec<Ask>,
    /// When it was done, in UTC. Nothing while it is still open.
    pub done_at: Option<String>,
    /// Why it needs you now, if it does.
    pub attention: Option<Attention>,
    /// When it was written down, in UTC.
    pub created_at: String,
}

impl FollowUp {
    /// Works out whether it needs you now.
    pub fn attention(due: &str, is_done: bool, today: Date) -> Option<Attention> {
        let due = due.parse().ok().filter(|_| !is_done)?;
        Attention::due(due, today)
    }
}

#[cfg(test)]
mod tests {
    use jiff::civil::date;

    use super::*;
    use crate::field::problems;

    #[test]
    fn a_follow_up_says_what_who_and_when() {
        let input = FollowUpInput {
            what: " ".to_owned(),
            person: String::new(),
            due: String::new(),
            note: String::new(),
            finding_id: None,
            cve_id: None,
        };
        assert_eq!(problems(input.check()), ["what", "person", "due"]);
    }

    #[test]
    fn asking_again_needs_a_later_day_or_none() {
        let today = date(2026, 12, 29);
        let ask = |due: &str| AskInput {
            note: String::new(),
            due: due.to_owned(),
        };
        assert_eq!(problems(ask("2026-12-29").check(today)), ["due"]);
        assert!(ask("2026-12-30").check(today).is_ok());
        assert!(ask("").check(today).is_ok(), "nothing is left to wait for");
    }

    #[test]
    fn what_is_done_needs_nobody() {
        let today = date(2026, 12, 29);
        assert_eq!(FollowUp::attention("2026-12-01", true, today), None);
        let late = FollowUp::attention("2026-12-28", false, today).unwrap();
        assert!(late.urgent);
        assert_eq!(late.text, "1 day overdue");
    }
}
