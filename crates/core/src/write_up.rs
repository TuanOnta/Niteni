//! Write-ups: ready texts for findings that come back again and again.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError,
    field::Form,
    finding::{Severity, technique},
    prose::Prose,
};

const TITLE_MAX: usize = 200;
const TEXT_MAX: usize = 20_000;

/// A write-up as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct WriteUpInput {
    /// What is wrong, in one line.
    pub title: String,
    /// How serious it usually is.
    pub severity: Severity,
    /// The ATT&CK technique that uses it. May be empty.
    pub technique: String,
    /// What is wrong, in full.
    pub problem: String,
    /// What can happen because of it.
    pub impact: String,
    /// How to fix it.
    pub fix: String,
    /// Where to read more, one source for each line.
    pub sources: String,
}

impl WriteUpInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let title = form.line("title", &self.title, TITLE_MAX);
        let problem = form.text("problem", &self.problem, TEXT_MAX);
        let cleaned = Self {
            title: form.needed("title", title, "Say in one line what is wrong."),
            severity: self.severity,
            technique: technique(&mut form, &self.technique),
            problem: form.needed("problem", problem, "Say what is wrong."),
            impact: form.text("impact", &self.impact, TEXT_MAX),
            fix: form.text("fix", &self.fix, TEXT_MAX),
            sources: form.text("sources", &self.sources, TEXT_MAX),
        };
        form.done(cleaned)
    }
}

/// A write-up that can be used for a finding.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct WriteUp {
    /// Identifies it. The ones that ship with Niteni have a name, and your own a
    /// number.
    pub key: String,
    /// True for your own, which can be changed.
    pub own: bool,
    /// What is wrong, in one line.
    pub title: String,
    /// How serious it usually is.
    pub severity: Severity,
    /// The ATT&CK technique that uses it. May be empty.
    pub technique: String,
    /// What is wrong, in full.
    pub problem: Prose,
    /// What can happen because of it.
    pub impact: Prose,
    /// How to fix it.
    pub fix: Prose,
    /// Where to read more, one source for each line.
    pub sources: Prose,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::problems;

    #[test]
    fn a_write_up_says_what_is_wrong() {
        let empty = WriteUpInput {
            title: String::new(),
            severity: Severity::Low,
            technique: String::new(),
            problem: String::new(),
            impact: String::new(),
            fix: String::new(),
            sources: String::new(),
        };
        assert_eq!(problems(empty.check()), ["title", "problem"]);
    }
}
