//! Importing and comparing scans.

use std::time::{Duration, Instant};

use niteni_core::{
    evidence::file_name,
    scan::{ChangeKind, SavedScan},
};
use niteni_store::{AssetFilter, Store, StoreError};

use crate::common::{asset, open};

const FIRST: &[u8] = include_bytes!("../../../core/tests/scans/first.xml");
const SECOND: &[u8] = include_bytes!("../../../core/tests/scans/second.xml");

fn import(store: &Store, name: &str, file: &[u8]) -> Result<SavedScan, StoreError> {
    store.import_scan(&file_name(name).unwrap(), file, true)
}

/// Why a file was refused.
fn refusal(result: Result<SavedScan, StoreError>) -> String {
    match result {
        Err(StoreError::Invalid(fields)) => fields[0].message.clone(),
        other => panic!("this should be refused: {other:?}"),
    }
}

#[test]
fn an_import_finds_known_assets_and_adds_the_others() {
    let (_dir, store) = open();
    let known = store
        .add_asset(&asset("WEB01.example.test", "Platform team"))
        .unwrap();
    let scan = import(&store, "first.xml", FIRST).unwrap();
    assert_eq!(scan.hosts[0].asset_id, Some(known.id));
    assert_eq!((scan.summary.hosts, scan.summary.tried), (4, 16));
    assert_eq!(scan.summary.open, 7);
    assert_eq!(scan.hints.len(), 3);

    let summary = store.asset_summary().unwrap();
    assert_eq!((summary.total, summary.needs_owner), (4, 3));
    let seen = store.last_seen(known.id).unwrap().unwrap();
    assert_eq!(seen.host.ports.len(), 3);
    assert_eq!(seen.host.ports[2].tls, ["TLS 1.0", "TLS 1.1", "TLS 1.2"]);
}

#[test]
fn assets_are_only_added_when_someone_wants_that() {
    let (_dir, store) = open();
    let name = file_name("first.xml").unwrap();
    let scan = store.import_scan(&name, FIRST, false).unwrap();
    assert!(scan.hosts.iter().all(|host| host.asset_id.is_none()));
    assert_eq!(store.asset_summary().unwrap().total, 0);

    // An asset that is added later still finds its scans.
    let added = store.add_asset(&asset("web01.example.test", "")).unwrap();
    assert!(store.last_seen(added.id).unwrap().is_some());
}

#[test]
fn the_original_file_is_kept_exactly() {
    let (_dir, store) = open();
    let id = import(&store, "first.xml", FIRST).unwrap().summary.id;
    assert_eq!(store.original_scan(id).unwrap(), FIRST);
}

#[test]
fn a_file_is_imported_once() {
    let (_dir, store) = open();
    import(&store, "first.xml", FIRST).unwrap();
    assert_eq!(
        refusal(import(&store, "copy.xml", FIRST)),
        "This file is here already, under the name first.xml."
    );
}

#[test]
fn a_broken_file_changes_nothing() {
    let (_dir, store) = open();
    for file in [&FIRST[..FIRST.len() - 40], b"not a scan"] {
        refusal(import(&store, "broken.xml", file));
    }
    assert!(store.scans().unwrap().is_empty());
    assert!(store.assets(&AssetFilter::default()).unwrap().is_empty());
}

#[test]
fn saved_scans_are_compared_like_the_files() {
    let (_dir, store) = open();
    let first = import(&store, "first.xml", FIRST).unwrap().summary.id;
    let second = import(&store, "second.xml", SECOND).unwrap().summary.id;
    let comparison = store.compare_scans(first, second).unwrap();
    let count = |kind| {
        let same = comparison.changes.iter().filter(|c| c.kind == kind);
        same.count()
    };
    assert_eq!(count(ChangeKind::New), 1);
    assert_eq!(count(ChangeKind::Changed), 1);
    assert_eq!(count(ChangeKind::Gone), 1);
    assert_eq!(count(ChangeKind::NotScanned), 2);
    assert_eq!(comparison.missing_hosts, ["old01.example.test"]);

    let newest_first: Vec<_> = store.scans().unwrap().iter().map(|scan| scan.id).collect();
    assert_eq!(newest_first, [second, first]);
}

#[test]
fn deleting_a_scan_keeps_the_assets() {
    let (_dir, store) = open();
    let id = import(&store, "first.xml", FIRST).unwrap().summary.id;
    store.delete_scan(id).unwrap();
    assert!(matches!(store.scan(id), Err(StoreError::NotFound)));
    assert_eq!(store.asset_summary().unwrap().total, 4);
}

#[test]
fn a_large_network_is_imported_quickly() {
    let hosts: String = (0..5_000)
        .map(|n| {
            format!(
                r#"<host><status state="up"/><address addr="10.0.{}.{}" addrtype="ipv4"/><ports>{}</ports></host>"#,
                n / 250,
                n % 250,
                [22, 80, 443].map(|port| format!(
                    r#"<port protocol="tcp" portid="{port}"><state state="open"/><service name="http" product="nginx" version="1.26"/></port>"#
                )).concat()
            )
        })
        .collect();
    let file = format!(
        r#"<nmaprun scanner="nmap" version="7.95"><scaninfo protocol="tcp" services="1-1000"/>{hosts}</nmaprun>"#
    );
    let (_dir, store) = open();
    let started = Instant::now();
    let scan = import(&store, "large.xml", file.as_bytes()).unwrap();
    assert_eq!(scan.summary.open, 15_000);
    // Generous on purpose: this catches a missing index, not a slow computer.
    assert!(started.elapsed() < Duration::from_secs(10));
}
