//! Assessments: one question, tested from both sides.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError,
    coverage::Cell,
    field::Form,
    finding::FindingSummary,
    log::{OutcomeCounts, Test},
    stage::StageStatus,
};

const TITLE_MAX: usize = 120;
const GOAL_MAX: usize = 300;
const SCOPE_MAX: usize = 10_000;

/// An assessment as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AssessmentInput {
    /// A short name.
    pub title: String,
    /// The question it should answer. May be empty for now.
    pub goal: String,
    /// What may be tested, and what may not. May be empty for now.
    pub scope: String,
}

impl AssessmentInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let title = form.line("title", &self.title, TITLE_MAX);
        let cleaned = Self {
            title: form.needed("title", title, "Give the assessment a name."),
            goal: form.line("goal", &self.goal, GOAL_MAX),
            scope: form.text("scope", &self.scope, SCOPE_MAX),
        };
        form.done(cleaned)
    }
}

/// An assessment in a list.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AssessmentSummary {
    /// Identifies the assessment.
    #[ts(type = "number")]
    pub id: i64,
    /// A short name.
    pub title: String,
    /// The question it should answer.
    pub goal: String,
    /// How many of the eight stages are finished.
    pub finished: usize,
    /// The name of the stage it is in, or nothing when every stage is finished.
    pub stage: Option<&'static str>,
    /// How its tests turned out.
    pub outcomes: OutcomeCounts,
    /// How many of its findings need work.
    pub open_findings: u32,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

/// One assessment with everything in it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Assessment {
    /// Identifies the assessment.
    #[ts(type = "number")]
    pub id: i64,
    /// A short name.
    pub title: String,
    /// The question it should answer.
    pub goal: String,
    /// What may be tested, and what may not.
    pub scope: String,
    /// The ATT&CK version it uses. It never changes.
    pub attack_version: String,
    /// How many of the eight stages are finished.
    pub finished: usize,
    /// Every stage with its checklist.
    pub stages: Vec<StageStatus>,
    /// Why no test can be logged yet, if none can.
    pub tests_blocked: Option<String>,
    /// The test log, newest first.
    pub tests: Vec<Test>,
    /// What was found: what needs work comes first, then the most serious.
    pub findings: Vec<FindingSummary>,
    /// This assessment's own ATT&CK matrix. Cells without a test are left out.
    pub coverage: Vec<Cell>,
    /// When it was started, in UTC.
    pub created_at: String,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::problems;

    #[test]
    fn only_a_name_is_needed_to_start() {
        let mut input = AssessmentInput {
            title: "  Passwords in deployment files ".to_owned(),
            goal: String::new(),
            scope: String::new(),
        };
        assert_eq!(
            input.check().unwrap().title,
            "Passwords in deployment files"
        );
        input.title = "   ".to_owned();
        assert_eq!(problems(input.check()), ["title"]);
    }

    #[test]
    fn every_problem_is_reported_at_once() {
        let input = AssessmentInput {
            title: String::new(),
            goal: "x".repeat(GOAL_MAX + 1),
            scope: "x".repeat(SCOPE_MAX + 1),
        };
        assert_eq!(problems(input.check()), ["title", "goal", "scope"]);
    }
}
