//! Findings, their history, evidence and write-ups.

use std::time::{Duration, Instant};

use niteni_core::{
    evidence::file_name,
    finding::{Finding, FindingStatus, Severity, StepInput, StepKind},
    log::Outcome,
    write_up::WriteUpInput,
};
use niteni_store::{EvidenceOf, FindingFilter, Store, StoreError};

use crate::common::{approved, day, finding, finish_stages, open, refusal, test};

fn add(store: &Store, title: &str, assets: &[&str]) -> Finding {
    store
        .add_finding(&finding(title, assets).check().unwrap())
        .unwrap()
}

fn step(kind: StepKind) -> StepInput {
    StepInput {
        kind,
        note: "Looked for the password in every deployment file.".to_owned(),
        person: "Head of operations".to_owned(),
        review_on: "2027-03-31".to_owned(),
    }
}

fn titles(store: &Store, filter: &FindingFilter) -> Vec<String> {
    let found = store.findings(filter).unwrap();
    found.into_iter().map(|finding| finding.title).collect()
}

#[test]
fn a_finding_closes_only_after_a_passed_retest() {
    let (_dir, store) = open();
    let id = add(&store, "Password in deployment files", &["build01"]).id;

    let reported = store.take_step(id, &step(StepKind::FixReported)).unwrap();
    assert_eq!(reported.status, FindingStatus::Retest);
    let failed = store.take_step(id, &step(StepKind::RetestFailed)).unwrap();
    assert_eq!(failed.status, FindingStatus::Open);
    store.take_step(id, &step(StepKind::FixReported)).unwrap();
    let passed = store.take_step(id, &step(StepKind::RetestPassed)).unwrap();
    assert_eq!(passed.status, FindingStatus::Closed);
    assert_eq!(passed.history.len(), 4);

    assert_eq!(
        refusal(store.take_step(id, &step(StepKind::RiskAccepted))),
        "This finding is closed. Reopen it first."
    );
}

#[test]
fn an_accepted_risk_comes_back_on_its_review_day() {
    let (_dir, mut store) = open();
    let id = add(&store, "Password in deployment files", &["build01"]).id;
    let accepted = store.take_step(id, &step(StepKind::RiskAccepted)).unwrap();
    assert_eq!(accepted.status, FindingStatus::Accepted);

    store.pretend_today(day("2027-03-31"));
    let due = store.finding(id).unwrap();
    assert_eq!(due.status, FindingStatus::Open);
    assert!(due.attention.unwrap().urgent);
    assert_eq!(
        store.findings(&FindingFilter::default()).unwrap()[0].status,
        FindingStatus::Open,
        "the list agrees"
    );
}

#[test]
fn a_mistake_can_be_taken_back() {
    let (_dir, store) = open();
    let id = add(&store, "Password in deployment files", &["build01"]).id;
    store.take_step(id, &step(StepKind::RetestPassed)).unwrap();
    let undone = store.undo_step(id).unwrap();
    assert_eq!(undone.status, FindingStatus::Open);
    assert!(undone.history.is_empty());
    // Nothing is left to take back, and that is fine.
    assert_eq!(
        store.undo_step(id).unwrap().title,
        "Password in deployment files"
    );
}

#[test]
fn a_finding_can_stand_on_many_assets_and_protects_them() {
    let (_dir, store) = open();
    let saved = add(&store, "Old TLS versions", &["web02", "WEB01", "web01"]);
    let names: Vec<_> = saved.assets.iter().map(|asset| &*asset.name).collect();
    assert_eq!(names, ["WEB01", "web02"]);

    let asset = saved.assets[0].id;
    assert_eq!(store.asset(asset).unwrap().findings, 1);
    assert_eq!(
        refusal(store.delete_asset(asset)),
        "This asset has 1 finding, so it has to stay."
    );
    let on_asset = FindingFilter {
        asset: Some(asset),
        ..FindingFilter::default()
    };
    assert_eq!(store.findings(&on_asset).unwrap().len(), 1);

    let mut input = finding("Old TLS versions", &["web02"]);
    input.severity = Severity::Low;
    let changed = store
        .update_finding(saved.id, &input.check().unwrap())
        .unwrap();
    assert_eq!(changed.assets.len(), 1);
    store.delete_asset(asset).unwrap();
}

#[test]
fn what_needs_work_comes_first_and_then_the_most_serious() {
    let (_dir, store) = open();
    for (title, severity, due) in [
        ("low", Severity::Low, "2027-01-01"),
        ("high, later", Severity::High, "2027-06-01"),
        ("high, no date", Severity::High, ""),
        ("high, soon", Severity::High, "2027-01-02"),
        ("closed", Severity::Critical, ""),
    ] {
        let mut input = finding(title, &[]);
        input.severity = severity;
        input.due = due.to_owned();
        store.add_finding(&input.check().unwrap()).unwrap();
    }
    let closed = store.findings(&FindingFilter::default()).unwrap()[0].id;
    store
        .take_step(closed, &step(StepKind::RetestPassed))
        .unwrap();
    assert_eq!(
        titles(&store, &FindingFilter::default()),
        [
            "high, soon",
            "high, later",
            "high, no date",
            "low",
            "closed"
        ]
    );
}

#[test]
fn search_looks_in_titles_texts_owners_and_assets() {
    let (_dir, store) = open();
    add(&store, "Password in deployment files", &["build01"]);
    let mut other = finding("Old TLS versions", &["web01"]);
    other.owner = "Élodie Martin".to_owned();
    other.problem = "TLS 1.0 is still on.".to_owned();
    store.add_finding(&other.check().unwrap()).unwrap();

    let search = |text: &str| {
        titles(
            &store,
            &FindingFilter {
                search: text.to_owned(),
                ..FindingFilter::default()
            },
        )
    };
    for text in ["tls", "TLS 1.0", "ÉLODIE", "web01"] {
        assert_eq!(search(text), ["Old TLS versions"], "{text}");
    }
    assert_eq!(search("").len(), 2);
    assert!(search("%").is_empty());
}

#[test]
fn a_missed_test_is_explained_by_a_finding() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let logged = store
        .add_test(id, &test("build01", 9, Outcome::Missed))
        .unwrap();
    assert_eq!(finish_stages(&store, id, 4).finished, 4);
    assert_eq!(
        refusal(store.set_check(id, "report.missed", true)),
        "1 missed test has no finding and no note yet."
    );

    let mut input = finding("Password in deployment files", &["build01"]);
    input.assessment_id = Some(id);
    input.test_id = Some(logged.tests[0].id);
    input.owner = String::new();
    let found = store.add_finding(&input.check().unwrap()).unwrap();
    assert_eq!(
        found.assessment.as_ref().unwrap().name,
        "Deployment secrets"
    );
    let test = &store.assessment(id).unwrap().tests[0];
    assert_eq!(test.findings[0].id, found.id);
    assert_eq!(finish_stages(&store, id, 5).finished, 5);

    // The last stages wait for the finding: first an owner, then a passed retest.
    assert_eq!(
        refusal(store.set_check(id, "remediate.owner", true)),
        "1 finding has no owner or no date yet."
    );
    input.owner = "Platform team".to_owned();
    store
        .update_finding(found.id, &input.check().unwrap())
        .unwrap();
    assert_eq!(finish_stages(&store, id, 6).finished, 6);
    assert_eq!(
        refusal(store.set_check(id, "retest.same", true)),
        "1 finding is not closed yet."
    );
    store
        .take_step(found.id, &step(StepKind::RetestPassed))
        .unwrap();
    assert_eq!(finish_stages(&store, id, 8).finished, 8);
    assert_eq!(store.assessments().unwrap()[0].open_findings, 0);

    // When it comes back, the assessment isn't finished any more.
    store
        .take_step(found.id, &step(StepKind::Reopened))
        .unwrap();
    assert_eq!(store.assessment(id).unwrap().finished, 6);
    assert_eq!(store.assessments().unwrap()[0].finished, 6);
    assert_eq!(store.assessments().unwrap()[0].open_findings, 1);
}

#[test]
fn a_finding_stays_when_its_assessment_is_deleted() {
    let (_dir, store) = open();
    let assessment = approved(&store, "Deployment secrets");
    let logged = store
        .add_test(assessment, &test("build01", 9, Outcome::Missed))
        .unwrap();
    let mut input = finding("Password in deployment files", &["build01"]);
    input.assessment_id = Some(assessment);
    input.test_id = Some(logged.tests[0].id);
    let id = store.add_finding(&input.check().unwrap()).unwrap().id;

    store.delete_assessment(assessment).unwrap();
    let left = store.finding(id).unwrap();
    assert_eq!((left.assessment, left.test_id), (None, None));
}

#[test]
fn a_finding_cannot_belong_to_something_that_does_not_exist() {
    let (_dir, store) = open();
    let mut input = finding("Password in deployment files", &["build01"]);
    input.assessment_id = Some(404);
    assert!(matches!(
        store.add_finding(&input.check().unwrap()),
        Err(StoreError::NotFound)
    ));
    assert_eq!(
        store.asset_summary().unwrap().total,
        0,
        "nothing is half saved"
    );
}

#[test]
fn evidence_comes_back_exactly_as_it_was() {
    let (_dir, store) = open();
    let id = add(&store, "Password in deployment files", &["build01"]).id;
    let data = b"\x89PNG\r\n\x1a\n\0\xff not really a picture";
    let name = file_name("C:\\shots\\proof.png").unwrap();
    let saved = store
        .add_evidence(EvidenceOf::Finding(id), &name, data)
        .unwrap();
    assert_eq!((&*saved.name, saved.size), ("proof.png", 31));
    assert_eq!(store.evidence_content(saved.id).unwrap(), data);
    assert_eq!(
        store.finding(id).unwrap().evidence,
        std::slice::from_ref(&saved)
    );

    store.delete_finding(id).unwrap();
    assert!(matches!(
        store.evidence_content(saved.id),
        Err(StoreError::NotFound)
    ));
    assert!(matches!(
        store.add_evidence(EvidenceOf::Finding(id), &name, data),
        Err(StoreError::NotFound)
    ));
}

#[test]
fn evidence_of_a_test_shows_up_in_the_log() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let test = store
        .add_test(id, &test("build01", 9, Outcome::Missed))
        .unwrap()
        .tests[0]
        .id;
    store
        .add_evidence(
            EvidenceOf::Test(test),
            &file_name("log.txt").unwrap(),
            b"no match",
        )
        .unwrap();
    assert_eq!(store.assessment(id).unwrap().tests[0].evidence.len(), 1);
}

#[test]
fn write_ups_can_be_added_changed_and_deleted() {
    let (_dir, store) = open();
    let mut input = WriteUpInput {
        title: "Shared admin password".to_owned(),
        severity: Severity::High,
        technique: "T1078.003".to_owned(),
        problem: "Every workstation has the same local admin password.".to_owned(),
        impact: String::new(),
        fix: String::new(),
        sources: String::new(),
    };
    let saved = store.add_write_up(&input.check().unwrap()).unwrap();
    assert!(saved.own);
    let id = saved.key.parse().unwrap();

    input.fix = "Give every workstation its own password.".to_owned();
    store.update_write_up(id, &input.check().unwrap()).unwrap();
    assert_eq!(store.write_ups().unwrap()[0].fix.source, input.fix);
    store.delete_write_up(id).unwrap();
    assert!(store.write_ups().unwrap().is_empty());
}

#[test]
fn many_findings_stay_quick() {
    let (_dir, store) = open();
    for n in 0..2_000 {
        let host = format!("host-{:03}", n % 500);
        let id = add(&store, &format!("Finding {n}"), &[&host]).id;
        store.take_step(id, &step(StepKind::FixReported)).unwrap();
    }
    let started = Instant::now();
    assert_eq!(titles(&store, &FindingFilter::default()).len(), 2_000);
    assert_eq!(store.finding(1).unwrap().history.len(), 1);
    // Generous on purpose: this catches a missing index, not a slow computer.
    assert!(started.elapsed() < Duration::from_secs(1));
}
