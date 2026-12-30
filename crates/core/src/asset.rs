//! Assets: the hosts, domains and applications that tests are done on.

use std::collections::HashSet;

use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Blocked, Checked, FieldError,
    field::{Form, named},
    text::count,
};

/// The longest name DNS allows.
pub(crate) const NAME_MAX: usize = 253;
pub(crate) const OWNER_MAX: usize = 120;
const NOTE_MAX: usize = 5_000;
/// One record never has more assets.
const ASSETS_MAX: usize = 2_000;

/// What an asset is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum AssetKind {
    /// A server, workstation or device.
    Host,
    /// A domain or subdomain.
    Domain,
    /// A website, API or mobile app.
    Application,
    /// Anything else, or not known yet.
    Other,
}

named!(AssetKind {
    Host = "host",
    Domain = "domain",
    Application = "application",
    Other = "other",
});

impl AssetKind {
    /// The word that people read.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Host => "Host",
            Self::Domain => "Domain",
            Self::Application => "Application",
            Self::Other => "Other",
        }
    }
}

/// Who can reach an asset.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Exposure {
    /// Reachable from the internet.
    Internet,
    /// Reachable only from inside.
    Internal,
    /// Nobody has checked yet. This is never treated as safe.
    Unknown,
}

named!(Exposure {
    Internet = "internet",
    Internal = "internal",
    Unknown = "unknown",
});

impl Exposure {
    /// The words that people read.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Internet => "Internet",
            Self::Internal => "Inside only",
            Self::Unknown => "Unknown",
        }
    }
}

/// An asset as someone typed it.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AssetInput {
    /// Hostname, domain or application name.
    pub name: String,
    /// What it is.
    pub kind: AssetKind,
    /// The person or team who can fix it. Empty means nobody yet.
    pub owner: String,
    /// Who can reach it.
    pub exposure: Exposure,
    /// Anything worth remembering.
    pub note: String,
}

impl AssetInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let name = form.line("name", &self.name, NAME_MAX);
        let cleaned = Self {
            name: form.needed("name", name, "Give the asset a name."),
            kind: self.kind,
            owner: form.line("owner", &self.owner, OWNER_MAX),
            exposure: self.exposure,
            note: form.text("note", &self.note, NOTE_MAX),
        };
        form.done(cleaned)
    }
}

/// The name of an asset that is mentioned somewhere else, such as in a test.
///
/// An asset that isn't known yet is added with it. Nothing else is guessed about
/// that asset, so it shows up as one without an owner.
pub(crate) fn name(form: &mut Form, field: &'static str, name: &str, missing: &str) -> String {
    let name = form.line(field, name, NAME_MAX);
    form.needed(field, name, missing)
}

/// Cleans a list of names. The ones that are there twice count once.
pub(crate) fn names(form: &mut Form, names: &[String]) -> Vec<String> {
    let mut known = HashSet::new();
    let names: Vec<_> = names
        .iter()
        .map(|name| form.line("assets", name, NAME_MAX))
        .filter(|name| !name.is_empty() && known.insert(name.to_lowercase()))
        .collect();
    if names.len() > ASSETS_MAX {
        form.problem("assets", format!("Use at most {ASSETS_MAX} assets."));
    }
    names
}

/// Assets that someone links to a record.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AssetNames {
    /// Their names. Unknown ones become new assets.
    pub assets: Vec<String>,
}

impl AssetNames {
    /// Cleans the names, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Vec<Checked<String>>, Vec<FieldError>> {
        let mut form = Form::default();
        let names = names(&mut form, &self.assets);
        if names.is_empty() {
            form.problem("assets", "Name at least one asset.");
        }
        let names = form.done(names)?;
        Ok(names.iter().cloned().map(Checked::new).collect())
    }
}

/// Turns a checked name into an asset about which nothing else is known.
pub fn only_named(name: &Checked<String>) -> Checked<AssetInput> {
    Checked::new(AssetInput {
        name: name.to_string(),
        kind: AssetKind::Other,
        owner: String::new(),
        exposure: Exposure::Unknown,
        note: String::new(),
    })
}

/// Turns a host from a scan into an asset, unless its name can't be used.
pub fn found_by_scan(name: &str) -> Option<Checked<AssetInput>> {
    let input = AssetInput {
        name: name.to_owned(),
        kind: AssetKind::Host,
        owner: String::new(),
        exposure: Exposure::Unknown,
        note: String::new(),
    };
    input.check().ok()
}

/// An asset saved in the database.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Asset {
    /// Identifies the asset.
    #[ts(type = "number")]
    pub id: i64,
    /// Hostname, domain or application name.
    pub name: String,
    /// What it is.
    pub kind: AssetKind,
    /// The person or team who can fix it, if anyone.
    pub owner: Option<String>,
    /// Who can reach it.
    pub exposure: Exposure,
    /// Anything worth remembering.
    pub note: String,
    /// How many tests were done on it, in every assessment.
    pub tests: u32,
    /// How many findings it has, open or not.
    pub findings: u32,
    /// When it was added, in UTC.
    pub created_at: String,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

/// How many assets there are, and how many need attention.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AssetSummary {
    /// All assets.
    pub total: u32,
    /// Assets that nobody owns, so nobody can fix what is found on them.
    pub needs_owner: u32,
}

/// Decides whether an asset may be deleted. The records about it must stay complete,
/// so an asset with tests or findings has to stay.
pub fn may_delete(tests: u32, findings: u32) -> Result<(), Blocked> {
    let what = match (tests, findings) {
        (0, 0) => return Ok(()),
        (tests, 0) => count(tests, "test"),
        (0, findings) => count(findings, "finding"),
        (tests, findings) => format!(
            "{} and {}",
            count(tests, "test"),
            count(findings, "finding")
        ),
    };
    Err(Blocked(format!(
        "This asset has {what}, so it has to stay."
    )))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::{assert_names_match, problems};

    fn input(name: &str, owner: &str) -> AssetInput {
        AssetInput {
            name: name.to_owned(),
            kind: AssetKind::Host,
            owner: owner.to_owned(),
            exposure: Exposure::Unknown,
            note: String::new(),
        }
    }

    #[test]
    fn an_asset_needs_a_name() {
        assert_eq!(problems(input("   ", "Platform team").check()), ["name"]);
    }

    #[test]
    fn a_blank_owner_is_no_owner() {
        let asset = input("web01.example.test", "  ").check().unwrap();
        assert_eq!(asset.owner, "");
        let asset = input("web01.example.test", " Platform team ")
            .check()
            .unwrap();
        assert_eq!(asset.owner, "Platform team");
    }

    #[test]
    fn every_problem_is_reported_at_once() {
        let mut asset = input("", &"x".repeat(OWNER_MAX + 1));
        asset.note = "x".repeat(NOTE_MAX + 1);
        assert_eq!(problems(asset.check()), ["name", "owner", "note"]);
    }

    #[test]
    fn nothing_is_guessed_about_an_asset_that_was_only_named() {
        let asset = only_named(&Checked::new("web01".to_owned()));
        assert_eq!(asset.owner, "");
        assert_eq!(asset.exposure, Exposure::Unknown);
    }

    #[test]
    fn an_asset_with_records_has_to_stay() {
        assert_eq!(may_delete(0, 0), Ok(()));
        let reason = |tests, findings| may_delete(tests, findings).unwrap_err().0;
        assert_eq!(reason(1, 0), "This asset has 1 test, so it has to stay.");
        assert_eq!(
            reason(2, 1),
            "This asset has 2 tests and 1 finding, so it has to stay."
        );
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(AssetKind::ALL, AssetKind::as_str);
        assert_names_match(Exposure::ALL, Exposure::as_str);
    }
}
