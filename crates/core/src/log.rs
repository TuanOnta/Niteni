//! The test log: what red did, and what blue saw of it.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError, Mention, asset,
    attack::Matrix,
    evidence::Evidence,
    field::{Form, named},
};

const TEXT_MAX: usize = 5_000;

/// What blue saw of a test, from the best to the worst.
///
/// "Not checked" is worse than "logged", because it may turn out to be missed.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Outcome {
    /// It was stopped.
    Prevented,
    /// Someone was alerted.
    Detected,
    /// It can be found in the logs, but nobody was alerted.
    Logged,
    /// Blue hasn't looked yet. This is never treated as safe.
    Unchecked,
    /// Nothing shows that it happened.
    Missed,
}

named!(Outcome {
    Prevented = "prevented",
    Detected = "detected",
    Logged = "logged",
    Unchecked = "unchecked",
    Missed = "missed",
});

impl Outcome {
    /// The words that people read.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Prevented => "Prevented",
            Self::Detected => "Detected",
            Self::Logged => "Logged only",
            Self::Unchecked => "Not checked",
            Self::Missed => "Missed",
        }
    }

    /// True when it happened and nobody was alerted. "Not checked" isn't one of these,
    /// because nobody knows yet.
    pub fn went_unnoticed(self) -> bool {
        matches!(self, Self::Logged | Self::Missed)
    }
}

/// How many tests had each outcome.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct OutcomeCounts {
    /// It was stopped.
    pub prevented: u32,
    /// Someone was alerted.
    pub detected: u32,
    /// Only the logs show it.
    pub logged: u32,
    /// Blue hasn't looked yet.
    pub unchecked: u32,
    /// Nothing shows that it happened.
    pub missed: u32,
}

impl OutcomeCounts {
    /// Adds tests with the same outcome.
    pub fn add(&mut self, outcome: Outcome, tests: u32) {
        *match outcome {
            Outcome::Prevented => &mut self.prevented,
            Outcome::Detected => &mut self.detected,
            Outcome::Logged => &mut self.logged,
            Outcome::Unchecked => &mut self.unchecked,
            Outcome::Missed => &mut self.missed,
        } += tests;
    }

    /// All tests together.
    pub fn total(&self) -> u32 {
        self.prevented + self.detected + self.logged + self.unchecked + self.missed
    }
}

/// A test as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct TestInput {
    /// The ATT&CK technique or sub-technique, for example `T1552.001`.
    pub technique: String,
    /// The tactic it was used for, for example `TA0006`.
    pub tactic: String,
    /// The name of the asset it was done on. A new name adds a new asset.
    pub asset: String,
    /// What red did.
    pub activity: String,
    /// What blue saw, in one word.
    pub outcome: Outcome,
    /// What blue saw, in full. May be empty.
    pub seen: String,
    /// When it happened, with its time zone, for example `2026-12-29T08:15:00Z`.
    pub at: String,
}

impl TestInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    ///
    /// `matrix` is the ATT&CK version of the assessment this test belongs to.
    pub fn check(&self, matrix: &Matrix) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        match matrix.technique(&self.technique) {
            // One problem at a time: the goals to choose from depend on the technique.
            None => form.problem("technique", "Choose a technique."),
            Some(technique) if !technique.tactics.contains(&self.tactic) => {
                form.problem("tactic", "Choose what the attacker wants to reach with it.")
            }
            Some(_) => {}
        }
        let asset = asset::name(
            &mut form,
            "asset",
            &self.asset,
            "Say where this was tested.",
        );
        let activity = form.text("activity", &self.activity, TEXT_MAX);
        let cleaned = Self {
            technique: self.technique.clone(),
            tactic: self.tactic.clone(),
            asset,
            activity: form.needed("activity", activity, "Say what red did."),
            outcome: self.outcome,
            seen: form.text("seen", &self.seen, TEXT_MAX),
            at: form.moment("at", &self.at),
        };
        form.done(cleaned)
    }
}

impl Checked<TestInput> {
    /// The name of the asset, ready to be added if it isn't known yet.
    pub fn asset_name(&self) -> Checked<String> {
        Checked::new(self.asset.clone())
    }
}

/// A test saved in the log.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Test {
    /// Identifies the test.
    #[ts(type = "number")]
    pub id: i64,
    /// The assessment it belongs to.
    #[ts(type = "number")]
    pub assessment_id: i64,
    /// The ATT&CK technique or sub-technique.
    pub technique: String,
    /// The tactic it was used for.
    pub tactic: String,
    /// The asset it was done on.
    #[ts(type = "number")]
    pub asset_id: i64,
    /// The name of that asset.
    pub asset: String,
    /// What red did.
    pub activity: String,
    /// What blue saw, in one word.
    pub outcome: Outcome,
    /// True when nobody was alerted. Then the lessons about its technique are suggested.
    pub unnoticed: bool,
    /// What blue saw, in full.
    pub seen: String,
    /// When it happened, in UTC.
    pub at: String,
    /// The findings that were made from it.
    pub findings: Vec<Mention>,
    /// Files that prove it.
    pub evidence: Vec<Evidence>,
}

impl Test {
    /// True for a missed test that nobody has explained yet: it has no finding, and no
    /// note about what blue saw.
    pub fn is_unexplained(&self) -> bool {
        self.outcome == Outcome::Missed && self.seen.is_empty() && self.findings.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{
        attack::{CURRENT, matrix},
        field::assert_names_match,
    };

    fn input() -> TestInput {
        TestInput {
            technique: "T1552.001".to_owned(),
            tactic: "TA0006".to_owned(),
            asset: " build01.example.test ".to_owned(),
            activity: "Searched deployment files for a planted test password.".to_owned(),
            outcome: Outcome::Unchecked,
            seen: String::new(),
            at: "2026-12-29T15:15:00+07:00".to_owned(),
        }
    }

    fn problems(input: &TestInput) -> Vec<&'static str> {
        crate::field::problems(input.check(matrix(CURRENT).unwrap()))
    }

    #[test]
    fn a_complete_test_is_cleaned_and_accepted() {
        let test = input().check(matrix(CURRENT).unwrap()).unwrap();
        assert_eq!(*test.asset_name(), "build01.example.test");
        assert_eq!(test.at, "2026-12-29T08:15:00Z");
    }

    #[test]
    fn the_tactic_must_belong_to_the_technique() {
        let mut test = input();
        test.tactic = "TA0001".to_owned();
        assert_eq!(problems(&test), ["tactic"]);

        test.technique = "T0000".to_owned();
        assert_eq!(problems(&test), ["technique"], "one problem at a time");
    }

    #[test]
    fn every_problem_is_reported_at_once() {
        let mut test = input();
        test.asset = " ".to_owned();
        test.activity = String::new();
        test.at = String::new();
        assert_eq!(problems(&test), ["asset", "activity", "at"]);
    }

    #[test]
    fn only_a_missed_or_logged_test_went_unnoticed() {
        for (outcome, went_unnoticed) in [
            (Outcome::Prevented, false),
            (Outcome::Detected, false),
            (Outcome::Logged, true),
            (Outcome::Unchecked, false),
            (Outcome::Missed, true),
        ] {
            assert_eq!(outcome.went_unnoticed(), went_unnoticed, "{outcome:?}");
        }
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(Outcome::ALL, Outcome::as_str);
    }

    #[test]
    fn counts_add_up() {
        let mut counts = OutcomeCounts::default();
        for outcome in Outcome::ALL {
            counts.add(*outcome, 2);
        }
        assert_eq!(counts.missed, 2);
        assert_eq!(counts.total(), 10);
    }
}
