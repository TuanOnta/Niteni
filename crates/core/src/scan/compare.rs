//! Compares two scans.
//!
//! The rule behind everything here: something is only gone when the second scan really
//! looked for it. A host or a port that it didn't look at is "not scanned", never
//! "fixed".

use std::collections::{BTreeSet, HashMap};

use serde::Serialize;
use ts_rs::TS;

use super::{Host, Port, Scan};

/// What happened to a port between two scans, in the order that lists use.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum ChangeKind {
    /// Open now. The first scan looked, and it wasn't open.
    New,
    /// Open in both, but something about it is different.
    Changed,
    /// Open now. The first scan didn't look there.
    FirstLook,
    /// It was open. The second scan looked, and it isn't any more.
    Gone,
    /// It was open. The second scan didn't look there, so nobody knows.
    NotScanned,
    /// Open in both, without a difference.
    Same,
}

/// One port in both scans.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Change {
    /// What happened.
    pub kind: ChangeKind,
    /// The name of the host, or its address.
    pub host: String,
    /// The asset it belongs to, if there is one.
    #[ts(type = "number | null")]
    pub asset_id: Option<i64>,
    /// The port with its protocol, for example `443/tcp`.
    pub port: String,
    /// What the first scan saw there. Empty when it wasn't open.
    pub before: String,
    /// What the second scan saw there. Empty when it wasn't open.
    pub after: String,
}

/// Everything that is different between two scans.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Comparison {
    /// Every port that was open in one of them.
    pub changes: Vec<Change>,
    /// Hosts that only answered the second scan.
    pub new_hosts: Vec<String>,
    /// Hosts that only answered the first scan. They may be off, or were not scanned.
    pub missing_hosts: Vec<String>,
}

/// Compares an older scan with a newer one.
pub fn compare(before: &Scan, after: &Scan) -> Comparison {
    let mut comparison = Comparison::default();
    let mut left: HashMap<usize, &Host> = after.hosts.iter().enumerate().collect();

    for old in &before.hosts {
        let new = find(old, &after.hosts);
        match new {
            Some((index, _)) => {
                left.remove(&index);
            }
            None => comparison.missing_hosts.push(old.label().to_owned()),
        }
        let new = new.map(|(_, host)| host);
        comparison
            .changes
            .extend(ports(Some(old), new, before, after));
    }
    for new in after
        .hosts
        .iter()
        .enumerate()
        .filter_map(|(index, _)| left.get(&index))
    {
        comparison.new_hosts.push(new.label().to_owned());
        comparison
            .changes
            .extend(ports(None, Some(new), before, after));
    }

    comparison.changes.sort_by_key(|change| change.kind);
    comparison
}

/// Finds the same host in the other scan: first by its address, then by its name,
/// because addresses can change.
fn find<'a>(host: &Host, others: &'a [Host]) -> Option<(usize, &'a Host)> {
    let position =
        |same: &dyn Fn(&Host) -> bool| others.iter().enumerate().find(|(_, other)| same(other));
    position(&|other| other.address == host.address)
        .or_else(|| position(&|other| host.name.is_some() && other.name == host.name))
}

fn ports(old: Option<&Host>, new: Option<&Host>, before: &Scan, after: &Scan) -> Vec<Change> {
    let numbers: BTreeSet<_> = [old, new]
        .into_iter()
        .flatten()
        .flat_map(|host| &host.ports)
        .filter(|port| port.is_open())
        .map(|port| (port.number, &*port.protocol))
        .collect();
    let host = new.or(old).map(Host::label).unwrap_or_default();
    let asset_id = new.or(old).and_then(|host| host.asset_id);

    numbers
        .into_iter()
        .map(|(number, protocol)| {
            let open = |host: Option<&'_ Host>| -> Option<Port> {
                let ports = host.map(|host| host.ports.iter()).into_iter().flatten();
                ports
                    .filter(|port| port.is_open())
                    .find(|port| port.number == number && port.protocol == protocol)
                    .cloned()
            };
            let looked = |host: Option<&Host>, scan: &Scan| {
                host.is_some() && scan.ranges.contain(protocol, number)
            };
            let kind = match (open(old), open(new)) {
                (Some(old), Some(new)) if differs(&old, &new) => ChangeKind::Changed,
                (Some(_), Some(_)) => ChangeKind::Same,
                (None, _) if looked(old, before) => ChangeKind::New,
                (None, _) => ChangeKind::FirstLook,
                (Some(_), None) if looked(new, after) => ChangeKind::Gone,
                (Some(_), None) => ChangeKind::NotScanned,
            };
            Change {
                kind,
                host: host.to_owned(),
                asset_id,
                port: format!("{number}/{protocol}"),
                before: open(old).as_ref().map(describe).unwrap_or_default(),
                after: open(new).as_ref().map(describe).unwrap_or_default(),
            }
        })
        .collect()
}

/// Only what both scans asked about can be different. When one of them didn't look for
/// versions, nothing is known about a change.
fn differs(old: &Port, new: &Port) -> bool {
    let both = |a: &str, b: &str| !a.is_empty() && !b.is_empty() && a != b;
    both(&old.service, &new.service)
        || both(&old.product, &new.product)
        || (!old.tls.is_empty() && !new.tls.is_empty() && old.tls != new.tls)
}

/// One line about an open port, for example `https, nginx 1.18.0, TLS 1.2, 1.3`.
fn describe(port: &Port) -> String {
    let service = match &*port.service {
        "" => "open",
        service => service,
    };
    let mut parts = vec![service.to_owned()];
    if !port.product.is_empty() {
        parts.push(port.product.clone());
    }
    parts.extend(port.tls.iter().cloned());
    parts.join(", ")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::scan::read;

    const FIRST: &[u8] = include_bytes!("../../tests/scans/first.xml");
    const SECOND: &[u8] = include_bytes!("../../tests/scans/second.xml");

    #[test]
    fn two_samples_give_exactly_the_known_differences() {
        let comparison = compare(&read(FIRST).unwrap(), &read(SECOND).unwrap());
        let changes: Vec<_> = comparison
            .changes
            .iter()
            .map(|change| (change.kind, &*change.host, &*change.port))
            .collect();
        assert_eq!(
            changes,
            [
                (ChangeKind::New, "web01.example.test", "8080/tcp"),
                (ChangeKind::Changed, "web01.example.test", "443/tcp"),
                (ChangeKind::FirstLook, "new01.example.test", "22/tcp"),
                (ChangeKind::Gone, "web01.example.test", "80/tcp"),
                (ChangeKind::NotScanned, "db01.example.test", "9100/tcp"),
                (ChangeKind::NotScanned, "old01.example.test", "23/tcp"),
                (ChangeKind::Same, "web01.example.test", "22/tcp"),
                (ChangeKind::Same, "db01.example.test", "22/tcp"),
                (ChangeKind::Same, "192.0.2.7", "445/tcp"),
            ]
        );
        assert_eq!(comparison.new_hosts, ["new01.example.test"]);
        assert_eq!(comparison.missing_hosts, ["old01.example.test"]);

        let https = &comparison.changes[1];
        assert_eq!(
            https.before,
            "https, nginx 1.18.0, TLS 1.0, TLS 1.1, TLS 1.2"
        );
        assert_eq!(https.after, "https, nginx 1.26.2, TLS 1.2, TLS 1.3");
    }

    #[test]
    fn a_missing_host_is_never_fixed() {
        let first = read(FIRST).unwrap();
        let empty = Scan {
            ranges: first.ranges.clone(),
            ..Scan::default()
        };
        let comparison = compare(&first, &empty);
        assert!(
            comparison
                .changes
                .iter()
                .all(|change| change.kind == ChangeKind::NotScanned)
        );
        assert_eq!(comparison.missing_hosts.len(), first.hosts.len());
    }

    #[test]
    fn the_same_scan_twice_shows_no_difference() {
        let scan = read(FIRST).unwrap();
        let comparison = compare(&scan, &scan);
        assert!(
            comparison
                .changes
                .iter()
                .all(|change| change.kind == ChangeKind::Same)
        );
    }

    #[test]
    fn a_scan_that_did_not_ask_for_versions_shows_no_change() {
        let first = read(FIRST).unwrap();
        let mut simple = first.clone();
        for port in simple.hosts.iter_mut().flat_map(|host| &mut host.ports) {
            port.product = String::new();
            port.tls = Vec::new();
        }
        let comparison = compare(&first, &simple);
        assert!(
            comparison
                .changes
                .iter()
                .all(|change| change.kind == ChangeKind::Same)
        );
    }

    #[test]
    fn a_host_with_a_new_address_is_found_by_its_name() {
        let first = read(FIRST).unwrap();
        let mut moved = first.clone();
        moved.hosts[0].address = "192.0.2.99".to_owned();
        assert!(compare(&first, &moved).missing_hosts.is_empty());
    }
}
