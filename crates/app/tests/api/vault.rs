//! Creating, unlocking, locking, backing up and restoring.

use axum::{
    body::Body,
    http::{Method, Request, StatusCode},
};
use serde_json::json;

use crate::common::{Niteni, PASSPHRASE, assessment, form, read};

fn restore(passphrase: &str, file: &[u8]) -> Request<Body> {
    let texts = [("passphrase", passphrase)];
    form("/api/vault/restore", &texts, "copy.niteni", file)
}

#[tokio::test]
async fn a_database_is_created_once() {
    let niteni = Niteni::unlocked().await;
    assert_eq!(niteni.get("/api/vault").await.json()["state"], "open");

    let again = niteni
        .post(
            "/api/vault/create",
            json!({ "passphrase": "another long passphrase" }),
        )
        .await;
    assert_eq!(again.status, StatusCode::CONFLICT);
    assert_eq!(again.code(), "exists");
}

#[tokio::test]
async fn a_short_passphrase_is_explained() {
    let answer = Niteni::new()
        .post("/api/vault/create", json!({ "passphrase": "too short" }))
        .await;
    assert_eq!(answer.status, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(answer.json()["fields"][0]["field"], "passphrase");
}

#[tokio::test]
async fn locking_ends_the_session() {
    let mut niteni = Niteni::unlocked().await;
    niteni
        .post("/api/assessments", assessment("Deployment secrets"))
        .await;

    let locked = niteni.send(Method::POST, "/api/vault/lock", None).await;
    assert_eq!(locked.status, StatusCode::NO_CONTENT);
    assert_eq!(
        niteni.get("/api/assessments").await.status,
        StatusCode::UNAUTHORIZED
    );

    let wrong = niteni
        .post(
            "/api/vault/unlock",
            json!({ "passphrase": "not the right words" }),
        )
        .await;
    assert_eq!(wrong.status, StatusCode::FORBIDDEN);
    assert_eq!(wrong.code(), "wrong_passphrase");

    let old_token = niteni.token.take();
    let right = niteni
        .post("/api/vault/unlock", json!({ "passphrase": PASSPHRASE }))
        .await;
    niteni.token = right.json()["token"].as_str().map(str::to_owned);
    assert_ne!(niteni.token, old_token);
    let saved = niteni.get("/api/assessments").await.json();
    assert_eq!(saved[0]["title"], "Deployment secrets");
}

#[tokio::test]
async fn a_second_tab_shares_the_session() {
    let niteni = Niteni::unlocked().await;
    let second = niteni
        .post("/api/vault/unlock", json!({ "passphrase": PASSPHRASE }))
        .await;
    assert_eq!(second.json()["token"].as_str(), niteni.token.as_deref());

    // Being unlocked elsewhere must not make a wrong passphrase work.
    let wrong = niteni
        .post(
            "/api/vault/unlock",
            json!({ "passphrase": "not the right words" }),
        )
        .await;
    assert_eq!(wrong.status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn a_backup_restores_everything_on_another_computer() {
    let old = Niteni::unlocked().await;
    old.post("/api/assessments", assessment("Deployment secrets"))
        .await;
    let copy = old.get("/api/vault/backup").await;
    assert_eq!(copy.status, StatusCode::OK);
    assert!(!copy.body.starts_with(b"SQLite format 3"));

    let mut new = Niteni::new();
    let wrong = read(new.raw(restore("not the right words", &copy.body)).await).await;
    assert_eq!(wrong.code(), "wrong_passphrase");
    assert_eq!(new.get("/api/vault").await.json()["state"], "new");

    let restored = read(new.raw(restore(PASSPHRASE, &copy.body)).await).await;
    assert_eq!(restored.status, StatusCode::OK);
    new.token = restored.json()["token"].as_str().map(str::to_owned);
    assert_eq!(
        new.get("/api/assessments").await.json(),
        old.get("/api/assessments").await.json()
    );

    let twice = read(new.raw(restore(PASSPHRASE, &copy.body)).await).await;
    assert_eq!(twice.code(), "exists", "restoring never replaces data");
}

#[tokio::test]
async fn refused_uploads_leave_nothing_behind() {
    let niteni = Niteni::new();
    let answer = read(niteni.raw(restore(PASSPHRASE, &[7; 9_000])).await).await;
    assert_eq!(answer.code(), "wrong_passphrase");
    let left = std::fs::read_dir(niteni.dir.path()).unwrap().count();
    assert_eq!(left, 0);
}
