//! Working through assessments: checklists, test logs and matrices.

use std::time::{Duration, Instant};

use niteni_core::{assessment::AssessmentInput, attack::CURRENT, log::Outcome};
use niteni_store::StoreError;

use crate::common::{approved, assessment, finish_stages, open, refusal, test};

#[test]
fn a_new_assessment_starts_empty() {
    let (_dir, store) = open();
    let new = store
        .add_assessment(&assessment("Deployment secrets"))
        .unwrap();
    assert_eq!(new.finished, 0);
    assert_eq!(new.attack_version, CURRENT);
    assert!(new.tests.is_empty());
    assert!(new.coverage.is_empty());

    let list = store.assessments().unwrap();
    assert_eq!(list.len(), 1);
    assert_eq!(list[0].stage, Some("Plan"));
}

#[test]
fn no_test_is_logged_before_the_scope_is_approved() {
    let (_dir, store) = open();
    let id = store
        .add_assessment(&assessment("Deployment secrets"))
        .unwrap()
        .id;
    let input = test("build01", 9, Outcome::Missed);

    assert_eq!(
        refusal(store.add_test(id, &input)),
        "Finish \"Plan\" first."
    );
    assert!(store.assessment(id).unwrap().tests.is_empty());

    finish_stages(&store, id, 2);
    assert_eq!(store.add_test(id, &input).unwrap().tests.len(), 1);
}

#[test]
fn checks_follow_the_order_of_the_stages() {
    let (_dir, store) = open();
    let id = store
        .add_assessment(&assessment("Deployment secrets"))
        .unwrap()
        .id;
    assert!(matches!(
        store.set_check(id, "learn.next", true),
        Err(StoreError::Blocked(_))
    ));

    let ticked = finish_stages(&store, id, 1);
    assert_eq!(ticked.finished, 1);
    let unticked = store.set_check(id, "plan.goal", false).unwrap();
    assert_eq!(unticked.finished, 0);
    // Ticking twice is harmless.
    store.set_check(id, "plan.goal", true).unwrap();
    assert_eq!(store.set_check(id, "plan.goal", true).unwrap().finished, 1);
}

#[test]
fn removing_the_scope_opens_that_stage_again() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let without = AssessmentInput {
        title: "Deployment secrets".to_owned(),
        goal: String::new(),
        scope: String::new(),
    };
    let changed = store
        .update_assessment(id, &without.check().unwrap())
        .unwrap();
    assert_eq!(changed.finished, 1);
    assert!(changed.tests_blocked.is_some());
}

#[test]
fn an_assessment_can_be_worked_through_to_the_end() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let logged = store
        .add_test(id, &test("build01", 9, Outcome::Unchecked))
        .unwrap();

    // Blue has to look for the test before the detect stage can finish.
    assert_eq!(finish_stages(&store, id, 3).finished, 3);
    assert!(matches!(
        store.set_check(id, "detect.checked", true),
        Err(StoreError::Blocked(_))
    ));
    store
        .update_test(logged.tests[0].id, &test("build01", 9, Outcome::Logged))
        .unwrap();

    assert_eq!(finish_stages(&store, id, 8).finished, 8);
    assert_eq!(store.assessments().unwrap()[0].stage, None);
}

#[test]
fn every_assessment_has_its_own_matrix() {
    let (_dir, store) = open();
    let first = approved(&store, "Deployment secrets");
    let missed = test("build01", 9, Outcome::Missed);
    let before = store.add_test(first, &missed).unwrap().coverage;
    assert_eq!(before.len(), 2, "the sub-technique and its parent");

    // A new assessment starts with an empty matrix, and changes no other.
    let second = approved(&store, "Deployment secrets, after the fix");
    assert!(store.assessment(second).unwrap().coverage.is_empty());
    let retest = test("build01", 15, Outcome::Detected);
    store.add_test(second, &retest).unwrap();
    assert_eq!(store.assessment(first).unwrap().coverage, before);

    // Together, the newest test on the same asset counts.
    let together = store.coverage().unwrap();
    assert!(
        together
            .iter()
            .all(|cell| cell.outcome == Outcome::Detected && cell.tests == 2)
    );
}

#[test]
fn tests_are_found_by_technique_in_every_assessment() {
    let (_dir, store) = open();
    let first = approved(&store, "One");
    let second = approved(&store, "Two");
    store
        .add_test(first, &test("web01", 9, Outcome::Missed))
        .unwrap();
    store
        .add_test(second, &test("web02", 10, Outcome::Logged))
        .unwrap();

    let found = store.tests_of("T1552").unwrap();
    assert_eq!(found.len(), 2);
    assert_eq!(found[0].asset, "web02", "newest first");
    assert_eq!(store.tests_of("T1552.001").unwrap().len(), 2);
    for other in ["T155", "T1552.00", "T1552.002", "%", ""] {
        assert!(store.tests_of(other).unwrap().is_empty(), "{other}");
    }
}

#[test]
fn problems_in_a_test_are_explained() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let mut input = test(" ", 9, Outcome::Missed);
    input.technique = "T9999".to_owned();
    let Err(StoreError::Invalid(fields)) = store.add_test(id, &input) else {
        panic!("the test should be refused");
    };
    let fields: Vec<_> = fields.iter().map(|problem| problem.field).collect();
    assert_eq!(fields, ["technique", "asset"]);
}

#[test]
fn deleting_an_assessment_deletes_everything_in_it() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let kept = approved(&store, "Another");
    store
        .add_test(id, &test("web01", 9, Outcome::Missed))
        .unwrap();
    store.delete_assessment(id).unwrap();

    assert!(matches!(store.assessment(id), Err(StoreError::NotFound)));
    assert!(matches!(
        store.delete_assessment(id),
        Err(StoreError::NotFound)
    ));
    assert!(store.tests_of("T1552").unwrap().is_empty());
    assert_eq!(store.assessments().unwrap()[0].id, kept);
}

#[test]
fn a_test_can_be_deleted_once() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let test = &store
        .add_test(id, &test("web01", 9, Outcome::Missed))
        .unwrap()
        .tests[0];
    let left = store.delete_test(test.id).unwrap();
    assert!(left.tests.is_empty());
    assert!(left.coverage.is_empty());
    assert!(matches!(
        store.delete_test(test.id),
        Err(StoreError::NotFound)
    ));
}

#[test]
fn a_long_log_stays_quick() {
    let (_dir, store) = open();
    let id = approved(&store, "A very long one");
    for n in 0..500 {
        let input = test(&format!("host-{n}.example.test"), 9, Outcome::Logged);
        store.add_test(id, &input).unwrap();
    }
    let started = Instant::now();
    assert_eq!(store.assessment(id).unwrap().tests.len(), 500);
    assert_eq!(store.coverage().unwrap()[0].tests, 500);
    assert_eq!(store.assessments().unwrap()[0].outcomes.logged, 500);
    // Generous on purpose: this catches a missing index, not a slow computer.
    assert!(started.elapsed() < Duration::from_secs(1));
}
