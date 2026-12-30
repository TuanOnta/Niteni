//! Another record, mentioned by its name.

use serde::Serialize;
use ts_rs::TS;

/// Enough of another record to show it and to open it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Mention {
    /// Identifies the record.
    #[ts(type = "number")]
    pub id: i64,
    /// What people call it.
    pub name: String,
}
