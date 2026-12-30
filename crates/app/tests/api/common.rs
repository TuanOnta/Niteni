//! What the tests have in common: a running Niteni, and things to send to it.

use axum::{
    Router,
    body::Body,
    http::{Method, Request, Response, StatusCode, header},
};
use http_body_util::BodyExt;
use niteni::{AppState, router};
use niteni_store::Vault;
use serde_json::{Value, json};
use tempfile::TempDir;
use tower::ServiceExt;

pub const HOST: &str = "127.0.0.1:6483";
pub const PASSPHRASE: &str = "four random words here";

/// A running Niteni with its own empty data folder.
pub struct Niteni {
    app: Router,
    pub token: Option<String>,
    pub dir: TempDir,
}

pub struct Answer {
    pub status: StatusCode,
    pub body: Vec<u8>,
}

impl Answer {
    pub fn json(&self) -> Value {
        serde_json::from_slice(&self.body).expect("the answer should be JSON")
    }

    pub fn code(&self) -> String {
        self.json()["code"].as_str().unwrap().to_owned()
    }
}

impl Niteni {
    pub fn new() -> Self {
        let dir = tempfile::tempdir().unwrap();
        let state = AppState::new(Vault::in_dir(dir.path()), 6483);
        Self {
            app: router(state),
            token: None,
            dir,
        }
    }

    pub async fn unlocked() -> Self {
        let mut niteni = Self::new();
        let answer = niteni
            .post("/api/vault/create", json!({ "passphrase": PASSPHRASE }))
            .await;
        assert_eq!(answer.status, StatusCode::OK);
        niteni.token = Some(answer.json()["token"].as_str().unwrap().to_owned());
        niteni
    }

    pub async fn raw(&self, request: Request<Body>) -> Response<Body> {
        self.app.clone().oneshot(request).await.unwrap()
    }

    pub async fn send(&self, method: Method, path: &str, body: Option<Value>) -> Answer {
        let mut request = Request::builder()
            .method(method)
            .uri(path)
            .header(header::HOST, HOST);
        if let Some(token) = &self.token {
            request = request.header(header::AUTHORIZATION, format!("Bearer {token}"));
        }
        let request = match body {
            Some(body) => request
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(body.to_string())),
            None => request.body(Body::empty()),
        };
        read(self.raw(request.unwrap()).await).await
    }

    pub async fn get(&self, path: &str) -> Answer {
        self.send(Method::GET, path, None).await
    }

    pub async fn post(&self, path: &str, body: Value) -> Answer {
        self.send(Method::POST, path, Some(body)).await
    }

    pub async fn put(&self, path: &str, body: Value) -> Answer {
        self.send(Method::PUT, path, Some(body)).await
    }

    pub async fn delete(&self, path: &str) -> Answer {
        self.send(Method::DELETE, path, None).await
    }

    /// Sends a form with one file in it, the way a browser would.
    pub async fn upload(&self, path: &str, name: &str, data: &[u8]) -> Answer {
        let mut request = form(path, &[], name, data);
        if let Some(token) = &self.token {
            let token = format!("Bearer {token}").parse().unwrap();
            request.headers_mut().insert(header::AUTHORIZATION, token);
        }
        read(self.raw(request).await).await
    }
}

/// A form as a browser would send it: some texts, then a file.
pub fn form(path: &str, texts: &[(&str, &str)], name: &str, data: &[u8]) -> Request<Body> {
    let mut body = Vec::new();
    for (field, text) in texts {
        let part =
            format!("--edge\r\nContent-Disposition: form-data; name=\"{field}\"\r\n\r\n{text}\r\n");
        body.extend_from_slice(part.as_bytes());
    }
    let file = format!(
        "--edge\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{name}\"\r\n\
         Content-Type: application/octet-stream\r\n\r\n"
    );
    body.extend_from_slice(file.as_bytes());
    body.extend_from_slice(data);
    body.extend_from_slice(b"\r\n--edge--\r\n");
    Request::post(path)
        .header(header::HOST, HOST)
        .header(header::CONTENT_TYPE, "multipart/form-data; boundary=edge")
        .body(Body::from(body))
        .unwrap()
}

pub async fn read(response: Response<Body>) -> Answer {
    Answer {
        status: response.status(),
        body: response
            .into_body()
            .collect()
            .await
            .unwrap()
            .to_bytes()
            .into(),
    }
}

pub fn assessment(title: &str) -> Value {
    json!({ "title": title, "goal": "", "scope": "Only build01.example.test." })
}

pub fn test(outcome: &str) -> Value {
    json!({
        "technique": "T1552.001",
        "tactic": "TA0006",
        "asset": "build01.example.test",
        "activity": "Searched deployment files for a planted test password.",
        "outcome": outcome,
        "seen": "",
        "at": "2026-12-29T08:15:00Z",
    })
}

/// Ticks everything that has to be done before tests can be logged.
pub async fn approve_scope(niteni: &Niteni, path: &str) {
    for stage in 0..2 {
        let stages = niteni.get(path).await.json()["stages"].clone();
        for check in stages[stage]["checks"].as_array().unwrap() {
            let check = format!("{path}/checks/{}", check["key"].as_str().unwrap());
            let answer = niteni
                .send(Method::PUT, &check, Some(json!({ "done": true })))
                .await;
            assert_eq!(answer.status, StatusCode::OK, "{check}");
        }
    }
}
