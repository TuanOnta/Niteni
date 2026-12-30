//! Evidence: files that prove a finding or a test, such as screenshots and logs.
//!
//! They are saved inside the encrypted database. A checksum shows whether a copy that
//! was given to someone else is still the same.

use std::fmt::Write as _;

use serde::Serialize;
use sha2::{Digest, Sha256};
use ts_rs::TS;

use crate::{
    Checked, FieldError,
    field::{Form, named},
};

/// The largest file that can be added.
pub const EVIDENCE_MAX: usize = 50 * 1024 * 1024;

/// Text files up to this size can be read inside Niteni.
const READABLE_MAX: usize = 1024 * 1024;

const NAME_MAX: usize = 200;

/// How a file can be shown.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum FileKind {
    /// A picture that browsers can show.
    Picture,
    /// Text that can be read as it is.
    Text,
    /// Anything else. It can only be downloaded.
    Other,
}

named!(FileKind {
    Picture = "picture",
    Text = "text",
    Other = "other",
});

impl FileKind {
    /// Looks at what is in a file. Its name is never trusted.
    pub fn of(data: &[u8]) -> Self {
        match media_type(data) {
            "application/octet-stream" => Self::Other,
            "text/plain; charset=utf-8" => Self::Text,
            _ => Self::Picture,
        }
    }
}

/// What browsers need to know to show a file. Only pictures and plain text are ever
/// shown, so a file can't run anything.
pub fn media_type(data: &[u8]) -> &'static str {
    if data.starts_with(b"\x89PNG\r\n\x1a\n") {
        "image/png"
    } else if data.starts_with(b"\xff\xd8\xff") {
        "image/jpeg"
    } else if data.starts_with(b"GIF87a") || data.starts_with(b"GIF89a") {
        "image/gif"
    } else if data.starts_with(b"RIFF") && data.get(8..12) == Some(b"WEBP") {
        "image/webp"
    } else if data.len() <= READABLE_MAX
        && std::str::from_utf8(data).is_ok_and(|text| !text.contains('\0'))
    {
        "text/plain; charset=utf-8"
    } else {
        "application/octet-stream"
    }
}

/// Cleans the name of a file. Only the last part of a path is kept.
pub fn file_name(name: &str) -> Result<Checked<String>, Vec<FieldError>> {
    let mut form = Form::default();
    let last = name.rsplit(['/', '\\']).next().unwrap_or_default();
    let last = form.line("file", last, NAME_MAX);
    let last = form.needed("file", last, "Choose a file.");
    form.done(last)
}

/// The SHA-256 checksum of a file, written the usual way.
pub fn checksum(data: &[u8]) -> String {
    Sha256::digest(data)
        .iter()
        .fold(String::new(), |mut text, byte| {
            let _ = write!(text, "{byte:02x}");
            text
        })
}

/// A saved file, without its content.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Evidence {
    /// Identifies the file.
    #[ts(type = "number")]
    pub id: i64,
    /// Its name, for example `login-page.png`.
    pub name: String,
    /// How it can be shown.
    pub kind: FileKind,
    /// Its size in bytes.
    #[ts(type = "number")]
    pub size: i64,
    /// Its SHA-256 checksum.
    pub sha256: String,
    /// When it was added, in UTC.
    pub added_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_file_is_judged_by_its_content() {
        assert_eq!(
            FileKind::of(b"\x89PNG\r\n\x1a\n and so on"),
            FileKind::Picture
        );
        assert_eq!(FileKind::of(b"RIFF\0\0\0\0WEBPVP8 "), FileKind::Picture);
        assert_eq!(FileKind::of("Grüße".as_bytes()), FileKind::Text);
        assert_eq!(FileKind::of(b"MZ\0\x01"), FileKind::Other);
        assert_eq!(
            FileKind::of(b"<svg onload=alert(1)>"),
            FileKind::Text,
            "a drawing that can run code is only shown as text"
        );
    }

    #[test]
    fn a_name_never_keeps_its_folder() {
        assert_eq!(*file_name("../../etc/passwd").unwrap(), "passwd");
        assert_eq!(*file_name(r"C:\Users\rina\proof.png").unwrap(), "proof.png");
        assert!(file_name("folder/").is_err());
    }

    #[test]
    fn checksums_match_the_known_ones() {
        // From the examples that NIST publishes for SHA-256.
        assert_eq!(
            checksum(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }
}
