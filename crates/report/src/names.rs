//! The names that a template can use, for people who write one.

use niteni_core::report::ReportAbout;
use serde::Serialize;
use ts_rs::TS;

/// A name and what stands behind it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Name {
    /// The name, as it is written in a template.
    pub name: &'static str,
    /// What it shows.
    pub text: &'static str,
    /// Set when it only exists in one kind of report.
    pub only: Option<ReportAbout>,
}

const fn name(name: &'static str, text: &'static str) -> Name {
    Name {
        name,
        text,
        only: None,
    }
}

const fn only_assessment(name: &'static str, text: &'static str) -> Name {
    Name {
        name,
        text,
        only: Some(ReportAbout::Assessment),
    }
}

/// Every name. A test proves that all of them work.
pub const NAMES: &[Name] = &[
    name("as_of", "When the newest record in this report changed"),
    only_assessment("assessment.title", "The name of the assessment"),
    only_assessment("assessment.goal", "The question it answers"),
    only_assessment("assessment.scope", "What was allowed, and what wasn't"),
    only_assessment("assessment.started", "When it was started"),
    only_assessment("assessment.first_test", "When the first test was done"),
    only_assessment("assessment.last_test", "When the last test was done"),
    only_assessment(
        "assessment.finished_stages",
        "How many of the eight stages are finished",
    ),
    only_assessment(
        "assessment.stages",
        "A list: name, finished, checks (text, done)",
    ),
    only_assessment("assessment.attack_version", "The version of MITRE ATT&CK"),
    only_assessment(
        "tests",
        "A list: number, at, technique, technique_name, goal, asset, activity, outcome, seen, \
         findings, files",
    ),
    name(
        "findings",
        "A list: number, title, severity, status, needs_work, urgent, attention, owner, due, \
         assets, technique, technique_name, assessment, problem, impact, proof, fix, sources, \
         found, history (what, at, note, person, review_on), files (name, picture, sha256, added)",
    ),
    name("assets", "A list: name, kind, owner, exposure"),
    name("counts.findings", "How many findings there are"),
    name("counts.needs_work", "How many findings need work"),
    name(
        "counts.critical",
        "How many of those are critical. The same goes for high, medium, low and info",
    ),
    name(
        "counts.closed",
        "How many findings are closed. The same goes for open, retest and accepted",
    ),
    name("counts.tests", "How many tests there are"),
    name(
        "counts.missed",
        "How many tests nobody noticed. The same goes for prevented, detected, logged and \
         unchecked",
    ),
    name("counts.assets", "How many assets are mentioned"),
    name(
        "charts.severity",
        "A chart of the findings that need work, by severity",
    ),
    name("charts.status", "A chart of all findings, by status"),
    name("charts.outcome", "A chart of the tests, by what blue saw"),
];
