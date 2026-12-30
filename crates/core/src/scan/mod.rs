//! Port scans: what another tool found, read from its result file.
//!
//! Niteni never scans anything itself. It reads what nmap has written, compares two
//! results, and points at things that are worth a closer look.

mod compare;
mod hints;
mod nmap;

pub use compare::{Change, ChangeKind, Comparison, compare};
pub use hints::{Hint, hints};
pub use nmap::{NmapError, read};

use std::{convert::Infallible, fmt, str::FromStr};

use serde::Serialize;
use ts_rs::TS;

/// Everything Niteni needs from a scan.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Scan {
    /// The program and its version, for example `nmap 7.95`.
    pub scanner: String,
    /// How it was started.
    pub args: String,
    /// When it began, in UTC.
    pub started_at: Option<String>,
    /// When it ended, in UTC.
    pub finished_at: Option<String>,
    /// Which ports it looked at.
    pub ranges: Ranges,
    /// The hosts that answered.
    pub hosts: Vec<Host>,
    /// How many addresses were tried.
    pub tried: u32,
}

/// A host that answered.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Host {
    /// Its IP address.
    pub address: String,
    /// Its name, if the scan knew one.
    pub name: Option<String>,
    /// The asset it belongs to, if there is one.
    #[ts(type = "number | null")]
    pub asset_id: Option<i64>,
    /// Every port that the scan listed, in order.
    pub ports: Vec<Port>,
}

impl Host {
    /// What people call it: its name, or its address when it has none.
    pub fn label(&self) -> &str {
        self.name.as_deref().unwrap_or(&self.address)
    }
}

/// One port of a host.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Port {
    /// `tcp`, `udp` or `sctp`.
    pub protocol: String,
    /// Its number.
    pub number: u16,
    /// What the scanner said, for example `open` or `filtered`.
    pub state: String,
    /// The kind of service, for example `https`. May be empty.
    pub service: String,
    /// The program behind it with its version, for example `nginx 1.24.0`. Empty when
    /// the scan didn't ask.
    pub product: String,
    /// The versions of TLS it accepts, from the oldest to the newest. Empty when the
    /// scan didn't ask.
    pub tls: Vec<String>,
    /// How strong its weakest cipher is, from `A` to `F`, if the scan asked.
    pub weakest: Option<String>,
}

impl Port {
    /// True when something answers there.
    pub fn is_open(&self) -> bool {
        self.state == "open"
    }
}

/// The ports that a scan looked at. Without knowing them, nobody can say that a port is
/// closed: maybe the scan never looked.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Ranges(Vec<(String, Vec<(u16, u16)>)>);

impl Ranges {
    /// Adds ports in the way nmap writes them, for example `22,80,8000-8100`.
    pub(crate) fn add(&mut self, protocol: &str, services: &str) {
        let ranges = services
            .split(',')
            .filter_map(|part| {
                let (from, to) = part.split_once('-').unwrap_or((part, part));
                Some((from.trim().parse().ok()?, to.trim().parse().ok()?))
            })
            .collect();
        self.0.push((protocol.to_owned(), ranges));
    }

    /// True when the scan looked at this port.
    pub fn contain(&self, protocol: &str, port: u16) -> bool {
        self.0
            .iter()
            .filter(|(name, _)| name == protocol)
            .flat_map(|(_, ranges)| ranges)
            .any(|(from, to)| (*from..=*to).contains(&port))
    }

    /// How many ports the scan looked at.
    pub fn count(&self) -> u32 {
        self.0
            .iter()
            .flat_map(|(_, ranges)| ranges)
            .map(|(from, to)| u32::from(to.saturating_sub(*from)) + 1)
            .sum()
    }
}

impl fmt::Display for Ranges {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        for (index, (protocol, ranges)) in self.0.iter().enumerate() {
            let separator = if index == 0 { "" } else { " " };
            let ranges: Vec<_> = ranges
                .iter()
                .map(|(from, to)| match from == to {
                    true => from.to_string(),
                    false => format!("{from}-{to}"),
                })
                .collect();
            write!(f, "{separator}{protocol}:{}", ranges.join(","))?;
        }
        Ok(())
    }
}

/// The same way back. Parts that make no sense are left out.
impl FromStr for Ranges {
    type Err = Infallible;

    fn from_str(text: &str) -> Result<Self, Self::Err> {
        let mut ranges = Self::default();
        for (protocol, services) in text.split(' ').filter_map(|part| part.split_once(':')) {
            ranges.add(protocol, services);
        }
        Ok(ranges)
    }
}

/// A saved scan in a list.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct ScanSummary {
    /// Identifies the scan.
    #[ts(type = "number")]
    pub id: i64,
    /// The name of the file it came from.
    pub name: String,
    /// The program and its version.
    pub scanner: String,
    /// How it was started.
    pub args: String,
    /// When it began, in UTC.
    pub started_at: Option<String>,
    /// How many ports it looked at on each host.
    pub range: u32,
    /// How many hosts answered.
    pub hosts: u32,
    /// How many addresses were tried.
    pub tried: u32,
    /// How many open ports were found.
    pub open: u32,
    /// When it was imported, in UTC.
    pub imported_at: String,
}

/// A saved scan with everything in it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct SavedScan {
    /// What stands in the list.
    pub summary: ScanSummary,
    /// The checksum of the file it came from.
    pub sha256: String,
    /// Things that are worth a closer look.
    pub hints: Vec<Hint>,
    /// The hosts that answered.
    pub hosts: Vec<Host>,
}

/// What the newest scan says about one asset.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct LastSeen {
    /// The scan.
    pub scan: ScanSummary,
    /// The asset in it.
    pub host: Host,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ranges_know_what_was_looked_at() {
        let mut ranges = Ranges::default();
        ranges.add("tcp", "22,80,8000-8100");
        ranges.add("udp", "53");
        assert!(ranges.contain("tcp", 8050));
        assert!(!ranges.contain("tcp", 53));
        assert!(ranges.contain("udp", 53));
        assert_eq!(ranges.count(), 104);
        assert_eq!(ranges.to_string(), "tcp:22,80,8000-8100 udp:53");
        assert_eq!(ranges.to_string().parse(), Ok(ranges));
    }

    #[test]
    fn nothing_was_looked_at_when_nobody_knows() {
        assert!(!Ranges::default().contain("tcp", 80));
        assert_eq!("".parse(), Ok(Ranges::default()));
    }
}
