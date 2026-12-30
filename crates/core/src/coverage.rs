//! Works out how the ATT&CK matrix is coloured.

use std::collections::BTreeMap;

use serde::Serialize;
use ts_rs::TS;

use crate::log::{Outcome, Test};

/// One cell of the matrix that has at least one test.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Cell {
    /// The technique or sub-technique.
    pub technique: String,
    /// The tactic, because one technique can stand in several columns.
    pub tactic: String,
    /// The worst result that still counts.
    pub outcome: Outcome,
    /// How many tests it has, also those that a newer test replaced.
    pub tests: u32,
}

/// Colours the cells that have tests. Pass the tests of one assessment, or of all.
///
/// - On one asset only the newest test counts, so a retest replaces the result
///   before it.
/// - Tested on several assets, a cell shows the worst result.
/// - Only the tactic that was chosen for the test is coloured.
/// - A technique also shows the tests of its sub-techniques.
pub fn coverage(tests: &[Test]) -> Vec<Cell> {
    let mut newest: BTreeMap<_, &Test> = BTreeMap::new();
    let mut counts: BTreeMap<_, u32> = BTreeMap::new();
    for test in tests {
        newest
            .entry((&test.technique, &test.tactic, test.asset_id))
            .and_modify(|known| {
                if (&test.at, test.id) > (&known.at, known.id) {
                    *known = test;
                }
            })
            .or_insert(test);
        for technique in with_parent(&test.technique) {
            *counts.entry((technique, &test.tactic)).or_default() += 1;
        }
    }

    let mut cells: BTreeMap<_, Cell> = BTreeMap::new();
    for test in newest.into_values() {
        for technique in with_parent(&test.technique) {
            let key = (technique, &test.tactic);
            cells
                .entry(key)
                .and_modify(|cell| cell.outcome = cell.outcome.max(test.outcome))
                .or_insert_with(|| Cell {
                    technique: technique.to_owned(),
                    tactic: test.tactic.clone(),
                    outcome: test.outcome,
                    tests: counts.get(&key).copied().unwrap_or_default(),
                });
        }
    }
    cells.into_values().collect()
}

/// `T1552.001` counts for itself and for `T1552`.
fn with_parent(technique: &str) -> impl Iterator<Item = &str> {
    let parent = technique.split_once('.').map(|(parent, _)| parent);
    [Some(technique), parent].into_iter().flatten()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test(id: i64, technique: &str, asset_id: i64, hour: u8, outcome: Outcome) -> Test {
        Test {
            id,
            assessment_id: 1,
            technique: technique.to_owned(),
            tactic: "TA0006".to_owned(),
            asset_id,
            asset: format!("web{asset_id:02}"),
            activity: "Tried it.".to_owned(),
            outcome,
            unnoticed: outcome.went_unnoticed(),
            seen: String::new(),
            at: format!("2026-12-29T{hour:02}:00:00Z"),
            findings: Vec::new(),
            evidence: Vec::new(),
        }
    }

    fn colour(tests: &[Test], technique: &str) -> Option<(Outcome, u32)> {
        coverage(tests)
            .into_iter()
            .find(|cell| cell.technique == technique)
            .map(|cell| (cell.outcome, cell.tests))
    }

    #[test]
    fn a_new_assessment_starts_with_an_empty_matrix() {
        assert_eq!(coverage(&[]), []);
    }

    #[test]
    fn a_retest_on_the_same_asset_replaces_the_result() {
        let tests = [
            test(1, "T1110", 1, 9, Outcome::Missed),
            test(2, "T1110", 1, 11, Outcome::Detected),
        ];
        assert_eq!(colour(&tests, "T1110"), Some((Outcome::Detected, 2)));

        // The order in which they were typed doesn't matter.
        let tests = [tests[1].clone(), tests[0].clone()];
        assert_eq!(colour(&tests, "T1110"), Some((Outcome::Detected, 2)));
    }

    #[test]
    fn at_the_same_time_the_later_entry_counts() {
        let tests = [
            test(1, "T1110", 1, 9, Outcome::Missed),
            test(2, "T1110", 1, 9, Outcome::Prevented),
        ];
        assert_eq!(colour(&tests, "T1110"), Some((Outcome::Prevented, 2)));
    }

    #[test]
    fn several_assets_show_the_worst_result() {
        let tests = [
            test(1, "T1110", 1, 9, Outcome::Prevented),
            test(2, "T1110", 2, 10, Outcome::Missed),
            test(3, "T1110", 3, 11, Outcome::Detected),
        ];
        assert_eq!(colour(&tests, "T1110"), Some((Outcome::Missed, 3)));
    }

    #[test]
    fn not_checked_is_never_shown_as_safe() {
        let tests = [
            test(1, "T1110", 1, 9, Outcome::Prevented),
            test(2, "T1110", 2, 10, Outcome::Unchecked),
        ];
        assert_eq!(colour(&tests, "T1110"), Some((Outcome::Unchecked, 2)));
    }

    #[test]
    fn a_technique_shows_its_sub_techniques() {
        let tests = [
            test(1, "T1552.001", 1, 9, Outcome::Missed),
            test(2, "T1552.004", 1, 10, Outcome::Detected),
        ];
        assert_eq!(colour(&tests, "T1552"), Some((Outcome::Missed, 2)));
        assert_eq!(colour(&tests, "T1552.004"), Some((Outcome::Detected, 1)));
        assert_eq!(colour(&tests, "T1552.002"), None);
    }

    #[test]
    fn only_the_chosen_tactic_is_coloured() {
        let mut other = test(2, "T1078", 1, 10, Outcome::Missed);
        other.tactic = "TA0001".to_owned();
        let tests = [test(1, "T1078", 1, 9, Outcome::Prevented), other];
        let cells = coverage(&tests);
        assert_eq!(cells.len(), 2);
        assert_eq!(cells[0].tactic, "TA0001");
        assert_eq!(cells[0].outcome, Outcome::Missed);
        assert_eq!(cells[1].outcome, Outcome::Prevented);
    }
}
