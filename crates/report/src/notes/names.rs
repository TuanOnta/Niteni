//! Names of the files, and links between them.

use std::collections::{HashMap, HashSet};

use super::text::plain;

/// Long names don't fit into every file system. This is in bytes.
const NAME_MAX: usize = 120;

/// Names that Windows keeps for itself, whatever comes after a dot.
const RESERVED: [&str; 22] = [
    "CON", "PRN", "AUX", "NUL", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8",
    "COM9", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9",
];

/// Where notes of one kind are.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub(super) enum Folder {
    Assessments,
    Findings,
    Detections,
    Queries,
    FollowUps,
    WorkLog,
    Lessons,
    Techniques,
}

impl Folder {
    pub(super) fn name(self) -> &'static str {
        match self {
            Self::Assessments => "Assessments",
            Self::Findings => "Findings",
            Self::Detections => "Detections",
            Self::Queries => "Queries",
            Self::FollowUps => "Follow-ups",
            Self::WorkLog => "Work log",
            Self::Lessons => "Lessons",
            Self::Techniques => "Techniques",
        }
    }
}

/// The file of every note, so that they can point to each other.
#[derive(Debug, Default)]
pub(super) struct Names {
    files: HashMap<(Folder, String), String>,
    used: HashSet<(Folder, String)>,
}

impl Names {
    /// Finds a file name for a record. The second one with the same name gets its number.
    pub(super) fn add(&mut self, folder: Folder, id: impl ToString, name: &str) {
        let id = id.to_string();
        let mut file = safe(name);
        // Windows and macOS see no difference between `Web` and `web`.
        while !self.used.insert((folder, file.to_lowercase())) {
            file = format!("{file} ({id})");
        }
        self.files.insert((folder, id), file);
    }

    /// The name of a file, without its ending.
    pub(super) fn file(&self, folder: Folder, id: impl ToString) -> Option<&str> {
        self.files
            .get(&(folder, id.to_string()))
            .map(String::as_str)
    }

    /// A link from one note to another. Without a note there, only the words are left.
    ///
    /// It is an ordinary link and not one with `[[`, so that every program follows it.
    pub(super) fn link(&self, folder: Folder, id: impl ToString, words: &str) -> String {
        match self.file(folder, id) {
            Some(file) => format!(
                "[{}](../{}/{}.md)",
                plain(words),
                encoded(folder.name()),
                encoded(file)
            ),
            None => plain(words),
        }
    }
}

/// Leaves out what a computer or Obsidian doesn't allow in the name of a file.
fn safe(name: &str) -> String {
    let mut safe = String::new();
    for c in name.chars() {
        // These can't be seen, and can make a name look like another one.
        if matches!(c, '\u{200B}'..='\u{200F}' | '\u{202A}'..='\u{202E}' | '\u{2060}'..='\u{206F}' | '\u{FEFF}')
        {
            continue;
        }
        let is_forbidden = c.is_control() || r#"\/:*?"<>|#^[]%"#.contains(c);
        let c = if is_forbidden || c.is_whitespace() {
            ' '
        } else {
            c
        };
        if safe.len() + c.len_utf8() > NAME_MAX {
            break;
        }
        if c != ' ' || !safe.ends_with(' ') {
            safe.push(c);
        }
    }
    let safe = safe.trim_matches([' ', '.']);
    let stem = safe.split('.').next().unwrap_or_default().trim_end();
    if safe.is_empty() {
        "Untitled".to_owned()
    } else if RESERVED.contains(&&*stem.to_uppercase()) {
        format!("Note {safe}")
    } else {
        safe.to_owned()
    }
}

/// Writes a name so that it can stand in a link.
fn encoded(name: &str) -> String {
    name.bytes().fold(String::new(), |mut link, byte| {
        match byte {
            b'a'..=b'z' | b'A'..=b'Z' | b'0'..=b'9' | b'-' | b'.' | b'_' => {
                link.push(char::from(byte));
            }
            _ => link.push_str(&format!("%{byte:02X}")),
        }
        link
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_name_works_on_every_computer() {
        for (name, expected) in [
            ("Password in a file", "Password in a file"),
            ("web01.example.test", "web01.example.test"),
            ("../../evil", "evil"),
            ("C:\\Windows\\x", "C Windows x"),
            ("What? [a|b] #1 ^2 50%", "What a b 1 2 50"),
            ("  .hidden. ", "hidden"),
            ("...", "Untitled"),
            ("", "Untitled"),
            ("con", "Note con"),
            ("NUL.txt", "Note NUL.txt"),
            ("Console", "Console"),
            ("a\u{202E}b\u{200B}c", "abc"),
            ("line\nbreak\ttab", "line break tab"),
            ("Prüfung für Büro", "Prüfung für Büro"),
        ] {
            assert_eq!(safe(name), expected, "{name:?}");
        }
        assert!(safe(&"ü".repeat(500)).len() <= NAME_MAX);
    }

    #[test]
    fn two_records_never_share_a_file() {
        let mut names = Names::default();
        for (id, name) in [(1, "Web"), (2, "web"), (3, "web (2)"), (4, "WEB")] {
            names.add(Folder::Queries, id, name);
        }
        names.add(Folder::Findings, 1, "Web");
        let file = |id: i64| names.file(Folder::Queries, id).unwrap();
        assert_eq!(file(1), "Web");
        assert_eq!(file(2), "web (2)");
        assert_eq!(file(3), "web (2) (3)");
        assert_eq!(file(4), "WEB (4)");
        assert_eq!(names.file(Folder::Findings, 1), Some("Web"));
    }

    #[test]
    fn a_link_only_points_to_a_note_that_exists() {
        let mut names = Names::default();
        names.add(Folder::FollowUps, 1, "Rina, the list (new)");
        assert_eq!(
            names.link(Folder::FollowUps, 1, "The [list]"),
            "[The \\[list\\]](../Follow-ups/Rina%2C%20the%20list%20%28new%29.md)"
        );
        assert_eq!(names.link(Folder::FollowUps, 2, "*Gone*"), "\\*Gone\\*");
    }
}
