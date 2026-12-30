//! Points at things in a scan that are worth a closer look.
//!
//! Only what the scan proves is listed here. That a port is open says nothing about
//! whether it should be, so that is left to people.

use std::collections::BTreeSet;

use serde::Serialize;
use ts_rs::TS;

use super::{Host, Port};

/// Services that send passwords as readable text.
const READABLE: [&str; 5] = ["telnet", "ftp", "login", "shell", "exec"];

/// Something that several hosts may have in common.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Hint {
    /// The write-up that explains it, from `content/write-ups`.
    pub write_up: &'static str,
    /// What was seen, in one line.
    pub text: &'static str,
    /// Where it was seen, for example `web01.example.test (443)`.
    pub places: Vec<String>,
    /// The hosts, by name.
    pub hosts: Vec<String>,
}

/// Something to look for on an open port.
struct Rule {
    write_up: &'static str,
    text: &'static str,
    applies: fn(&Port) -> bool,
}

const RULES: [Rule; 3] = [
    Rule {
        write_up: "old-tls-versions",
        text: "Old versions of TLS or SSL are still on",
        applies: |port| {
            let is_old = |version: &String| !matches!(&**version, "TLS 1.2" | "TLS 1.3");
            port.tls.iter().any(is_old)
        },
    },
    Rule {
        write_up: "weak-ciphers",
        text: "Weak ciphers are allowed",
        applies: |port| port.weakest.as_deref().is_some_and(|grade| grade > "B"),
    },
    Rule {
        write_up: "passwords-sent-unencrypted",
        text: "Telnet, FTP or remote login without encryption",
        applies: |port| READABLE.contains(&&*port.service),
    },
];

/// Goes through every open port of a scan.
pub fn hints(hosts: &[Host]) -> Vec<Hint> {
    RULES
        .iter()
        .filter_map(|rule| {
            let mut places = Vec::new();
            let mut names = BTreeSet::new();
            for host in hosts {
                for port in host.ports.iter().filter(|port| port.is_open()) {
                    if (rule.applies)(port) {
                        places.push(format!("{} ({})", host.label(), port.number));
                        names.insert(host.label().to_owned());
                    }
                }
            }
            (!places.is_empty()).then(|| Hint {
                write_up: rule.write_up,
                text: rule.text,
                places,
                hosts: names.into_iter().collect(),
            })
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::scan::read;

    #[test]
    fn only_what_the_scan_proves_is_listed() {
        let scan = read(include_bytes!("../../tests/scans/first.xml")).unwrap();
        let hints = hints(&scan.hosts);
        let found: Vec<_> = hints
            .iter()
            .map(|hint| (hint.write_up, &*hint.places))
            .collect();
        assert_eq!(
            found,
            [
                (
                    "old-tls-versions",
                    &["web01.example.test (443)".to_owned()][..]
                ),
                ("weak-ciphers", &["web01.example.test (443)".to_owned()][..]),
                (
                    "passwords-sent-unencrypted",
                    &["old01.example.test (23)".to_owned()][..]
                ),
            ]
        );
    }

    #[test]
    fn a_good_scan_gives_no_hint() {
        let scan = read(include_bytes!("../../tests/scans/second.xml")).unwrap();
        assert_eq!(hints(&scan.hosts), []);
    }
}
