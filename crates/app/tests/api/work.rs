//! Assessments, assets, tests and findings.

use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::common::{Niteni, approve_scope, assessment, test};

#[tokio::test]
async fn a_test_is_logged_checked_and_shown_in_the_matrix() {
    let niteni = Niteni::unlocked().await;
    let started = niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;
    assert_eq!(started.status, StatusCode::CREATED);
    let path = format!("/api/assessments/{}", started.json()["id"]);
    let log = format!("{path}/tests");

    let early = niteni.post(&log, test("missed")).await;
    assert_eq!(early.status, StatusCode::CONFLICT);
    assert_eq!(early.code(), "blocked");
    assert_eq!(early.json()["message"], "Finish \"Plan\" first.");

    approve_scope(&niteni, &path).await;
    let logged = niteni.post(&log, test("unchecked")).await;
    assert_eq!(logged.status, StatusCode::CREATED);
    assert_eq!(logged.json()["coverage"][0]["outcome"], "unchecked");

    let entry = format!("/api/tests/{}", logged.json()["tests"][0]["id"]);
    let checked = niteni.put(&entry, test("detected")).await;
    assert_eq!(checked.json()["tests"][0]["outcome"], "detected");
    assert_eq!(
        niteni.get("/api/attack/coverage").await.json(),
        checked.json()["coverage"]
    );
    let found = niteni.get("/api/tests?technique=T1552").await.json();
    assert_eq!(found, checked.json()["tests"]);

    let emptied = niteni.delete(&entry).await;
    assert_eq!(emptied.json()["tests"], json!([]));
    let deleted = niteni.delete(&path).await;
    assert_eq!(deleted.status, StatusCode::NO_CONTENT);
    assert_eq!(niteni.get(&path).await.status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn an_asset_shows_the_tests_that_were_done_on_it() {
    let niteni = Niteni::unlocked().await;
    let asset = |name: &str, owner: &str| json!({ "name": name, "kind": "host", "owner": owner, "exposure": "internal", "note": "" });
    let added = niteni
        .post("/api/assets", asset("build01.example.test", ""))
        .await;
    assert_eq!(added.status, StatusCode::CREATED);
    let path = format!("/api/assets/{}", added.json()["id"]);

    let again = niteni
        .post("/api/assets", asset("BUILD01.example.test", ""))
        .await;
    assert_eq!(again.code(), "exists");

    let started = niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;
    let assessment = format!("/api/assessments/{}", started.json()["id"]);
    approve_scope(&niteni, &assessment).await;
    let logged = niteni
        .post(&format!("{assessment}/tests"), test("missed"))
        .await;

    assert_eq!(niteni.get(&path).await.json()["tests"], 1);
    let history = niteni.get(&format!("{path}/tests")).await.json();
    assert_eq!(history, logged.json()["tests"]);
    let kept = niteni.delete(&path).await;
    assert_eq!(kept.code(), "blocked");

    let owned = asset("build01.example.test", "Platform team");
    niteni.put(&path, owned).await;
    let unowned = niteni.get("/api/assets?needs_owner=true").await.json();
    assert_eq!(unowned, json!([]));
    let summary = niteni.get("/api/assets/summary").await.json();
    assert_eq!(summary, json!({ "total": 1, "needs_owner": 0 }));
}

#[tokio::test]
async fn bad_input_is_explained_and_not_saved() {
    let niteni = Niteni::unlocked().await;
    let unnamed = niteni.post("/api/assessments", assessment("  ")).await;
    assert_eq!(unnamed.status, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(unnamed.json()["fields"][0]["field"], "title");

    let started = niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;
    let path = format!("/api/assessments/{}", started.json()["id"]);
    approve_scope(&niteni, &path).await;
    let mut unknown = test("missed");
    unknown["technique"] = json!("T0000");
    let refused = niteni.post(&format!("{path}/tests"), unknown).await;
    assert_eq!(refused.json()["fields"][0]["field"], "technique");

    for body in [json!({}), json!([]), test("invisible")] {
        let answer = niteni.post(&format!("{path}/tests"), body).await;
        assert_eq!(answer.status, StatusCode::BAD_REQUEST);
        assert_eq!(answer.code(), "bad_request");
    }
    assert_eq!(niteni.get(&path).await.json()["tests"], json!([]));
}

#[tokio::test]
async fn the_matrix_is_available_offline() {
    let niteni = Niteni::unlocked().await;
    let matrix = niteni.get("/api/attack").await.json();
    assert_eq!(matrix["version"], "20.2");
    assert_eq!(matrix["tactics"].as_array().unwrap().len(), 15);
    let same = niteni.get("/api/attack/versions/20.2").await.json();
    assert_eq!(matrix, same);
    let unknown = niteni.get("/api/attack/versions/1.0").await;
    assert_eq!(unknown.status, StatusCode::NOT_FOUND);
}

fn finding(title: &str) -> Value {
    json!({
        "title": title,
        "severity": "high",
        "assets": ["build01.example.test"],
        "technique": "T1552.001",
        "owner": "",
        "due": "",
        "problem": "Everyone can read `deploy.env`.",
        "impact": "",
        "proof": "",
        "fix": "",
        "sources": "",
        "assessment_id": null,
        "test_id": null,
    })
}

fn step(kind: &str, note: &str) -> Value {
    json!({ "kind": kind, "note": note, "person": "", "review_on": "" })
}

#[tokio::test]
async fn a_finding_is_written_down_proven_and_closed() {
    let niteni = Niteni::unlocked().await;
    let added = niteni
        .post("/api/findings", finding("Password in deployment files"))
        .await;
    assert_eq!(added.status, StatusCode::CREATED);
    let added = added.json();
    assert_eq!(added["status"], "open");
    assert_eq!(added["attention"]["text"], "Nobody owns it");
    assert_eq!(
        added["problem"]["blocks"][0]["text"][1]["code"],
        "deploy.env"
    );
    let path = format!("/api/findings/{}", added["id"]);

    let picture = b"\x89PNG\r\n\x1a\n and so on";
    let proof = niteni
        .upload(&format!("{path}/evidence"), "login page.png", picture)
        .await;
    assert_eq!(proof.status, StatusCode::CREATED);
    assert_eq!(proof.json()["kind"], "picture");
    let content = format!("/api/evidence/{}/content", proof.json()["id"]);
    assert_eq!(niteni.get(&content).await.body, picture);

    let steps = format!("{path}/steps");
    let silent = niteni.post(&steps, step("retest_passed", "")).await;
    assert_eq!(silent.json()["fields"][0]["field"], "note");
    let passed = niteni
        .post(
            &steps,
            step("retest_passed", "Searched again. Nothing left."),
        )
        .await;
    assert_eq!(passed.json()["status"], "closed");
    let again = niteni.post(&steps, step("retest_passed", "Again.")).await;
    assert_eq!(again.code(), "blocked");
    let undone = niteni.delete(&format!("{steps}/last")).await;
    assert_eq!(undone.json()["status"], "open");

    assert_eq!(niteni.delete(&path).await.status, StatusCode::NO_CONTENT);
    assert_eq!(niteni.get(&content).await.status, StatusCode::NOT_FOUND);
    assert_eq!(niteni.get("/api/findings").await.json(), json!([]));
}

#[tokio::test]
async fn an_upload_without_a_name_or_a_target_is_refused() {
    let niteni = Niteni::unlocked().await;
    let nowhere = niteni
        .upload("/api/findings/404/evidence", "proof.txt", b"x")
        .await;
    assert_eq!(nowhere.status, StatusCode::NOT_FOUND);
    let unnamed = niteni
        .upload("/api/tests/1/evidence", "folder/", b"x")
        .await;
    assert_eq!(unnamed.json()["fields"][0]["field"], "file");
}

#[tokio::test]
async fn your_own_write_ups_come_before_the_ones_of_niteni() {
    let niteni = Niteni::unlocked().await;
    let shipped = niteni.get("/api/write-ups").await.json();
    assert_eq!(shipped[0]["own"], false);

    let own = json!({
        "title": "Shared admin password", "severity": "high", "technique": "",
        "problem": "Every workstation has the same one.", "impact": "", "fix": "", "sources": "",
    });
    let added = niteni.post("/api/write-ups", own).await;
    assert_eq!(added.status, StatusCode::CREATED);
    let all = niteni.get("/api/write-ups").await.json();
    assert_eq!(all[0]["title"], "Shared admin password");

    let path = format!("/api/write-ups/{}", added.json()["key"].as_str().unwrap());
    assert_eq!(niteni.delete(&path).await.status, StatusCode::NO_CONTENT);
    assert_eq!(niteni.get("/api/write-ups").await.json(), shipped);
}

#[tokio::test]
async fn secrets_are_noticed_before_anything_is_saved() {
    let niteni = Niteni::unlocked().await;
    let text = json!({ "text": "Found password=hunter2 in the script" });
    let answer = niteni.post("/api/text/secrets", text).await.json();
    assert_eq!(answer["found"], json!(["a password"]));
    assert_eq!(
        answer["masked"],
        "Found password=[password hidden] in the script"
    );
}

#[tokio::test]
async fn a_scan_is_imported_compared_and_given_back() {
    let first = include_bytes!("../../../core/tests/scans/first.xml");
    let second = include_bytes!("../../../core/tests/scans/second.xml");
    let niteni = Niteni::unlocked().await;

    let broken = niteni
        .upload("/api/scans", "broken.xml", &first[..900])
        .await;
    assert_eq!(broken.status, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(broken.json()["fields"][0]["field"], "file");

    let before = niteni
        .upload("/api/scans?add_assets=true", "first.xml", first)
        .await;
    assert_eq!(before.status, StatusCode::CREATED);
    assert_eq!(before.json()["hints"][0]["write_up"], "old-tls-versions");
    let before = before.json()["summary"]["id"].clone();
    let after = niteni.upload("/api/scans", "second.xml", second).await;
    let after = after.json()["summary"]["id"].clone();

    let comparison = niteni
        .get(&format!("/api/scans/compare?before={before}&after={after}"))
        .await;
    assert_eq!(comparison.json()["changes"][0]["kind"], "new");
    let original = niteni.get(&format!("/api/scans/{before}/original")).await;
    assert_eq!(original.body, first);

    let assets = niteni.get("/api/assets?search=web01").await.json();
    let seen = niteni
        .get(&format!("/api/assets/{}/last-seen", assets[0]["id"]))
        .await;
    assert_eq!(seen.json()["scan"]["name"], "second.xml");
}

#[tokio::test]
async fn a_report_is_shown_and_saved_as_files() {
    let niteni = Niteni::unlocked().await;
    let started = niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;
    let id = started.json()["id"].clone();
    let mut found = finding("Password in deployment files");
    found["assessment_id"] = id.clone();
    niteni.post("/api/findings", found).await;

    let templates = niteni.get("/api/reports/templates").await.json();
    for template in templates.as_array().unwrap() {
        let about = template["about"].as_str().unwrap();
        let assessment = if about == "assessment" {
            &id
        } else {
            &Value::Null
        };
        let input = json!({ "body": template["body"], "assessment": assessment });
        let report = niteni.post("/api/reports/preview", input.clone()).await;
        assert_eq!(report.status, StatusCode::OK, "{}", template["key"]);
        let page = niteni.post("/api/reports/page", input).await;
        let page = String::from_utf8(page.body).unwrap();
        assert!(page.contains("Password in deployment files"));
    }

    let wrong = json!({ "body": "{{ nothing }}", "assessment": null });
    let refused = niteni.post("/api/reports/preview", wrong).await;
    assert_eq!(refused.json()["fields"][0]["field"], "body");

    let excel = niteni
        .get(&format!("/api/reports/excel?assessment={id}"))
        .await;
    assert!(excel.body.starts_with(b"PK"));
}

#[tokio::test]
async fn an_official_record_becomes_a_vulnerability_with_assets() {
    let niteni = Niteni::unlocked().await;
    let record = include_str!("../../../core/tests/cves/CVE-2099-10001.json");
    let read = niteni
        .post("/api/cves/read", json!({ "record": record }))
        .await;
    assert_eq!(read.json()["name"], "CVE-2099-10001");
    let refused = niteni
        .post("/api/cves/read", json!({ "record": "<html>" }))
        .await;
    assert_eq!(refused.json()["fields"][0]["field"], "record");

    let added = niteni.post("/api/cves", read.json()).await;
    assert_eq!(added.status, StatusCode::CREATED);
    assert_eq!(added.json()["score"], 7.5);
    let again = niteni.post("/api/cves", read.json()).await;
    assert_eq!(again.code(), "exists");

    let path = format!("/api/cves/{}", added.json()["id"]);
    let linked = niteni
        .post(
            &format!("{path}/assets"),
            json!({ "assets": ["build01.example.test"] }),
        )
        .await;
    assert_eq!(linked.json()["advice"]["urgency"], "now");
    let asset = linked.json()["assets"][0]["asset"]["id"].clone();
    let found = |note: &str| json!({ "assets": [asset], "state": "unaffected", "note": note });
    let assets = format!("{path}/assets");
    let unexplained = niteni.put(&assets, found("")).await;
    assert_eq!(unexplained.json()["fields"][0]["field"], "note");
    let checked = niteni.put(&assets, found("It runs 1.4.3.")).await;
    assert_eq!(checked.json()["advice"]["urgency"], "nothing");
    let history = niteni.get(&format!("/api/assets/{asset}/cves")).await;
    assert_eq!(history.json()[0]["cve"]["name"], "CVE-2099-10001");
    let unlinked = niteni.delete(&format!("{assets}/{asset}")).await;
    assert_eq!(unlinked.json()["assets"], json!([]));
}

#[tokio::test]
async fn the_list_of_exploited_vulnerabilities_is_imported() {
    let niteni = Niteni::unlocked().await;
    let path = "/api/cves/exploited";
    assert_eq!(niteni.get(path).await.json()["list"], Value::Null);
    let wrong = niteni.upload(path, "other.json", b"{}").await;
    assert_eq!(wrong.json()["fields"][0]["field"], "file");
    let list = include_bytes!("../../../core/tests/cves/kev.json");
    let imported = niteni.upload(path, "kev.json", list).await;
    assert_eq!(imported.json()["list"]["count"], 2);
    assert_eq!(niteni.get(path).await.json(), imported.json());
}
