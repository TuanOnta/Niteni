//! Writes the TypeScript copy of the API types.
//!
//! The web app uses that copy, so it stops compiling as soon as it disagrees
//! with the server. Commit the file together with the change that caused it.

#![allow(clippy::unwrap_used)]

use std::path::Path;

use niteni::api::*;
use ts_rs::{Config, TS};

/// Exports each type with everything that it uses.
macro_rules! export {
    ($config:expr, $($type:ty),+ $(,)?) => {
        $(<$type>::export_all($config).unwrap();)+
    };
}

#[test]
fn the_web_app_has_the_current_types() {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../web/src/api");
    let config = Config::new().with_out_dir(folder);
    export!(
        &config,
        Area,
        AskInput,
        Assessment,
        AssessmentInput,
        AssessmentSummary,
        AttemptInput,
        CheckInput,
        Comparison,
        Detection,
        DetectionInput,
        DoneInput,
        ErrorBody,
        Finding,
        FindingInput,
        FindingSummary,
        FollowUp,
        FollowUpInput,
        LearnMap,
        Lesson,
        LessonNoteInput,
        LessonSummary,
        Matrix,
        Name,
        NotesAbout,
        PassphraseInput,
        Query,
        QueryInput,
        Report,
        ReportInput,
        RolePath,
        SavedScan,
        ScanSummary,
        Secrets,
        SessionStarted,
        StageInput,
        StepInput,
        Template,
        TemplateInput,
        TestInput,
        TextInput,
        TickInput,
        Today,
        VaultStatus,
        WorkInput,
        WorkWeek,
        WriteUp,
        WriteUpInput,
    );
}
