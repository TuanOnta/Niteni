//! The detection backlog: ideas for alerts, until a test shows that they work.
//!
//! A detection may only be called live when the newest test of its technique was
//! noticed. So "live" always means that someone tried it.

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Blocked, Checked, FieldError, Mention,
    attention::Attention,
    field::{Form, named},
    finding,
    log::Outcome,
    prose::Prose,
};

const NAME_MAX: usize = 200;
const TEXT_MAX: usize = 10_000;

/// How far a detection is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum DetectionStage {
    /// Nobody works on it yet.
    Idea,
    /// Someone writes the query or the rule.
    Building,
    /// It runs, and nobody knows yet whether it works.
    Testing,
    /// It runs, and a test showed that it works.
    Live,
}

named!(DetectionStage {
    Idea = "idea",
    Building = "building",
    Testing = "testing",
    Live = "live",
});

impl DetectionStage {
    /// The word that people read.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Idea => "Idea",
            Self::Building => "Building",
            Self::Testing => "Testing",
            Self::Live => "Live",
        }
    }
}

/// A detection as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct DetectionInput {
    /// What it should notice, in one line.
    pub name: String,
    /// The ATT&CK technique it is for.
    pub technique: String,
    /// What to look for, and how to tell it from ordinary work.
    pub look_for: String,
    /// The logs it needs.
    pub needs: String,
    /// The query in the library, if there is one.
    #[ts(type = "number | null")]
    pub query_id: Option<i64>,
    /// The missed test it comes from, if there is one.
    #[ts(type = "number | null")]
    pub test_id: Option<i64>,
}

impl DetectionInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let name = form.line("name", &self.name, NAME_MAX);
        let technique = finding::technique(&mut form, &self.technique);
        let cleaned = Self {
            name: form.needed("name", name, "Say what it should notice."),
            technique: form.needed("technique", technique, "Choose a technique."),
            look_for: form.text("look_for", &self.look_for, TEXT_MAX),
            needs: form.text("needs", &self.needs, TEXT_MAX),
            query_id: self.query_id,
            test_id: self.test_id,
        };
        form.done(cleaned)
    }
}

/// The newest test of the technique that a detection is for.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Tried {
    /// The assessment it was done in.
    pub assessment: Mention,
    /// How it turned out.
    pub outcome: Outcome,
    /// When it was done, in UTC.
    pub at: String,
}

impl Tried {
    fn was_noticed(&self) -> bool {
        matches!(self.outcome, Outcome::Prevented | Outcome::Detected)
    }
}

impl DetectionStage {
    /// Decides whether a detection may move to this stage.
    pub fn may_be_reached(self, technique: &str, newest: Option<&Tried>) -> Result<(), Blocked> {
        let reason = match (self, newest) {
            (Self::Live, None) => {
                format!("Log a test of {technique} first, to show that it works.")
            }
            (Self::Live, Some(test)) if !test.was_noticed() => format!(
                "The newest test of {technique} wasn't detected. Test it again, then make this live."
            ),
            _ => return Ok(()),
        };
        Err(Blocked(reason))
    }

    /// Finds the reason why a detection needs someone, if there is one.
    pub fn attention(self, newest: Option<&Tried>) -> Option<Attention> {
        match (self, newest) {
            (Self::Live, Some(test)) if test.outcome == Outcome::Missed => {
                Some(Attention::now("The newest test was missed"))
            }
            (Self::Testing, Some(test)) if test.was_noticed() => Some(Attention::soon(
                "The newest test was noticed, so it can go live",
            )),
            (Self::Testing, _) => Some(Attention::soon("Needs a test that shows it works")),
            _ => None,
        }
    }
}

/// One detection with everything in it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Detection {
    /// Identifies the detection.
    #[ts(type = "number")]
    pub id: i64,
    /// What it should notice, in one line.
    pub name: String,
    /// The ATT&CK technique it is for.
    pub technique: String,
    /// How far it is.
    pub stage: DetectionStage,
    /// Since when it is in that stage, in UTC.
    pub stage_since: String,
    /// What to look for, and how to tell it from ordinary work.
    pub look_for: Prose,
    /// The logs it needs.
    pub needs: Prose,
    /// The query in the library.
    pub query: Option<Mention>,
    /// The missed test it comes from.
    #[ts(type = "number | null")]
    pub test_id: Option<i64>,
    /// The newest test of its technique, if there was one.
    pub newest_test: Option<Tried>,
    /// Why it can't be live yet, if it can't.
    pub live_blocked: Option<String>,
    /// Why it needs someone now, if it does.
    pub attention: Option<Attention>,
    /// When it was added, in UTC.
    pub created_at: String,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::{assert_names_match, problems};

    fn tried(outcome: Outcome) -> Tried {
        Tried {
            assessment: Mention {
                id: 1,
                name: "Guessing passwords".to_owned(),
            },
            outcome,
            at: "2026-12-29T08:15:00Z".to_owned(),
        }
    }

    #[test]
    fn a_detection_needs_a_name_and_a_technique() {
        let input = DetectionInput {
            name: String::new(),
            technique: String::new(),
            look_for: String::new(),
            needs: String::new(),
            query_id: None,
            test_id: None,
        };
        assert_eq!(problems(input.check()), ["name", "technique"]);
    }

    #[test]
    fn only_a_noticed_test_makes_it_live() {
        let live =
            |test: Option<Tried>| DetectionStage::Live.may_be_reached("T1110", test.as_ref());
        assert_eq!(
            live(None).unwrap_err().0,
            "Log a test of T1110 first, to show that it works."
        );
        for (outcome, may_go_live) in [
            (Outcome::Missed, false),
            (Outcome::Logged, false),
            (Outcome::Unchecked, false),
            (Outcome::Prevented, true),
            (Outcome::Detected, true),
        ] {
            assert_eq!(
                live(Some(tried(outcome))).is_ok(),
                may_go_live,
                "{outcome:?}"
            );
        }
        assert!(
            DetectionStage::Testing
                .may_be_reached("T1110", None)
                .is_ok()
        );
    }

    #[test]
    fn a_live_detection_that_misses_a_test_is_urgent() {
        let live = DetectionStage::Live;
        assert!(
            live.attention(Some(&tried(Outcome::Missed)))
                .unwrap()
                .urgent
        );
        assert_eq!(live.attention(Some(&tried(Outcome::Detected))), None);
        let testing = DetectionStage::Testing;
        assert!(!testing.attention(None).unwrap().urgent);
        assert_eq!(DetectionStage::Idea.attention(None), None);
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(DetectionStage::ALL, DetectionStage::as_str);
    }
}
