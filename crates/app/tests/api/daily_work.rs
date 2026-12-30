//! The Today page, the work log, follow-ups, queries and detections.

use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::common::{Niteni, approve_scope, assessment, test};

#[tokio::test]
async fn today_shows_who_has_to_be_asked() {
    let niteni = Niteni::unlocked().await;
    assert_eq!(niteni.get("/api/work/today").await.json()["is_empty"], true);
    let input = json!({ "what": "The new rule for passwords", "person": "Rina Hartono",
        "due": "2020-01-01", "note": "", "finding_id": null, "cve_id": null });
    let added = niteni.post("/api/follow-ups", input).await;
    assert_eq!(added.status, StatusCode::CREATED);
    let today = niteni.get("/api/work/today").await.json();
    assert_eq!(today["todos"][0]["kind"], "follow_up");
    assert_eq!(today["todos"][0]["attention"]["urgent"], true);

    let asks = format!("/api/follow-ups/{}/asks", added.json()["id"]);
    let done = niteni.post(&asks, json!({ "note": "", "due": "" })).await;
    assert!(done.json()["done_at"].is_string());
    let missing = niteni
        .post("/api/follow-ups/99/asks", json!({ "note": "", "due": "" }))
        .await;
    assert_eq!(missing.status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn a_week_of_work_can_be_copied() {
    let niteni = Niteni::unlocked().await;
    let entry = |text: &str| json!({ "text": text, "at": "2026-12-23T08:00:00Z" });
    let added = niteni.post("/api/work", entry("Met the team.")).await;
    assert_eq!(added.status, StatusCode::NO_CONTENT);
    let week = niteni.get("/api/work?day=2026-12-25").await.json();
    assert_eq!(week["first"], "2026-12-21");
    let own = &week["days"][0]["work"][0];
    let path = format!("/api/work/{}", own["id"].as_str().unwrap());
    niteni.put(&path, entry("Met the network team.")).await;
    let week = niteni.get("/api/work?day=2026-12-25").await.json();
    assert!(
        week["text"]
            .as_str()
            .unwrap()
            .contains("- Met the network team.")
    );
    assert_eq!(niteni.delete(&path).await.status, StatusCode::NO_CONTENT);
    let wrong = niteni.get("/api/work?day=yesterday").await;
    assert_eq!(wrong.code(), "bad_request");
}

#[tokio::test]
async fn a_detection_uses_a_query_and_needs_a_test() {
    let niteni = Niteni::unlocked().await;
    let query = json!({ "name": "Password files", "language": "Sigma", "text": "detection:",
        "note": "", "techniques": ["T1552.001"] });
    let query = niteni.post("/api/queries", query).await.json();
    let input = json!({ "name": "Someone searches files for passwords", "technique": "T1552.001",
        "look_for": "", "needs": "", "query_id": query["id"], "test_id": null });
    let added = niteni.post("/api/detections", input).await.json();
    assert_eq!(added["query"]["name"], "Password files");
    assert_eq!(added["stage"], "idea");

    let stage = format!("/api/detections/{}/stage", added["id"]);
    let live = json!({ "stage": "live" });
    let refused = niteni.put(&stage, live.clone()).await;
    assert_eq!(refused.code(), "blocked");
    let started = niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;
    let path = format!("/api/assessments/{}", started.json()["id"]);
    approve_scope(&niteni, &path).await;
    niteni
        .post(&format!("{path}/tests"), test("detected"))
        .await;
    assert_eq!(niteni.put(&stage, live).await.json()["stage"], "live");

    let used = format!("/api/queries/{}/used", query["id"]);
    let used = niteni.post(&used, Value::Null).await.json();
    assert!(used["used_at"].is_string());
}
