//! What the tests have in common: an empty database, and records to put into it.

use niteni_core::{
    Checked, Date,
    assessment::{Assessment, AssessmentInput},
    asset::{AssetInput, AssetKind, Exposure},
    finding::{FindingInput, Severity},
    log::{Outcome, TestInput},
};
use niteni_store::{Passphrase, Store, StoreError, Vault};
use tempfile::TempDir;

/// The day on which every test takes place.
pub const TODAY: &str = "2026-12-29";

/// An empty database in a folder of its own.
pub fn open() -> (TempDir, Store) {
    let (dir, mut store) = open_really_today();
    store.pretend_today(day(TODAY));
    (dir, store)
}

/// The same, for what the database writes down with the real time.
pub fn open_really_today() -> (TempDir, Store) {
    let dir = tempfile::tempdir().unwrap();
    let passphrase = Passphrase::new("four random words here".to_owned());
    let store = Vault::in_dir(dir.path()).create(&passphrase).unwrap();
    (dir, store)
}

pub fn day(text: &str) -> Date {
    text.parse().unwrap()
}

pub fn asset(name: &str, owner: &str) -> Checked<AssetInput> {
    AssetInput {
        name: name.to_owned(),
        kind: AssetKind::Host,
        owner: owner.to_owned(),
        exposure: Exposure::Unknown,
        note: String::new(),
    }
    .check()
    .unwrap()
}

pub fn assessment(title: &str) -> Checked<AssessmentInput> {
    AssessmentInput {
        title: title.to_owned(),
        goal: "Can a normal account read deployment secrets?".to_owned(),
        scope: "Only build01.example.test, and only with the test account.".to_owned(),
    }
    .check()
    .unwrap()
}

/// Ticks every check of the first `count` stages.
pub fn finish_stages(store: &Store, id: i64, count: usize) -> Assessment {
    let mut assessment = store.assessment(id).unwrap();
    for stage in 0..count {
        for check in assessment.stages[stage].checks.clone() {
            assessment = store.set_check(id, check.key, true).unwrap();
        }
    }
    assessment
}

/// An assessment whose scope is approved, so tests can be logged.
pub fn approved(store: &Store, title: &str) -> i64 {
    let id = store.add_assessment(&assessment(title)).unwrap().id;
    assert_eq!(finish_stages(store, id, 2).tests_blocked, None);
    id
}

pub fn test(asset: &str, hour: u8, outcome: Outcome) -> TestInput {
    TestInput {
        technique: "T1552.001".to_owned(),
        tactic: "TA0006".to_owned(),
        asset: asset.to_owned(),
        activity: "Searched deployment files for a planted test password.".to_owned(),
        outcome,
        seen: String::new(),
        at: format!("2026-12-29T{hour:02}:00:00Z"),
    }
}

pub fn finding(title: &str, assets: &[&str]) -> FindingInput {
    FindingInput {
        title: title.to_owned(),
        severity: Severity::High,
        assets: assets.iter().map(|name| (*name).to_owned()).collect(),
        technique: "T1552.001".to_owned(),
        owner: "Platform team".to_owned(),
        due: "2027-01-15".to_owned(),
        problem: "The deployment files contain a password that everyone can read.".to_owned(),
        impact: String::new(),
        proof: String::new(),
        fix: String::new(),
        sources: String::new(),
        assessment_id: None,
        test_id: None,
    }
}

/// The reason why a rule refused something.
pub fn refusal<T>(result: Result<T, StoreError>) -> String {
    match result {
        Err(StoreError::Blocked(blocked)) => blocked.0,
        Err(other) => panic!("another error: {other}"),
        Ok(_) => panic!("this should be refused"),
    }
}
