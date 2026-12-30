//! Niteni's encrypted database.
//!
//! One file holds everything, encrypted by SQLCipher with the user's
//! passphrase. This is the only crate that writes SQL.

mod assessments;
mod assets;
mod cves;
mod detections;
mod error;
mod evidence;
mod findings;
mod follow_ups;
mod learning;
mod migrate;
mod passphrase;
mod queries;
mod read;
mod reports;
mod scans;
mod settings;
mod vault;
mod work_log;

pub use assets::AssetFilter;
pub use error::StoreError;
pub use evidence::EvidenceOf;
pub use findings::FindingFilter;
pub use learning::Learned;
pub use passphrase::{PASSPHRASE_MIN, Passphrase};
pub use vault::{Store, Vault};
