//! Lessons, areas and role paths.

use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::common::{Niteni, approve_scope, assessment, test};

#[tokio::test]
async fn a_lesson_is_read_answered_and_repeated() {
    let niteni = Niteni::unlocked().await;
    let path = "/api/learn/lessons/dns";
    let lesson = niteni.get(path).await.json();
    assert_eq!(lesson["area"]["key"], "foundations");
    assert_eq!(lesson["progress"]["state"], "new");
    let asked = lesson["text"]["questions"].as_array().unwrap().len();

    let attempts = format!("{path}/attempts");
    let wrong = json!({ "right": asked + 1, "asked": asked });
    assert_eq!(niteni.post(&attempts, wrong).await.code(), "invalid");
    let all_right = json!({ "right": asked, "asked": asked });
    let learned = niteni.post(&attempts, all_right).await.json();
    assert_eq!(learned["progress"]["state"], "learned");
    assert!(learned["progress"]["due"].is_string());

    let note = json!({ "note": "**Ask** for the logs." });
    let noted = niteni.put(&format!("{path}/note"), note).await.json();
    assert_eq!(noted["note"]["blocks"][0]["type"], "paragraph");
    let practice = format!("{path}/practice");
    let done = niteni.put(&practice, json!({ "done": true })).await.json();
    assert!(done["practised_at"].is_string());

    let missing = niteni.get("/api/learn/lessons/nothing").await;
    assert_eq!(missing.status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn a_lesson_has_a_film_and_the_film_has_a_voice() {
    let niteni = Niteni::unlocked().await;
    let lesson = niteni.get("/api/learn/lessons/dns").await.json();
    let film = &lesson["film"];
    let voice = film["voice"].as_array().unwrap();
    assert_eq!(voice[0]["text"], film["title"]);

    let path = |key: &str| format!("/api/learn/films/{key}/voice");
    let sound = niteni.get(&path(film["key"].as_str().unwrap())).await;
    assert_eq!(sound.status, StatusCode::OK);
    assert!(sound.body.starts_with(&[0x1a, 0x45, 0xdf, 0xa3]), "WebM");
    for key in ["nothing", "..%2Ffilms%2Fdns", "..%5Cvoices%5Cdns"] {
        let missing = niteni.get(&path(key)).await;
        assert_eq!(missing.status, StatusCode::NOT_FOUND, "{key}");
    }
}

#[tokio::test]
async fn a_technique_leads_to_the_lessons_that_explain_it() {
    let niteni = Niteni::unlocked().await;
    let found = niteni
        .get("/api/learn/lessons?technique=T1552.001")
        .await
        .json();
    let has = |found: &Value, key: &str| {
        let lessons = found.as_array().unwrap();
        lessons.iter().any(|lesson| lesson["key"] == key)
    };
    assert!(has(&found, "secrets-management"));
    let searched = niteni
        .get("/api/learn/lessons?search=resolver")
        .await
        .json();
    assert!(has(&searched, "dns"));
}

#[tokio::test]
async fn only_a_missed_or_logged_test_suggests_lessons() {
    let niteni = Niteni::unlocked().await;
    let started = niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;
    let path = format!("/api/assessments/{}", started.json()["id"]);
    approve_scope(&niteni, &path).await;
    for (outcome, unnoticed) in [
        ("missed", true),
        ("logged", true),
        ("unchecked", false),
        ("detected", false),
        ("prevented", false),
    ] {
        let logged = niteni.post(&format!("{path}/tests"), test(outcome)).await;
        let newest = logged.json()["tests"][0].clone();
        assert_eq!(newest["outcome"], outcome);
        assert_eq!(newest["unnoticed"], unnoticed, "{outcome}");
    }
}

#[tokio::test]
async fn a_role_path_is_followed_and_ticked() {
    let niteni = Niteni::unlocked().await;
    assert_eq!(niteni.get("/api/learn").await.json()["mine"], Value::Null);
    let path = "/api/learn/paths/soc-analyst";
    let role = niteni.get(path).await.json();
    let skill = role["skills"][0]["text"].clone();
    let tick = json!({ "kind": "skill", "text": skill, "done": true });
    let ticked = niteni.put(&format!("{path}/ticks"), tick).await.json();
    assert_eq!(ticked["skills"][0]["done"], true);
    let other = json!({ "kind": "skill", "text": "Something else", "done": true });
    let refused = niteni.put(&format!("{path}/ticks"), other).await;
    assert_eq!(refused.code(), "bad_request");

    let follow = format!("{path}/follow");
    let followed = niteni.put(&follow, json!({ "done": true })).await.json();
    assert_eq!(followed["is_mine"], true);
    let mine = niteni.get("/api/learn").await.json()["mine"].clone();
    assert_eq!(mine["path"]["key"], "soc-analyst");
    assert_eq!(mine["next"], role["next"]);
    niteni.put(&follow, json!({ "done": false })).await;
    assert_eq!(niteni.get("/api/learn").await.json()["mine"], Value::Null);
}

#[tokio::test]
async fn every_area_and_path_can_be_opened() {
    let niteni = Niteni::unlocked().await;
    let map = niteni.get("/api/learn").await.json();
    for area in map["areas"].as_array().unwrap() {
        let path = format!("/api/learn/areas/{}", area["key"].as_str().unwrap());
        let area = niteni.get(&path).await;
        assert_eq!(area.status, StatusCode::OK, "{path}");
        assert_ne!(area.json()["words"], json!([]), "{path}");
    }
    for role in map["paths"].as_array().unwrap() {
        let path = format!("/api/learn/paths/{}", role["key"].as_str().unwrap());
        assert_eq!(niteni.get(&path).await.status, StatusCode::OK, "{path}");
    }
}
