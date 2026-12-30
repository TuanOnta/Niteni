//! The query library: searches that found something once, kept for the next time.
//!
//! Niteni keeps the text and never runs it.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{Checked, FieldError, attack, field::Form, prose::Prose};

const NAME_MAX: usize = 160;
const LANGUAGE_MAX: usize = 40;
const TEXT_MAX: usize = 50_000;
const NOTE_MAX: usize = 10_000;
const TECHNIQUES_MAX: usize = 20;

/// A query as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct QueryInput {
    /// A short name.
    pub name: String,
    /// The language it is written in, for example "Sigma" or "KQL".
    pub language: String,
    /// The query itself.
    pub text: String,
    /// What it finds, what it needs, and what to do with the answer.
    pub note: String,
    /// The ATT&CK techniques it helps to find.
    pub techniques: Vec<String>,
}

impl QueryInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let name = form.line("name", &self.name, NAME_MAX);
        let language = form.line("language", &self.language, LANGUAGE_MAX);
        // Spaces at the start of a line can matter in a query, so only the end is cut.
        let text = form.code("text", &self.text, TEXT_MAX);
        let cleaned = Self {
            name: form.needed("name", name, "Give the query a name."),
            language: form.needed("language", language, "Say which language it is."),
            text: form.needed("text", text, "Paste the query."),
            note: form.text("note", &self.note, NOTE_MAX),
            techniques: techniques(&mut form, &self.techniques),
        };
        form.done(cleaned)
    }
}

/// Cleans a list of techniques. The ones that are there twice count once.
fn techniques(form: &mut Form, ids: &[String]) -> Vec<String> {
    let mut techniques: Vec<String> = Vec::new();
    for id in ids.iter().map(|id| id.trim()) {
        if !attack::is_known(id) {
            form.problem("techniques", format!("There is no technique {id}."));
        } else if !techniques.iter().any(|known| known == id) {
            techniques.push(id.to_owned());
        }
    }
    if techniques.len() > TECHNIQUES_MAX {
        form.problem(
            "techniques",
            format!("Choose at most {TECHNIQUES_MAX} techniques."),
        );
    }
    techniques
}

/// One query in the library.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Query {
    /// Identifies the query.
    #[ts(type = "number")]
    pub id: i64,
    /// A short name.
    pub name: String,
    /// The language it is written in.
    pub language: String,
    /// The query itself.
    pub text: String,
    /// What it finds, what it needs, and what to do with the answer.
    pub note: Prose,
    /// The ATT&CK techniques it helps to find.
    pub techniques: Vec<String>,
    /// When it was last copied, in UTC.
    pub used_at: Option<String>,
    /// When it was added, in UTC.
    pub created_at: String,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::problems;

    fn input() -> QueryInput {
        QueryInput {
            name: "Many wrong passwords".to_owned(),
            language: "Sigma".to_owned(),
            text: "  detection:\n    selection:\n\n".to_owned(),
            note: String::new(),
            techniques: vec!["T1110.003".to_owned(), "T1110.003 ".to_owned()],
        }
    }

    #[test]
    fn the_text_stays_as_it_was_pasted() {
        let checked = input().check().unwrap();
        assert_eq!(checked.text, "  detection:\n    selection:");
        assert_eq!(checked.techniques, ["T1110.003"]);
    }

    #[test]
    fn everything_that_is_missing_is_reported() {
        let empty = QueryInput {
            name: String::new(),
            language: String::new(),
            text: "\n ".to_owned(),
            note: String::new(),
            techniques: vec!["T0000".to_owned()],
        };
        assert_eq!(
            problems(empty.check()),
            ["name", "language", "text", "techniques"]
        );
    }
}
