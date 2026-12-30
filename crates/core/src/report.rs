//! Reports: what goes into them, and the templates that shape them.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError,
    assessment::Assessment,
    asset::Asset,
    field::{Form, named},
    finding::Finding,
    prose::Block,
};

const NAME_MAX: usize = 120;
const BODY_MAX: usize = 100_000;

/// What a template is made for.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum ReportAbout {
    /// One assessment with its tests and findings.
    Assessment,
    /// All findings, wherever they come from.
    Findings,
}

named!(ReportAbout {
    Assessment = "assessment",
    Findings = "findings",
});

/// Saved records, ready to be put into a report. Nothing else ever gets into one.
#[derive(Debug, Clone, Default)]
pub struct ReportData {
    /// The assessment, if the report is about one.
    pub assessment: Option<Assessment>,
    /// The findings: what needs work comes first, then the most serious.
    pub findings: Vec<Finding>,
    /// Every asset that is mentioned, by name.
    pub assets: Vec<Asset>,
    /// When the newest of these records changed, in UTC.
    pub changed_at: Option<String>,
}

/// A template as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct TemplateInput {
    /// What people call it.
    pub name: String,
    /// What it is made for.
    pub about: ReportAbout,
    /// Markdown with values in it, such as `{{ assessment.title }}`.
    pub body: String,
}

impl TemplateInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let name = form.line("name", &self.name, NAME_MAX);
        let body = form.text("body", &self.body, BODY_MAX);
        let cleaned = Self {
            name: form.needed("name", name, "Give the template a name."),
            about: self.about,
            body: form.needed(
                "body",
                body,
                "Write something, or start from another template.",
            ),
        };
        form.done(cleaned)
    }
}

/// A template that can be used.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Template {
    /// Identifies it. The ones that ship with Niteni have a name, and your own a
    /// number.
    pub key: String,
    /// True for your own, which can be changed.
    pub own: bool,
    /// What people call it.
    pub name: String,
    /// What it is made for.
    pub about: ReportAbout,
    /// For whom it is good. Empty for your own.
    pub text: String,
    /// Markdown with values in it.
    pub body: String,
}

/// A finished report.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Report {
    /// Its first heading.
    pub title: String,
    /// What it says.
    pub blocks: Vec<Block>,
    /// What looks like a secret in it, in words.
    pub secrets: Vec<&'static str>,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::{assert_names_match, problems};

    #[test]
    fn a_template_needs_a_name_and_a_text() {
        let empty = TemplateInput {
            name: String::new(),
            about: ReportAbout::Assessment,
            body: " ".to_owned(),
        };
        assert_eq!(problems(empty.check()), ["name", "body"]);
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(ReportAbout::ALL, ReportAbout::as_str);
    }
}
