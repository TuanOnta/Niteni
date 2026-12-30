//! Finds text that looks like a password, a key or an ID number.
//!
//! Notes should say where a secret is kept, never the secret itself. This only warns:
//! it can't find everything, and sometimes it is wrong.

use std::{ops::Range, sync::LazyLock};

use jiff::civil::Date;
use regex::Regex;
use serde::Serialize;
use ts_rs::TS;

/// What something looks like.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum SecretKind {
    /// A password or a passphrase.
    Password,
    /// A key or a token for a service.
    Key,
    /// The number of a payment card.
    Card,
    /// A number that identifies a person.
    Person,
}

impl SecretKind {
    /// How a sentence names it.
    pub fn as_text(self) -> &'static str {
        match self {
            Self::Password => "a password",
            Self::Key => "a key or token",
            Self::Card => "a card number",
            Self::Person => "an ID number",
        }
    }

    fn mask(self) -> &'static str {
        match self {
            Self::Password => "[password hidden]",
            Self::Key => "[key hidden]",
            Self::Card => "[card number hidden]",
            Self::Person => "[ID number hidden]",
        }
    }
}

/// Rules out what only looks similar.
type Confirm = fn(&str) -> bool;

/// One pattern. The part that has to be hidden is in the group called `secret`.
struct Pattern {
    kind: SecretKind,
    regex: Regex,
    confirm: Confirm,
}

static PATTERNS: LazyLock<Vec<Pattern>> = LazyLock::new(|| {
    use SecretKind::{Card, Key, Password, Person};
    let always: Confirm = |_| true;
    let patterns: [(SecretKind, &str, Confirm); 13] = [
        (
            Key,
            r"(?s)(?<secret>-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----.*?(?:-----END [A-Z ]*-----|$))",
            always,
        ),
        // Services give their keys a beginning that is easy to recognise.
        (Key, r"\b(?<secret>(?:AKIA|ASIA)[0-9A-Z]{16})\b", always),
        (Key, r"\b(?<secret>gh[pousr]_[0-9A-Za-z]{36,})\b", always),
        (Key, r"\b(?<secret>github_pat_[0-9A-Za-z_]{40,})\b", always),
        (Key, r"\b(?<secret>glpat-[0-9A-Za-z_-]{20,})", always),
        (Key, r"\b(?<secret>xox[abeoprs]-[0-9A-Za-z-]{10,})", always),
        (Key, r"\b(?<secret>AIza[0-9A-Za-z_-]{35})", always),
        (Key, r"\b(?<secret>[sr]k_live_[0-9A-Za-z]{16,})\b", always),
        (
            Key,
            r"\b(?<secret>eyJ[0-9A-Za-z_-]{8,}\.[0-9A-Za-z_-]{8,}\.[0-9A-Za-z_-]{8,})",
            always,
        ),
        (Password, r"://[^/\s:@]+:(?<secret>[^/\s@]+)@", is_real),
        // Windows writes down password hashes in pairs.
        (
            Password,
            r"\b(?<secret>[0-9a-fA-F]{32}:[0-9a-fA-F]{32})\b",
            always,
        ),
        (Card, r"\b(?<secret>\d(?:[ -]?\d){12,18})\b", is_card),
        (
            Person,
            r"\b(?<secret>\d{16}|\d{3}-\d{2}-\d{4})\b",
            is_person,
        ),
    ];
    let assigned = concat!(
        r"(?i)(?:\w*(?:password|passwd|passphrase)|",
        r"(?:\b|[_.-])(?:pass|passcode|pwd|secret|token|api[ _-]?key|kata sandi))",
        r#"["']?\s*"#
    );
    let value = r#"["']?(?<secret>[^\s"',;]{4,})"#;
    patterns
        .into_iter()
        .map(|(kind, pattern, confirm)| (kind, pattern.to_owned(), confirm))
        .chain([
            (
                Password,
                format!("{assigned}={{1,2}}\\s*{value}"),
                is_real as Confirm,
            ),
            // After a colon there is often an ordinary word, as in "Password: required".
            (Password, format!("{assigned}:\\s*{value}"), is_unusual),
        ])
        .filter_map(|(kind, pattern, confirm)| {
            Some(Pattern {
                kind,
                regex: Regex::new(&pattern).ok()?,
                confirm,
            })
        })
        .collect()
});

/// What was found in a text.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Secrets {
    /// What it looks like, in words. Empty when nothing was found.
    pub found: Vec<&'static str>,
    /// The same text, with everything that was found hidden.
    pub masked: String,
}

/// Looks for secrets in a text.
pub fn find(text: &str) -> Secrets {
    let spots = spots(text);
    let mut masked = String::with_capacity(text.len());
    let mut end = 0;
    for (range, kind) in &spots {
        masked.push_str(&text[end..range.start]);
        masked.push_str(kind.mask());
        end = range.end;
    }
    masked.push_str(&text[end..]);

    let mut kinds: Vec<_> = spots.into_iter().map(|(_, kind)| kind).collect();
    kinds.sort();
    kinds.dedup();
    Secrets {
        found: kinds.into_iter().map(SecretKind::as_text).collect(),
        masked,
    }
}

/// Where the secrets are, in order, without any that overlap.
fn spots(text: &str) -> Vec<(Range<usize>, SecretKind)> {
    let mut spots: Vec<(Range<usize>, SecretKind)> = PATTERNS
        .iter()
        .flat_map(|pattern| {
            pattern
                .regex
                .captures_iter(text)
                .filter_map(|found| found.name("secret"))
                .filter(|secret| (pattern.confirm)(secret.as_str()))
                .map(|secret| (secret.range(), pattern.kind))
        })
        .collect();
    spots.sort_by_key(|(range, _)| range.start);
    let mut end = 0;
    spots.retain(|(range, _)| {
        let new = range.start >= end;
        if new {
            end = range.end;
        }
        new
    });
    spots
}

/// False for a gap that someone still has to fill in, or that is hidden already.
fn is_real(value: &str) -> bool {
    !value.starts_with(['[', '<', '*', '$', '{', '(', '%', '•'])
        && !value.to_lowercase().chars().all(|c| c == 'x' || c == '.')
}

/// True for something that isn't an ordinary word.
fn is_unusual(value: &str) -> bool {
    let value = value.trim_end_matches(['.', ')', '!', '?']);
    is_real(value) && value.chars().any(|c| !c.is_alphabetic() && c != '-')
}

fn digits(value: &str) -> Vec<u32> {
    value.chars().filter_map(|c| c.to_digit(10)).collect()
}

/// Card numbers contain a check digit, so most other long numbers don't fit.
fn is_card(value: &str) -> bool {
    let digits = digits(value);
    let sum: u32 = digits
        .iter()
        .rev()
        .enumerate()
        .map(|(index, digit)| match (index % 2, digit * 2) {
            (0, _) => *digit,
            (_, double) if double > 9 => double - 9,
            (_, double) => double,
        })
        .sum();
    (3..=6).contains(&digits[0]) && sum.is_multiple_of(10)
}

/// An Indonesian NIK has the day of birth in the middle, with 40 added for women. A
/// number in the American style is recognised by its dashes.
fn is_person(value: &str) -> bool {
    if value.contains('-') {
        return !value.starts_with("000") && !value.starts_with('9');
    }
    let digits = digits(value);
    if digits.len() != 16 || digits[0] == 0 {
        return false;
    }
    let pair = |at: usize| (digits[at] * 10 + digits[at + 1]) as i8;
    let day = if pair(6) > 40 { pair(6) - 40 } else { pair(6) };
    Date::new(2000 + i16::from(pair(10)), pair(8), day).is_ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn found(text: &str) -> Vec<&'static str> {
        find(text).found
    }

    #[test]
    fn every_pattern_is_valid() {
        assert_eq!(PATTERNS.len(), 15);
    }

    #[test]
    fn passwords_are_noticed_and_hidden() {
        for (text, masked) in [
            (
                "Found password=changeme in app.conf",
                "Found password=[password hidden] in app.conf",
            ),
            (
                "DB_PASSWORD: 'Winter2026!'",
                "DB_PASSWORD: '[password hidden]'",
            ),
            (
                "postgres://app:s3cret@db01.example.test/app",
                "postgres://app:[password hidden]@db01.example.test/app",
            ),
            ("api_key == abcd1234", "api_key == [password hidden]"),
        ] {
            let secrets = find(text);
            assert_eq!(secrets.masked, masked);
            assert_eq!(secrets.found, ["a password"]);
            assert!(
                found(&secrets.masked).is_empty(),
                "hiding it once is enough"
            );
        }
    }

    #[test]
    fn keys_are_noticed() {
        for key in [
            // Made up, or taken from the documentation of the service.
            "AKIAIOSFODNN7EXAMPLE",
            &format!("ghp_{}", "a1B2".repeat(9)),
            "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJleGFtcGxlIn0.c2lnbmF0dXJlLWV4YW1wbGU",
            "-----BEGIN OPENSSH PRIVATE KEY-----\nabc\n-----END OPENSSH PRIVATE KEY-----",
            "-----BEGIN PRIVATE KEY-----\ncut off",
        ] {
            assert_eq!(found(&format!("See {key}")), ["a key or token"], "{key}");
        }
    }

    #[test]
    fn numbers_of_people_and_cards_are_noticed() {
        // Invented: 17 August 1990, and the same day for a woman.
        assert_eq!(found("NIK 3273011708900001"), ["an ID number"]);
        assert_eq!(found("NIK 3273015708900002"), ["an ID number"]);
        assert_eq!(found("SSN 123-45-6789"), ["an ID number"]);
        // A number that card companies publish for tests.
        assert_eq!(found("4111 1111 1111 1111"), ["a card number"]);
    }

    #[test]
    fn ordinary_text_gives_no_warning() {
        for text in [
            "",
            "The password is visible to everyone.",
            "Password: required",
            "Password: must be changed",
            "password=<your password>",
            "password=********",
            "token=$TOKEN",
            "Took 1700000000000 ms",
            "2026-12-29 08:15, 10.0.0.12 to 10.0.0.13, port 443",
            "CVE-2021-44228 and T1552.001",
            "SHA-256 ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
            "https://example.test/a?b=c",
        ] {
            assert_eq!(found(text), [""; 0], "{text}");
            assert_eq!(find(text).masked, text);
        }
    }

    #[test]
    fn everything_that_is_found_is_hidden() {
        let secrets = find("password=abcd1234 and AKIAIOSFODNN7EXAMPLE, ünïcode, pwd=efgh5678");
        assert_eq!(
            secrets.masked,
            "password=[password hidden] and [key hidden], ünïcode, pwd=[password hidden]"
        );
        assert_eq!(secrets.found, ["a password", "a key or token"]);
    }
}
