//! The detection backlog and the query library.

use niteni_core::{
    Checked,
    detection::{DetectionInput, DetectionStage},
    log::Outcome,
    query::QueryInput,
};
use niteni_store::StoreError;

use crate::common::{approved, open, refusal, test};

fn detection(technique: &str) -> Checked<DetectionInput> {
    DetectionInput {
        name: "Someone searches files for passwords".to_owned(),
        technique: technique.to_owned(),
        look_for: String::new(),
        needs: String::new(),
        query_id: None,
        test_id: None,
    }
    .check()
    .unwrap()
}

fn query(name: &str) -> Checked<QueryInput> {
    QueryInput {
        name: name.to_owned(),
        language: "Sigma".to_owned(),
        text: "detection:\n  condition: selection".to_owned(),
        note: String::new(),
        techniques: vec!["T1552.001".to_owned()],
    }
    .check()
    .unwrap()
}

#[test]
fn a_detection_is_live_only_after_a_noticed_test() {
    let (_dir, store) = open();
    let id = store.add_detection(&detection("T1552")).unwrap().id;
    let started = store.detection(id).unwrap();
    assert_eq!(started.stage, DetectionStage::Idea);
    store.move_detection(id, DetectionStage::Testing).unwrap();
    assert_eq!(
        refusal(store.move_detection(id, DetectionStage::Live)),
        "Log a test of T1552 first, to show that it works."
    );

    // A test of a sub-technique counts for the technique above it.
    let assessment = approved(&store, "Deployment secrets");
    store
        .add_test(assessment, &test("build01", 8, Outcome::Missed))
        .unwrap();
    assert!(refusal(store.move_detection(id, DetectionStage::Live)).contains("wasn't detected"));
    store
        .add_test(assessment, &test("build01", 9, Outcome::Detected))
        .unwrap();
    let live = store.move_detection(id, DetectionStage::Live).unwrap();
    assert_eq!(live.stage, DetectionStage::Live);
    assert_eq!(live.attention, None);
    assert_eq!(
        live.newest_test.unwrap().assessment.name,
        "Deployment secrets"
    );

    // It stopped working.
    store
        .add_test(assessment, &test("build01", 10, Outcome::Missed))
        .unwrap();
    let broken = store.detection(id).unwrap();
    assert!(broken.attention.unwrap().urgent);
}

#[test]
fn another_technique_has_to_be_shown_again() {
    let (_dir, store) = open();
    let id = store.add_detection(&detection("T1552.001")).unwrap().id;
    let assessment = approved(&store, "Deployment secrets");
    store
        .add_test(assessment, &test("build01", 9, Outcome::Prevented))
        .unwrap();
    store.move_detection(id, DetectionStage::Live).unwrap();
    let changed = store.update_detection(id, &detection("T1110")).unwrap();
    assert_eq!(changed.stage, DetectionStage::Testing);
}

#[test]
fn queries_are_kept_and_the_last_used_comes_first() {
    let (_dir, store) = open();
    let first = store.add_query(&query("Password files")).unwrap();
    assert_eq!(first.techniques, ["T1552.001"]);
    let second = store.add_query(&query("Many wrong passwords")).unwrap().id;
    let order = |store: &niteni_store::Store| -> Vec<i64> {
        let queries = store.queries().unwrap();
        queries.iter().map(|query| query.id).collect()
    };
    assert_eq!(order(&store), [second, first.id]);
    assert!(store.use_query(first.id).unwrap().used_at.is_some());

    let mut linked = (*detection("T1552.001")).clone();
    linked.query_id = Some(first.id);
    let id = store.add_detection(&linked.check().unwrap()).unwrap().id;
    assert_eq!(
        store.detection(id).unwrap().query.unwrap().name,
        "Password files"
    );
    store.delete_query(first.id).unwrap();
    assert_eq!(store.detection(id).unwrap().query, None);
    assert!(matches!(
        store.use_query(first.id),
        Err(StoreError::NotFound)
    ));
}
