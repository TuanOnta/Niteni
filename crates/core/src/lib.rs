//! Niteni's rules and data types.
//!
//! Nothing here touches a database, a file or the network, so every rule can be
//! tested on its own. If a rule decides how the app behaves, it belongs here.

pub mod assessment;
mod asset;
pub mod attack;
mod attention;
mod blocked;
pub mod coverage;
pub mod detection;
pub mod evidence;
mod field;
pub mod film;
pub mod finding;
pub mod follow_up;
pub mod lesson;
pub mod log;
mod mention;
pub mod notes;
pub mod prose;
pub mod query;
pub mod report;
pub mod scan;
pub mod secret;
pub mod stage;
mod text;
pub mod today;
pub mod work_log;
pub mod write_up;

pub use attention::Attention;
pub use blocked::Blocked;
pub use field::{Checked, FieldError, UnknownValue};
pub use jiff::civil::Date;
pub use mention::Mention;
