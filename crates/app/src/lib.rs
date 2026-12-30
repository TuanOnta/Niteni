//! Niteni's local web server.
//!
//! It runs on the user's own computer, answers only that computer, and serves
//! both the API and the web app.

mod cli;
mod error;
mod guard;
mod routes;
mod state;
mod web;

pub use cli::{Cli, run};
pub use state::AppState;

use axum::{Router, middleware};

/// Everything the web app and the server say to each other.
///
/// `tests/types.rs` writes the TypeScript copy of these types.
pub mod api {
    pub use niteni_core::{
        assessment::{Assessment, AssessmentInput, AssessmentSummary},
        asset::{Asset, AssetInput, AssetNames, AssetSummary},
        attack::Matrix,
        cve::{AssetCve, Candidate, Cve, CveAssetInput, CveInput, CveSummary},
        detection::{Detection, DetectionInput},
        finding::{Finding, FindingInput, FindingSummary, StepInput},
        follow_up::{AskInput, FollowUp, FollowUpInput},
        lesson::{Area, AttemptInput, LearnMap, Lesson, LessonNoteInput, LessonSummary, RolePath},
        log::TestInput,
        query::{Query, QueryInput},
        report::{Report, Template, TemplateInput},
        scan::{Comparison, LastSeen, SavedScan, ScanSummary},
        secret::Secrets,
        today::Today,
        work_log::{WorkInput, WorkWeek},
        write_up::{WriteUp, WriteUpInput},
    };

    pub use niteni_report::Name;

    pub use crate::{
        error::ErrorBody,
        routes::{
            assessments::CheckInput,
            cves::{Exploited, RecordInput},
            detections::StageInput,
            learn::{DoneInput, TickInput},
            reports::ReportInput,
            text::TextInput,
            vault::{PassphraseInput, SessionStarted, VaultStatus},
        },
    };
}

/// Builds the whole app: API, web pages and the checks around them.
pub fn router(state: AppState) -> Router {
    Router::new()
        .nest("/api", routes::api())
        .fallback(web::page)
        .layer(middleware::from_fn_with_state(
            state.clone(),
            guard::only_our_own_page,
        ))
        .layer(middleware::map_response(guard::security_headers))
        .with_state(state)
}
