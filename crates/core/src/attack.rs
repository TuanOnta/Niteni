//! The MITRE ATT&CK Enterprise matrix that ships with Niteni.
//!
//! Tactics and techniques change between releases, so every assessment records the
//! version it used. Add a new file for a new version; never edit an old one.
//! `scripts/update-attack.mjs` creates the files from MITRE's own data.

use std::sync::LazyLock;

use serde::{Deserialize, Serialize};
use ts_rs::TS;

/// The version that new assessments use.
pub const CURRENT: &str = "20.2";

/// Every version that Niteni includes. Old assessments still use the old ones.
pub const VERSIONS: &[&str] = &["20.2"];

const V20_2: &str = include_str!("../data/attack/enterprise-20.2.json");

/// A goal an attacker has, shown as one column of the matrix.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Tactic {
    /// For example `TA0006`.
    pub id: String,
    /// For example `Credential Access`.
    pub name: String,
}

/// A way to reach that goal, shown as a cell of the matrix.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Technique {
    /// For example `T1552`, or `T1552.001` for a sub-technique.
    pub id: String,
    /// The name without its parent, for example `Credentials In Files`.
    pub name: String,
    /// The tactics it belongs to. Some techniques belong to several.
    pub tactics: Vec<String>,
}

/// One version of the matrix.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Matrix {
    /// The ATT&CK version, for example `20.2`.
    pub version: String,
    /// The columns, in MITRE's order.
    pub tactics: Vec<Tactic>,
    /// Every technique and sub-technique, sorted by ID.
    pub techniques: Vec<Technique>,
}

impl Matrix {
    /// Finds a technique or sub-technique by its ID.
    pub fn technique(&self, id: &str) -> Option<&Technique> {
        self.techniques
            .binary_search_by(|technique| technique.id.as_str().cmp(id))
            .ok()
            .map(|index| &self.techniques[index])
    }
}

static MATRIX_20_2: LazyLock<Option<Matrix>> = LazyLock::new(|| serde_json::from_str(V20_2).ok());

/// Returns one version of the matrix, or nothing if Niteni doesn't include it.
pub fn matrix(version: &str) -> Option<&'static Matrix> {
    match version {
        "20.2" => MATRIX_20_2.as_ref(),
        _ => None,
    }
}

/// True when a technique exists in any version that Niteni includes.
pub fn is_known(technique: &str) -> bool {
    VERSIONS
        .iter()
        .filter_map(|version| matrix(version))
        .any(|matrix| matrix.technique(technique).is_some())
}

/// True when both are the same technique, or when one is a sub-technique of the other.
pub(crate) fn same_family(one: &str, other: &str) -> bool {
    let is_below = |id: &str, parent: &str| {
        id.strip_prefix(parent)
            .is_some_and(|rest| rest.starts_with('.'))
    };
    one == other || is_below(one, other) || is_below(other, one)
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    fn current() -> &'static Matrix {
        matrix(CURRENT).expect("the current version must load")
    }

    #[test]
    fn the_current_version_is_complete() {
        let matrix = current();
        let (subs, techniques): (Vec<_>, Vec<_>) =
            matrix.techniques.iter().partition(|t| t.id.contains('.'));
        assert_eq!(matrix.version, CURRENT);
        assert_eq!(matrix.tactics.len(), 15);
        assert_eq!(techniques.len(), 227);
        assert_eq!(subs.len(), 479);
    }

    #[test]
    fn techniques_are_sorted_and_point_to_real_tactics() {
        let matrix = current();
        let tactics: HashSet<_> = matrix.tactics.iter().map(|t| t.id.as_str()).collect();
        assert!(matrix.techniques.is_sorted_by(|a, b| a.id < b.id));
        for technique in &matrix.techniques {
            assert!(!technique.tactics.is_empty(), "{}", technique.id);
            for tactic in &technique.tactics {
                assert!(tactics.contains(tactic.as_str()), "{}", technique.id);
            }
        }
    }

    #[test]
    fn every_sub_technique_has_a_parent() {
        let matrix = current();
        for technique in &matrix.techniques {
            if let Some((parent, _)) = technique.id.split_once('.') {
                assert!(matrix.technique(parent).is_some(), "{}", technique.id);
            }
        }
    }

    #[test]
    fn a_technique_can_belong_to_several_tactics() {
        let valid_accounts = current().technique("T1078").unwrap();
        assert_eq!(valid_accounts.name, "Valid Accounts");
        assert!(valid_accounts.tactics.len() > 1);
    }

    #[test]
    fn unknown_versions_and_techniques_are_not_guessed() {
        assert!(matrix("1.0").is_none());
        assert!(current().technique("T0000").is_none());
    }
}
