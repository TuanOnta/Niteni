//! Notes: every record as a text file of its own, to go on with in another program.

use serde::Serialize;
use ts_rs::TS;

use crate::{
    assessment::Assessment, detection::Detection, finding::Finding, follow_up::FollowUp,
    query::Query, work_log::WorkDay,
};

/// Saved records, ready to become notes.
#[derive(Debug, Clone, Default)]
pub struct NotesData {
    /// Every assessment with its tests.
    pub assessments: Vec<Assessment>,
    /// Every finding with its history.
    pub findings: Vec<Finding>,
    /// The detection backlog.
    pub detections: Vec<Detection>,
    /// The query library.
    pub queries: Vec<Query>,
    /// What others owe you, done or not.
    pub follow_ups: Vec<FollowUp>,
    /// The whole work log, oldest day first.
    pub work: Vec<WorkDay>,
    /// Your own words about lessons.
    pub lessons: Vec<LessonNote>,
}

/// Your own words about one lesson.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LessonNote {
    /// Identifies the lesson.
    pub key: String,
    /// What the lesson is called.
    pub title: String,
    /// The ATT&CK techniques that it explains.
    pub attack: Vec<String>,
    /// What you wrote.
    pub note: String,
}

/// What someone should know before they save their notes.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct NotesAbout {
    /// How many files there will be.
    pub files: u32,
    /// What looks like a secret in them, in words.
    pub secrets: Vec<&'static str>,
}
