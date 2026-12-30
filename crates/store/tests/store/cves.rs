//! Vulnerabilities, their assets and CISA's list.

use niteni_core::{
    asset::{AssetInput, AssetNames, Exposure},
    cve::{AssetState, CveAssetInput, CveInput, Exploitation, Urgency, read_kev, read_record},
    evidence::file_name,
};
use niteni_store::{Store, StoreError};

use crate::common::{asset, finding, open};

const RECORD: &str = include_str!("../../../core/tests/cves/CVE-2099-10001.json");
const KEV: &[u8] = include_bytes!("../../../core/tests/cves/kev.json");
const SCAN: &[u8] = include_bytes!("../../../core/tests/scans/first.xml");

fn add(store: &Store, name: &str) -> i64 {
    let mut input: CveInput = read_record(RECORD).unwrap();
    input.name = name.to_owned();
    input.exploitation = Exploitation::Unknown;
    input.kev_added = String::new();
    store.add_cve(&input.check().unwrap()).unwrap().id
}

fn names(names: &[&str]) -> Vec<niteni_core::Checked<String>> {
    let assets = names.iter().map(|name| (*name).to_owned()).collect();
    AssetNames { assets }.check().unwrap()
}

fn found(asset: i64, state: AssetState) -> niteni_core::Checked<CveAssetInput> {
    CveAssetInput {
        assets: vec![asset],
        state,
        note: "Version 1.4.3 is installed.".to_owned(),
    }
    .check()
    .unwrap()
}

#[test]
fn a_vulnerability_is_added_once() {
    let (_dir, store) = open();
    let id = add(&store, "CVE-2099-10001");
    let saved = store.cve(id).unwrap();
    assert_eq!(saved.score, Some(7.5));
    assert_eq!(saved.advice.urgency, Urgency::Unknown);
    let again = read_record(RECORD).unwrap().check().unwrap();
    assert!(matches!(
        store.add_cve(&again),
        Err(StoreError::DuplicateCve)
    ));
}

#[test]
fn assets_are_linked_checked_and_counted() {
    let (_dir, store) = open();
    let id = add(&store, "CVE-2099-10001");
    let exposed = AssetInput {
        exposure: Exposure::Internet,
        ..(*asset("web01", "Platform team")).clone()
    };
    store.add_asset(&exposed.check().unwrap()).unwrap();

    let linked = store.link_assets(id, &names(&["WEB01", "db01"])).unwrap();
    let order: Vec<_> = linked.assets.iter().map(|one| &*one.asset.name).collect();
    assert_eq!(order, ["db01", "web01"]);
    assert_eq!(linked.advice.urgency, Urgency::Soon);
    assert_eq!(store.cves("").unwrap()[0].unchecked, 2);

    let (db, web) = (linked.assets[0].asset.id, linked.assets[1].asset.id);
    let affected = store
        .set_cve_assets(id, &found(web, AssetState::Affected))
        .unwrap();
    assert_eq!(
        affected.assets[0].asset.name, "web01",
        "affected ones first"
    );
    store
        .set_cve_assets(id, &found(web, AssetState::Fixed))
        .unwrap();
    let done = store
        .set_cve_assets(id, &found(db, AssetState::Unaffected))
        .unwrap();
    assert_eq!(done.advice.urgency, Urgency::Nothing);

    let of_asset = store.cves_of_asset(db).unwrap();
    assert_eq!(of_asset[0].cve.name, "CVE-2099-10001");
    assert_eq!(of_asset[0].state, AssetState::Unaffected);

    // Linking again doesn't throw away what is known.
    let again = store.link_assets(id, &names(&["web01"])).unwrap();
    assert_eq!(again.advice.urgency, Urgency::Nothing);
    assert_eq!(store.unlink_asset(id, db).unwrap().assets.len(), 1);
    assert!(matches!(
        store.set_cve_assets(id, &found(db, AssetState::Affected)),
        Err(StoreError::NotFound)
    ));
}

#[test]
fn a_scan_suggests_assets_that_run_the_product() {
    let (_dir, store) = open();
    let id = add(&store, "CVE-2099-10001");
    let name = file_name("first.xml").unwrap();
    store.import_scan(&name, SCAN, true).unwrap();

    let candidates = store.candidates(id, "NGINX").unwrap();
    assert_eq!(candidates.len(), 1);
    assert_eq!(
        candidates[0].seen,
        "nginx 1.18.0 on 80/tcp, nginx 1.18.0 on 443/tcp"
    );
    store
        .link_assets(id, &names(&[&candidates[0].asset.name]))
        .unwrap();
    assert!(store.candidates(id, "nginx").unwrap().is_empty());
    assert!(store.candidates(id, " ").unwrap().is_empty());
}

#[test]
fn the_list_of_cisa_marks_what_attackers_use() {
    let (_dir, store) = open();
    let before = add(&store, "CVE-2099-10001");
    assert_eq!(store.kev_status().unwrap(), None);
    let status = store.import_kev(&read_kev(KEV).unwrap()).unwrap();
    assert_eq!((&*status.version, status.count), ("2099.02.03", 2));

    let marked = store.cve(before).unwrap();
    assert_eq!(marked.exploitation, Exploitation::Active);
    assert_eq!(marked.kev_added.as_deref(), Some("2099-02-03"));
    // One that is added later is marked too.
    let later = store.cve(add(&store, "CVE-2099-10007")).unwrap();
    assert_eq!(later.exploitation, Exploitation::Active);
    let other = store.cve(add(&store, "CVE-2099-10009")).unwrap();
    assert_eq!(other.exploitation, Exploitation::Unknown);
}

#[test]
fn findings_are_found_by_the_exact_name() {
    let (_dir, store) = open();
    let id = add(&store, "CVE-2099-1000");
    for title in [
        "CVE-2099-1000 in the web server",
        "CVE-2099-10001 elsewhere",
    ] {
        store
            .add_finding(&finding(title, &["web01"]).check().unwrap())
            .unwrap();
    }
    let findings = store.cve(id).unwrap().findings;
    assert_eq!(findings.len(), 1);
    assert_eq!(findings[0].name, "CVE-2099-1000 in the web server");
}

#[test]
fn the_most_urgent_comes_first() {
    let (_dir, store) = open();
    let quiet = add(&store, "CVE-2099-10005");
    let urgent = add(&store, "CVE-2099-10001");
    store.link_assets(quiet, &names(&["web01"])).unwrap();
    store.link_assets(urgent, &names(&["web01"])).unwrap();
    store.import_kev(&read_kev(KEV).unwrap()).unwrap();
    let order: Vec<_> = store.cves("").unwrap().iter().map(|cve| cve.id).collect();
    assert_eq!(order, [urgent, quiet]);
    assert_eq!(store.cves("10005").unwrap().len(), 1);
}
