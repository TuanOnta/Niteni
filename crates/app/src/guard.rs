//! Keeps other websites away from a server that runs on the user's computer.
//!
//! Any page open in the browser can send requests to 127.0.0.1. These checks
//! make sure only Niteni's own page gets an answer. See `docs/security.md`.

use axum::{
    extract::{Request, State},
    http::{
        HeaderMap, HeaderName, HeaderValue,
        header::{
            CACHE_CONTROL, CONTENT_SECURITY_POLICY, HOST, ORIGIN, REFERRER_POLICY,
            X_CONTENT_TYPE_OPTIONS,
        },
    },
    middleware::Next,
    response::{IntoResponse, Response},
};

use crate::{AppState, error::ApiError};

/// Scripts, styles, fonts and requests may only come from Niteni itself.
const CSP: &str = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; \
    img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; \
    frame-ancestors 'none'";

/// Refuses requests that weren't made by Niteni's own page.
pub(crate) async fn only_our_own_page(
    State(state): State<AppState>,
    request: Request,
    next: Next,
) -> Response {
    let headers = request.headers();

    // A hostile domain can point itself at 127.0.0.1 (DNS rebinding). The
    // browser would then treat it as the same site, but the name gives it away.
    let Some(host) = text(headers, &HOST).filter(|host| state.is_own_host(host)) else {
        return ApiError::NotOurPage.into_response();
    };

    if request.uri().path().starts_with("/api") {
        let own_origin = format!("http://{host}");
        let foreign_origin = headers.contains_key(ORIGIN)
            && text(headers, &ORIGIN).is_none_or(|origin| origin != own_origin);
        let foreign_site = headers.contains_key("sec-fetch-site")
            && !matches!(
                text(headers, &HeaderName::from_static("sec-fetch-site")),
                Some("same-origin" | "none")
            );
        if foreign_origin || foreign_site {
            return ApiError::NotOurPage.into_response();
        }
    }

    next.run(request).await
}

fn text<'a>(headers: &'a HeaderMap, name: &HeaderName) -> Option<&'a str> {
    headers.get(name)?.to_str().ok()
}

/// Adds the browser protections to every answer.
pub(crate) async fn security_headers(mut response: Response) -> Response {
    let headers = response.headers_mut();
    let mut set = |name: HeaderName, value: &'static str| {
        headers.insert(name, HeaderValue::from_static(value));
    };
    set(CONTENT_SECURITY_POLICY, CSP);
    set(X_CONTENT_TYPE_OPTIONS, "nosniff");
    set(REFERRER_POLICY, "no-referrer");
    set(
        HeaderName::from_static("cross-origin-opener-policy"),
        "same-origin",
    );
    set(
        HeaderName::from_static("cross-origin-resource-policy"),
        "same-origin",
    );
    // Findings must not stay behind in the browser's cache. Pages that are safe
    // to cache set their own value.
    if !headers.contains_key(CACHE_CONTROL) {
        headers.insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    }
    response
}
