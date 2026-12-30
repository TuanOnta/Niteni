//! Known vulnerabilities (CVEs), and which of your assets have them.
//!
//! Niteni never looks anything up by itself. The official records are pasted or
//! imported as files, so nobody outside learns which vulnerabilities you look at.

mod kev;
mod record;
mod urgency;

pub use kev::{Kev, KevEntry, KevStatus, read_kev};
pub use record::read_record;
pub use urgency::{Advice, Facts, Urgency};

use std::str::FromStr;

use cvss::Cvss;
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError, Mention,
    asset::Exposure,
    field::{Form, named},
    finding::Severity,
    prose::Prose,
};

const TITLE_MAX: usize = 300;
const TEXT_MAX: usize = 20_000;

/// What is known about attacks with a vulnerability.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Exploitation {
    /// Nobody has written anything down about it.
    Unknown,
    /// There is no sign of attacks, and no public example of one.
    NoSign,
    /// Someone has published how an attack works.
    Proof,
    /// Attackers use it.
    Active,
}

named!(Exploitation {
    Unknown = "unknown",
    NoSign = "no_sign",
    Proof = "proof",
    Active = "active",
});

/// A vulnerability as someone typed or imported it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct CveInput {
    /// Its official name, for example `CVE-2021-44228`.
    pub name: String,
    /// What it is about, in one line. May be empty.
    pub title: String,
    /// What it is about, in full.
    pub summary: String,
    /// The CVSS vector, for example `CVSS:3.1/AV:N/...`. May be empty.
    pub vector: String,
    /// What is known about attacks.
    pub exploitation: Exploitation,
    /// The day CISA added it to its list of exploited vulnerabilities. May be empty.
    pub kev_added: String,
    /// How likely an attack is within 30 days, in percent, as EPSS says. May be empty.
    pub epss: String,
    /// The products and versions that have it, one for each line.
    pub affected: String,
    /// Where to read more, one source for each line.
    pub sources: String,
    /// Anything worth remembering.
    pub note: String,
}

impl CveInput {
    /// A vulnerability about which only the name is known.
    pub(crate) fn only_named(name: &str) -> Self {
        Self {
            name: name.to_owned(),
            title: String::new(),
            summary: String::new(),
            vector: String::new(),
            exploitation: Exploitation::Unknown,
            kev_added: String::new(),
            epss: String::new(),
            affected: String::new(),
            sources: String::new(),
            note: String::new(),
        }
    }

    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let name = self.name.trim().to_uppercase();
        if !is_cve_name(&name) {
            form.problem("name", "Write it like CVE-2021-44228.");
        }
        let vector = self.vector.trim().to_owned();
        if !vector.is_empty() && score(&vector).is_none() {
            form.problem(
                "vector",
                "This isn't a complete CVSS vector. It starts with CVSS:3.1/ or CVSS:4.0/.",
            );
        }
        let epss = self
            .epss
            .trim()
            .trim_end_matches('%')
            .trim()
            .replace(',', ".");
        if !epss.is_empty() && !epss.parse().is_ok_and(|p: f64| (0.0..=100.0).contains(&p)) {
            form.problem("epss", "Write a number from 0 to 100.");
        }
        let kev_added = form.day("kev_added", &self.kev_added);
        let cleaned = Self {
            name,
            title: form.line("title", &self.title, TITLE_MAX),
            summary: form.text("summary", &self.summary, TEXT_MAX),
            vector,
            exploitation: match (&*kev_added, self.exploitation) {
                ("", exploitation) => exploitation,
                // The list only has vulnerabilities that attackers use.
                _ => Exploitation::Active,
            },
            kev_added,
            epss,
            affected: form.text("affected", &self.affected, TEXT_MAX),
            sources: form.text("sources", &self.sources, TEXT_MAX),
            note: form.text("note", &self.note, TEXT_MAX),
        };
        form.done(cleaned)
    }
}

/// `CVE`, a year and at least four digits.
pub(crate) fn is_cve_name(name: &str) -> bool {
    let digits = |text: &str| text.chars().all(|c| c.is_ascii_digit());
    let mut parts = name.split('-');
    matches!(
        (parts.next(), parts.next(), parts.next(), parts.next()),
        (Some("CVE"), Some(year), Some(number), None)
            if year.len() == 4 && digits(year)
                && (4..=19).contains(&number.len()) && digits(number)
    )
}

/// Works out the CVSS score of a vector, from 0 to 10. Nothing when a part is missing.
pub fn score(vector: &str) -> Option<f64> {
    let needed = match vector.split_once('/')?.0 {
        "CVSS:4.0" => "AV AC AT PR UI VC VI VA SC SI SA",
        "CVSS:3.1" | "CVSS:3.0" => "AV AC PR UI S C I A",
        _ => return None,
    };
    let names: Vec<_> = vector
        .split('/')
        .filter_map(|part| Some(part.split_once(':')?.0))
        .collect();
    needed
        .split(' ')
        .all(|name| names.contains(&name))
        .then(|| Cvss::from_str(vector).ok())?
        .map(|cvss| cvss.score())
}

/// The word that CVSS uses for a score.
pub fn severity(score: f64) -> Severity {
    match score {
        9.0.. => Severity::Critical,
        7.0.. => Severity::High,
        4.0.. => Severity::Medium,
        0.1.. => Severity::Low,
        _ => Severity::Info,
    }
}

/// Whether an asset has a vulnerability.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum AssetState {
    /// Nobody has checked yet. This is never treated as safe.
    Unchecked,
    /// It has the vulnerability.
    Affected,
    /// It had the vulnerability, and it is fixed.
    Fixed,
    /// It never had it.
    Unaffected,
}

named!(AssetState {
    Unchecked = "unchecked",
    Affected = "affected",
    Fixed = "fixed",
    Unaffected = "unaffected",
});

/// What someone found out about one or more assets.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct CveAssetInput {
    /// The assets. Each of them is linked to the vulnerability already.
    #[ts(type = "number[]")]
    pub assets: Vec<i64>,
    /// Whether they have the vulnerability.
    pub state: AssetState,
    /// How that is known, for example the version that was seen.
    pub note: String,
}

impl CveAssetInput {
    /// Cleans every field, or reports everything that needs fixing at once.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let note = form.text("note", &self.note, TEXT_MAX);
        let cleaned = Self {
            assets: self.assets.clone(),
            state: self.state,
            note: match self.state {
                // Saying that something is safe needs a reason. The other two don't.
                AssetState::Unaffected | AssetState::Fixed => form.needed(
                    "note",
                    note,
                    "Say how you know, for example which version it has.",
                ),
                _ => note,
            },
        };
        form.done(cleaned)
    }
}

/// An asset in the workbench of a vulnerability.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct CveAsset {
    /// The asset.
    pub asset: Mention,
    /// Who can fix it, if anyone.
    pub owner: Option<String>,
    /// Who can reach it.
    pub exposure: Exposure,
    /// Whether it has the vulnerability.
    pub state: AssetState,
    /// How that is known.
    pub note: String,
    /// When someone last said something about it, in UTC.
    pub updated_at: String,
}

/// A vulnerability that was linked to an asset, seen from that asset.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AssetCve {
    /// The vulnerability, by its official name.
    pub cve: Mention,
    /// What it is about, in one line.
    pub title: String,
    /// Whether the asset has it.
    pub state: AssetState,
    /// How that is known.
    pub note: String,
}

/// An asset that may have a vulnerability, because a scan saw the product on it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Candidate {
    /// The asset.
    pub asset: Mention,
    /// What the newest scan saw, for example `nginx 1.18.0 on 443/tcp`.
    pub seen: String,
}

/// A vulnerability in a list.
#[derive(Debug, Clone, PartialEq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct CveSummary {
    /// Identifies the record.
    #[ts(type = "number")]
    pub id: i64,
    /// Its official name.
    pub name: String,
    /// What it is about, in one line.
    pub title: String,
    /// Its CVSS score, if a vector is known.
    pub score: Option<f64>,
    /// The word for that score.
    pub severity: Option<Severity>,
    /// How quickly someone should act, and why.
    pub advice: Advice,
    /// How many assets have it.
    pub affected: u32,
    /// How many assets nobody has checked yet.
    pub unchecked: u32,
}

/// One vulnerability with everything in it.
#[derive(Debug, Clone, PartialEq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Cve {
    /// Identifies the record.
    #[ts(type = "number")]
    pub id: i64,
    /// Its official name.
    pub name: String,
    /// What it is about, in one line.
    pub title: String,
    /// What it is about, in full.
    pub summary: Prose,
    /// The CVSS vector.
    pub vector: String,
    /// Its CVSS score, if a vector is known.
    pub score: Option<f64>,
    /// The word for that score.
    pub severity: Option<Severity>,
    /// What is known about attacks.
    pub exploitation: Exploitation,
    /// The day CISA added it to its list of exploited vulnerabilities.
    pub kev_added: Option<String>,
    /// How likely an attack is within 30 days, in percent.
    pub epss: Option<f64>,
    /// The products and versions that have it, one for each line.
    pub affected: String,
    /// Where to read more.
    pub sources: Prose,
    /// Anything worth remembering.
    pub note: Prose,
    /// How quickly someone should act, and why.
    pub advice: Advice,
    /// The assets that were linked to it: affected ones first.
    pub assets: Vec<CveAsset>,
    /// Findings that mention it.
    pub findings: Vec<Mention>,
    /// When it was added, in UTC.
    pub created_at: String,
    /// When it last changed, in UTC.
    pub updated_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::field::{assert_names_match, problems};

    #[test]
    fn a_name_is_written_the_official_way() {
        let mut input = CveInput::only_named(" cve-2021-44228 ");
        assert_eq!(input.check().unwrap().name, "CVE-2021-44228");
        for wrong in [
            "",
            "2021-44228",
            "CVE-21-44228",
            "CVE-2021-1",
            "CVE-2021-44228-1",
        ] {
            input.name = wrong.to_owned();
            assert_eq!(problems(input.check()), ["name"], "{wrong}");
        }
    }

    #[test]
    fn scores_match_the_official_ones() {
        // Examples that FIRST publishes, and the score of CVE-2021-44228.
        for (vector, expected) in [
            ("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", 10.0),
            ("CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:L/I:L/A:N", 6.4),
            (
                "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H",
                10.0,
            ),
        ] {
            assert_eq!(score(vector), Some(expected), "{vector}");
        }
        assert_eq!(score("AV:N"), None);
        assert_eq!(severity(6.4), Severity::Medium);
        assert_eq!(severity(7.0), Severity::High);
        assert_eq!(severity(0.0), Severity::Info);
    }

    #[test]
    fn wrong_values_are_explained() {
        let input = CveInput {
            vector: "CVSS:3.1/AV:N".to_owned(),
            epss: "150".to_owned(),
            kev_added: "soon".to_owned(),
            ..CveInput::only_named("CVE-2021-44228")
        };
        assert_eq!(problems(input.check()), ["vector", "epss", "kev_added"]);
        let input = CveInput {
            epss: " 94,3 % ".to_owned(),
            ..CveInput::only_named("CVE-2021-44228")
        };
        assert_eq!(input.check().unwrap().epss, "94.3");
    }

    #[test]
    fn what_is_on_the_list_of_cisa_is_used_by_attackers() {
        let input = CveInput {
            kev_added: "2021-12-10".to_owned(),
            ..CveInput::only_named("CVE-2021-44228")
        };
        assert_eq!(input.check().unwrap().exploitation, Exploitation::Active);
    }

    #[test]
    fn nothing_is_called_safe_without_a_reason() {
        let input = |state| CveAssetInput {
            assets: vec![1],
            state,
            note: String::new(),
        };
        assert_eq!(problems(input(AssetState::Unaffected).check()), ["note"]);
        assert_eq!(problems(input(AssetState::Fixed).check()), ["note"]);
        assert!(input(AssetState::Affected).check().is_ok());
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(Exploitation::ALL, Exploitation::as_str);
        assert_names_match(AssetState::ALL, AssetState::as_str);
    }
}
