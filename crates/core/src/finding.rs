//! Findings: what is wrong, and what has to happen before it may be closed.
//!
//! The status of a finding is never saved. It follows from the history, and only two
//! steps in it can close a finding: a passed retest, or an accepted risk with a date
//! for the next review.

use jiff::civil::Date;
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Attention, Blocked, Checked, FieldError, Mention, asset, attack,
    evidence::Evidence,
    field::{Form, named},
    prose::Prose,
};

const TITLE_MAX: usize = 200;
const TEXT_MAX: usize = 20_000;

/// How serious a finding is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Severity {
    /// Someone can take over something important, now.
    Critical,
    /// Serious harm is likely.
    High,
    /// Harm is possible, but something else has to go wrong too.
    Medium,
    /// Little harm on its own.
    Low,
    /// Worth knowing. Nothing has to be fixed.
    Info,
}

named!(Severity {
    Critical = "critical",
    High = "high",
    Medium = "medium",
    Low = "low",
    Info = "info",
});

impl Severity {
    /// The word that people read.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Critical => "Critical",
            Self::High => "High",
            Self::Medium => "Medium",
            Self::Low => "Low",
            Self::Info => "Info",
        }
    }
}

/// A finding as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct FindingInput {
    /// What is wrong, in one line.
    pub title: String,
    /// How serious it is.
    pub severity: Severity,
    /// The names of the assets that have it. New names add new assets.
    pub assets: Vec<String>,
    /// The ATT&CK technique that uses it. May be empty.
    pub technique: String,
    /// Who fixes it. Empty means nobody yet.
    pub owner: String,
    /// The day it should be fixed, for example `2026-12-29`. May be empty.
    pub due: String,
    /// What is wrong, in full.
    pub problem: String,
    /// What can happen because of it.
    pub impact: String,
    /// How it was found, and where the proof is. Never a secret itself.
    pub proof: String,
    /// How to fix it.
    pub fix: String,
    /// Where to read more, one source for each line.
    pub sources: String,
    /// The assessment that found it, if one did.
    #[ts(type = "number | null")]
    pub assessment_id: Option<i64>,
    /// The test that showed it, if one did.
    #[ts(type = "number | null")]
    pub test_id: Option<i64>,
}

impl FindingInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let title = form.line("title", &self.title, TITLE_MAX);
        let cleaned = Self {
            title: form.needed("title", title, "Say in one line what is wrong."),
            severity: self.severity,
            assets: asset::names(&mut form, &self.assets),
            technique: technique(&mut form, &self.technique),
            owner: form.line("owner", &self.owner, asset::OWNER_MAX),
            due: form.day("due", &self.due),
            problem: form.text("problem", &self.problem, TEXT_MAX),
            impact: form.text("impact", &self.impact, TEXT_MAX),
            proof: form.text("proof", &self.proof, TEXT_MAX),
            fix: form.text("fix", &self.fix, TEXT_MAX),
            sources: form.text("sources", &self.sources, TEXT_MAX),
            assessment_id: self.assessment_id,
            test_id: self.test_id,
        };
        form.done(cleaned)
    }
}

impl Checked<FindingInput> {
    /// The names of its assets, ready to be added if they aren't known yet.
    pub fn asset_names(&self) -> impl Iterator<Item = Checked<String>> {
        self.assets.iter().cloned().map(Checked::new)
    }
}

/// Checks a technique that may be left out.
pub(crate) fn technique(form: &mut Form, id: &str) -> String {
    let id = id.trim();
    if !id.is_empty() && !attack::is_known(id) {
        form.problem("technique", "Choose a technique, or leave this empty.");
        return String::new();
    }
    id.to_owned()
}

/// Something that happened to a finding after it was written down.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum StepKind {
    /// Its owner says that it is fixed. Nobody has tested that yet.
    FixReported,
    /// It was tested again in the same way, and it is gone.
    RetestPassed,
    /// It was tested again, and it is still there.
    RetestFailed,
    /// Someone decided to live with it until a certain day.
    RiskAccepted,
    /// It came back, or it was closed by mistake.
    Reopened,
}

named!(StepKind {
    FixReported = "fix_reported",
    RetestPassed = "retest_passed",
    RetestFailed = "retest_failed",
    RiskAccepted = "risk_accepted",
    Reopened = "reopened",
});

impl StepKind {
    /// What a history says about it.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::FixReported => "Fix reported",
            Self::RetestPassed => "Retest passed",
            Self::RetestFailed => "Retest failed",
            Self::RiskAccepted => "Risk accepted",
            Self::Reopened => "Opened again",
        }
    }
}

/// The next step as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct StepInput {
    /// What happened.
    pub kind: StepKind,
    /// What was tested and seen, or why.
    pub note: String,
    /// Who accepted the risk. Only for an accepted risk.
    pub person: String,
    /// The day to look at it again. Only for an accepted risk.
    pub review_on: String,
}

impl StepInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self, today: Date) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let mut note = form.text("note", &self.note, TEXT_MAX);
        let missing = match self.kind {
            StepKind::FixReported => None,
            StepKind::RetestPassed | StepKind::RetestFailed => {
                Some("Say what you tested, and what you saw.")
            }
            StepKind::RiskAccepted => Some("Say why this risk is accepted."),
            StepKind::Reopened => Some("Say why it is open again."),
        };
        if let Some(missing) = missing {
            note = form.needed("note", note, missing);
        }

        let (person, review_on) = match self.kind {
            StepKind::RiskAccepted => {
                let person = form.line("person", &self.person, asset::OWNER_MAX);
                let person = form.needed("person", person, "Say who accepted it.");
                let day = form.day("review_on", &self.review_on);
                let day = form.needed("review_on", day, "Choose when to look at it again.");
                if day.parse().is_ok_and(|day: Date| day <= today) {
                    form.problem("review_on", "Choose a day after today.");
                }
                (person, day)
            }
            _ => (String::new(), String::new()),
        };
        form.done(Self {
            kind: self.kind,
            note,
            person,
            review_on,
        })
    }
}

/// One saved step in the history of a finding.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Step {
    /// Identifies the step.
    #[ts(type = "number")]
    pub id: i64,
    /// What happened.
    pub kind: StepKind,
    /// What was tested and seen, or why.
    pub note: String,
    /// Who accepted the risk.
    pub person: Option<String>,
    /// The day to look at it again.
    pub review_on: Option<String>,
    /// When it was written down, in UTC.
    pub at: String,
}

/// Where a finding is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum FindingStatus {
    /// It has to be fixed.
    Open,
    /// The fix is there, and has to be tested.
    Retest,
    /// Someone decided to live with it for now.
    Accepted,
    /// A retest showed that it is gone.
    Closed,
}

named!(FindingStatus {
    Open = "open",
    Retest = "retest",
    Accepted = "accepted",
    Closed = "closed",
});

/// The step that decides where a finding is: always the newest one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LastStep {
    /// What happened.
    pub kind: StepKind,
    /// The day to look at it again, for an accepted risk.
    pub review_on: Option<Date>,
}

impl FindingStatus {
    /// The words that people read.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Open => "Open",
            Self::Retest => "Ready for a retest",
            Self::Accepted => "Risk accepted",
            Self::Closed => "Closed",
        }
    }

    /// Works out where a finding is. An accepted risk is open again from the day on
    /// which it has to be reviewed.
    pub fn after(last: Option<LastStep>, today: Date) -> Self {
        match last {
            None => Self::Open,
            Some(LastStep { kind, review_on }) => match kind {
                StepKind::RetestFailed | StepKind::Reopened => Self::Open,
                StepKind::FixReported => Self::Retest,
                StepKind::RetestPassed => Self::Closed,
                StepKind::RiskAccepted if review_on.is_some_and(|day| day > today) => {
                    Self::Accepted
                }
                StepKind::RiskAccepted => Self::Open,
            },
        }
    }

    /// True while someone still has to do something about it.
    pub fn needs_work(self) -> bool {
        matches!(self, Self::Open | Self::Retest)
    }

    /// Decides whether a step may come next.
    pub fn may_take(self, step: StepKind) -> Result<(), Blocked> {
        let reason = match (self, step) {
            (Self::Closed | Self::Accepted, StepKind::Reopened) => return Ok(()),
            (Self::Closed, _) => "This finding is closed. Reopen it first.",
            (Self::Open | Self::Retest, StepKind::Reopened) => "This finding is already open.",
            (Self::Retest, StepKind::FixReported) => "The fix is reported already. Test it next.",
            _ => return Ok(()),
        };
        Err(Blocked(reason.to_owned()))
    }

    /// Every step that may come next.
    pub fn next_steps(self) -> Vec<StepKind> {
        StepKind::ALL
            .iter()
            .copied()
            .filter(|step| self.may_take(*step).is_ok())
            .collect()
    }
}

impl Attention {
    /// Finds the most pressing reason why a finding needs someone, if there is one.
    pub fn of(
        status: FindingStatus,
        last: Option<LastStep>,
        owner: Option<&str>,
        due: Option<Date>,
        today: Date,
    ) -> Option<Self> {
        if !status.needs_work() {
            return None;
        }
        if last.is_some_and(|last| last.kind == StepKind::RiskAccepted) {
            return Some(Self::now("The accepted risk has to be reviewed"));
        }
        let near = due.and_then(|due| Self::due(due, today));
        match (status, owner) {
            _ if due.is_some_and(|due| due < today) => near,
            (FindingStatus::Retest, _) => Some(Self::now("Ready for a retest")),
            _ if near.is_some() => near,
            (_, None) => Some(Self::soon("Nobody owns it")),
            _ if due.is_none() => Some(Self::soon("No date yet")),
            _ => None,
        }
    }
}

/// A finding in a list.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct FindingSummary {
    /// Identifies the finding.
    #[ts(type = "number")]
    pub id: i64,
    /// What is wrong, in one line.
    pub title: String,
    /// How serious it is.
    pub severity: Severity,
    /// Where it is now.
    pub status: FindingStatus,
    /// Why it needs someone now, if it does.
    pub attention: Option<Attention>,
    /// Who fixes it, if anyone.
    pub owner: Option<String>,
    /// The day it should be fixed.
    pub due: Option<String>,
    /// The first of its assets, by name.
    pub asset: Option<String>,
    /// How many assets have it.
    pub assets: u32,
}

/// One finding with everything in it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Finding {
    /// Identifies the finding.
    #[ts(type = "number")]
    pub id: i64,
    /// What is wrong, in one line.
    pub title: String,
    /// How serious it is.
    pub severity: Severity,
    /// Where it is now.
    pub status: FindingStatus,
    /// Why it needs someone now, if it does.
    pub attention: Option<Attention>,
    /// The assets that have it, by name.
    pub assets: Vec<Mention>,
    /// The ATT&CK technique that uses it, if one was chosen.
    pub technique: Option<String>,
    /// Who fixes it, if anyone.
    pub owner: Option<String>,
    /// The day it should be fixed.
    pub due: Option<String>,
    /// What is wrong, in full.
    pub problem: Prose,
    /// What can happen because of it.
    pub impact: Prose,
    /// How it was found, and where the proof is.
    pub proof: Prose,
    /// How to fix it.
    pub fix: Prose,
    /// Where to read more, one source for each line.
    pub sources: Prose,
    /// The assessment that found it, if one did.
    pub assessment: Option<Mention>,
    /// The test that showed it, if one did.
    #[ts(type = "number | null")]
    pub test_id: Option<i64>,
    /// Everything that happened to it, oldest first.
    pub history: Vec<Step>,
    /// What may happen next.
    pub next_steps: Vec<StepKind>,
    /// Files that prove it.
    pub evidence: Vec<Evidence>,
    /// When it was written down, in UTC.
    pub created_at: String,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

#[cfg(test)]
mod tests {
    use jiff::civil::date;

    use super::*;
    use crate::field::{assert_names_match, problems};

    const TODAY: Date = date(2026, 12, 29);

    fn input() -> FindingInput {
        FindingInput {
            title: "Old TLS versions are still on".to_owned(),
            severity: Severity::Medium,
            assets: vec!["web01.example.test".to_owned()],
            technique: "T1557".to_owned(),
            owner: "Platform team".to_owned(),
            due: "2027-01-15".to_owned(),
            problem: String::new(),
            impact: String::new(),
            proof: String::new(),
            fix: String::new(),
            sources: String::new(),
            assessment_id: None,
            test_id: None,
        }
    }

    fn step(kind: StepKind) -> StepInput {
        StepInput {
            kind,
            note: "Connected again with TLS 1.0. The server refused.".to_owned(),
            person: "Head of operations".to_owned(),
            review_on: "2027-03-31".to_owned(),
        }
    }

    fn last(kind: StepKind, review_on: Option<Date>) -> Option<LastStep> {
        Some(LastStep { kind, review_on })
    }

    fn after(kind: StepKind) -> FindingStatus {
        FindingStatus::after(last(kind, Some(date(2027, 3, 31))), TODAY)
    }

    #[test]
    fn a_finding_needs_a_title_and_real_values() {
        assert!(input().check().is_ok());
        let wrong = FindingInput {
            title: " ".to_owned(),
            technique: "T0000".to_owned(),
            due: "soon".to_owned(),
            ..input()
        };
        assert_eq!(problems(wrong.check()), ["title", "technique", "due"]);
    }

    #[test]
    fn an_asset_that_is_named_twice_counts_once() {
        let twice = FindingInput {
            assets: ["web01", " WEB01 ", "", "web02"].map(str::to_owned).into(),
            ..input()
        };
        assert_eq!(twice.check().unwrap().assets, ["web01", "web02"]);
    }

    #[test]
    fn only_a_passed_retest_or_an_accepted_risk_closes_a_finding() {
        assert_eq!(FindingStatus::after(None, TODAY), FindingStatus::Open);
        for (kind, status) in [
            (StepKind::FixReported, FindingStatus::Retest),
            (StepKind::RetestPassed, FindingStatus::Closed),
            (StepKind::RetestFailed, FindingStatus::Open),
            (StepKind::RiskAccepted, FindingStatus::Accepted),
            (StepKind::Reopened, FindingStatus::Open),
        ] {
            assert_eq!(after(kind), status, "{kind:?}");
        }
    }

    #[test]
    fn an_accepted_risk_is_open_again_on_the_day_of_its_review() {
        let accepted = |day| last(StepKind::RiskAccepted, Some(day));
        assert_eq!(
            FindingStatus::after(accepted(date(2026, 12, 30)), TODAY),
            FindingStatus::Accepted
        );
        assert_eq!(
            FindingStatus::after(accepted(TODAY), TODAY),
            FindingStatus::Open
        );
        assert_eq!(
            FindingStatus::after(last(StepKind::RiskAccepted, None), TODAY),
            FindingStatus::Open,
            "a risk without a review date is never accepted"
        );
    }

    #[test]
    fn a_closed_finding_can_only_be_reopened() {
        assert_eq!(FindingStatus::Closed.next_steps(), [StepKind::Reopened]);
        assert!(FindingStatus::Open.may_take(StepKind::Reopened).is_err());
        assert!(
            FindingStatus::Retest
                .may_take(StepKind::FixReported)
                .is_err()
        );
    }

    #[test]
    fn a_retest_says_what_was_tested() {
        assert!(step(StepKind::RetestPassed).check(TODAY).is_ok());
        for kind in [
            StepKind::RetestPassed,
            StepKind::RetestFailed,
            StepKind::Reopened,
        ] {
            let silent = StepInput {
                note: " ".to_owned(),
                ..step(kind)
            };
            assert_eq!(problems(silent.check(TODAY)), ["note"]);
        }
    }

    #[test]
    fn an_accepted_risk_needs_a_person_a_reason_and_a_day_in_the_future() {
        assert!(step(StepKind::RiskAccepted).check(TODAY).is_ok());
        let empty = StepInput {
            note: String::new(),
            person: String::new(),
            review_on: String::new(),
            ..step(StepKind::RiskAccepted)
        };
        assert_eq!(
            problems(empty.check(TODAY)),
            ["note", "person", "review_on"]
        );
        let today = StepInput {
            review_on: TODAY.to_string(),
            ..step(StepKind::RiskAccepted)
        };
        assert_eq!(problems(today.check(TODAY)), ["review_on"]);
    }

    #[test]
    fn a_person_and_a_review_only_belong_to_an_accepted_risk() {
        let retest = step(StepKind::RetestPassed).check(TODAY).unwrap();
        assert_eq!((&*retest.person, &*retest.review_on), ("", ""));
    }

    #[test]
    fn the_most_pressing_reason_comes_first() {
        let reason = |status, step, owner, due| {
            Attention::of(status, step, owner, due, TODAY).map(|reason| reason.text)
        };
        let open = FindingStatus::Open;
        let day = |day| Some(date(2026, 12, day));

        assert_eq!(
            reason(open, None, None, day(28)).as_deref(),
            Some("1 day overdue")
        );
        assert_eq!(
            reason(
                FindingStatus::Retest,
                last(StepKind::FixReported, None),
                None,
                day(31)
            )
            .as_deref(),
            Some("Ready for a retest")
        );
        assert_eq!(
            reason(open, None, Some("Rina"), day(29)).as_deref(),
            Some("Due today")
        );
        assert_eq!(
            reason(open, None, Some("Rina"), day(31)).as_deref(),
            Some("Due in 2 days")
        );
        assert_eq!(
            reason(open, None, None, Some(date(2027, 6, 1))).as_deref(),
            Some("Nobody owns it")
        );
        assert_eq!(
            reason(open, None, Some("Rina"), None).as_deref(),
            Some("No date yet")
        );
        assert_eq!(
            reason(open, None, Some("Rina"), Some(date(2027, 6, 1))),
            None
        );
        assert_eq!(
            reason(FindingStatus::Closed, None, None, day(1)),
            None,
            "a closed finding needs nobody"
        );
        assert_eq!(
            reason(open, last(StepKind::RiskAccepted, day(1)), None, None).as_deref(),
            Some("The accepted risk has to be reviewed")
        );
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(Severity::ALL, Severity::as_str);
        assert_names_match(StepKind::ALL, StepKind::as_str);
    }
}
