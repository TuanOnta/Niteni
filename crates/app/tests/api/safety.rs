//! Only Niteni's own page gets an answer, and only while Niteni is unlocked.

use axum::{
    body::Body,
    http::{Request, StatusCode, header},
};
use serde_json::{Value, json};

use crate::common::{HOST, Niteni, PASSPHRASE, read};

#[tokio::test]
async fn a_domain_pointed_at_this_computer_gets_nothing() {
    let niteni = Niteni::new();
    for path in ["/", "/api/vault", "/assets/index.js"] {
        for host in ["evil.example:6483", "evil.example", "127.0.0.1:80"] {
            let request = Request::get(path)
                .header(header::HOST, host)
                .body(Body::empty())
                .unwrap();
            let answer = read(niteni.raw(request).await).await;
            assert_eq!(answer.status, StatusCode::FORBIDDEN, "{host}{path}");
            assert_eq!(answer.code(), "not_our_page");
        }
    }
}

#[tokio::test]
async fn other_websites_cannot_call_the_api() {
    let niteni = Niteni::new();
    for (name, value) in [
        ("origin", "https://evil.example"),
        ("origin", "http://127.0.0.1:3000"),
        ("origin", "null"),
        ("sec-fetch-site", "cross-site"),
        ("sec-fetch-site", "same-site"),
    ] {
        let request = Request::post("/api/vault/create")
            .header(header::HOST, HOST)
            .header(name, value)
            .header(header::CONTENT_TYPE, "application/json")
            .body(Body::from(json!({ "passphrase": PASSPHRASE }).to_string()))
            .unwrap();
        let answer = read(niteni.raw(request).await).await;
        assert_eq!(answer.status, StatusCode::FORBIDDEN, "{name}: {value}");
    }
    assert_eq!(niteni.get("/api/vault").await.json()["state"], "new");
}

#[tokio::test]
async fn our_own_page_can_call_the_api() {
    let niteni = Niteni::new();
    let request = Request::get("/api/vault")
        .header(header::HOST, HOST)
        .header("origin", format!("http://{HOST}"))
        .header("sec-fetch-site", "same-origin")
        .body(Body::empty())
        .unwrap();
    assert_eq!(niteni.raw(request).await.status(), StatusCode::OK);
}

#[tokio::test]
async fn nothing_is_shown_while_locked() {
    let mut niteni = Niteni::unlocked().await;
    for token in [None, Some("0".repeat(64)), Some(String::new())] {
        niteni.token = token;
        for path in [
            "/api/assessments",
            "/api/assessments/1",
            "/api/attack",
            "/api/attack/coverage",
            "/api/assets",
            "/api/assets/summary",
            "/api/cves",
            "/api/cves/1",
            "/api/cves/1/candidates?product=nginx",
            "/api/cves/exploited",
            "/api/detections",
            "/api/detections/1",
            "/api/evidence/1/content",
            "/api/findings",
            "/api/findings/1",
            "/api/follow-ups",
            "/api/learn",
            "/api/learn/areas/foundations",
            "/api/learn/lessons/dns",
            "/api/learn/lessons?technique=T1552.001",
            "/api/learn/paths/soc-analyst",
            "/api/queries",
            "/api/reports/excel",
            "/api/reports/templates",
            "/api/scans",
            "/api/scans/1/original",
            "/api/tests?technique=T1552",
            "/api/vault/backup",
            "/api/work",
            "/api/work/today",
            "/api/write-ups",
        ] {
            let answer = niteni.get(path).await;
            assert_eq!(answer.status, StatusCode::UNAUTHORIZED, "{path}");
            assert_eq!(answer.code(), "locked");
        }
        let status = niteni.get("/api/vault").await.json();
        assert_eq!(status["state"], "locked");
        assert_eq!(status["file"], Value::Null, "the location stays private");
    }
}

#[tokio::test]
async fn every_answer_has_the_browser_protections() {
    let niteni = Niteni::new();
    for path in ["/", "/api/vault", "/api/assessments", "/missing.js"] {
        let request = Request::get(path)
            .header(header::HOST, HOST)
            .body(Body::empty())
            .unwrap();
        let response = niteni.raw(request).await;
        let headers = response.headers();
        let policy = headers["content-security-policy"].to_str().unwrap();
        assert!(policy.contains("default-src 'none'"), "{path}");
        assert!(!policy.contains("unsafe"), "{path}");
        assert_eq!(headers["x-content-type-options"], "nosniff", "{path}");
        if path.starts_with("/api") {
            assert_eq!(headers["cache-control"], "no-store", "{path}");
        }
    }
}

#[tokio::test]
async fn wrong_api_addresses_answer_in_json() {
    let niteni = Niteni::unlocked().await;
    let missing = niteni.get("/api/nothing-here").await;
    assert_eq!(missing.status, StatusCode::NOT_FOUND);
    assert_eq!(missing.code(), "not_found");

    let wrong_method = niteni.delete("/api/assessments").await;
    assert_eq!(wrong_method.code(), "bad_request");
}
