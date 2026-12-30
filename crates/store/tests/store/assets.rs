//! Saving, finding and changing assets, and their link with the test log.

use std::time::{Duration, Instant};

use niteni_core::log::Outcome;
use niteni_store::{AssetFilter, Store, StoreError};

use crate::common::{approved, asset, open, refusal, test};

fn names(store: &Store, search: &str) -> Vec<String> {
    let filter = AssetFilter {
        search: search.to_owned(),
        ..AssetFilter::default()
    };
    let found = store.assets(&filter).unwrap();
    found.into_iter().map(|asset| asset.name).collect()
}

/// Logs a test on an asset, in an assessment of its own.
fn test_on(store: &Store, asset: &str) -> i64 {
    let assessment = approved(store, &format!("Tests on {asset}"));
    let input = test(asset, 8, Outcome::Missed);
    store.add_test(assessment, &input).unwrap().tests[0].id
}

#[test]
fn an_asset_counts_as_unowned_until_it_has_an_owner() {
    let (_dir, store) = open();
    let saved = store.add_asset(&asset("web01.example.test", "")).unwrap();
    assert_eq!(store.asset_summary().unwrap().needs_owner, 1);
    store
        .update_asset(saved.id, &asset("web01.example.test", "Platform team"))
        .unwrap();
    assert_eq!(store.asset_summary().unwrap().needs_owner, 0);
}

#[test]
fn the_same_name_cannot_be_used_twice() {
    let (_dir, store) = open();
    store.add_asset(&asset("web01.example.test", "")).unwrap();
    let other = store.add_asset(&asset("web02.example.test", "")).unwrap();
    assert!(matches!(
        store.add_asset(&asset("WEB01.example.test", "")),
        Err(StoreError::DuplicateAsset)
    ));
    assert!(matches!(
        store.update_asset(other.id, &asset("web01.example.test", "")),
        Err(StoreError::DuplicateAsset)
    ));
}

#[test]
fn a_test_uses_a_known_asset_or_adds_a_new_one() {
    let (_dir, store) = open();
    let known = store
        .add_asset(&asset("web01.example.test", "Platform team"))
        .unwrap();

    test_on(&store, "WEB01.example.test");
    assert_eq!(store.asset_summary().unwrap().total, 1);
    assert_eq!(store.asset(known.id).unwrap().tests, 1);
    assert_eq!(store.tests_on(known.id).unwrap().len(), 1);

    // A new name shows up as an asset that still needs an owner.
    test_on(&store, "db01.example.test");
    let summary = store.asset_summary().unwrap();
    assert_eq!((summary.total, summary.needs_owner), (2, 1));
}

#[test]
fn renaming_an_asset_renames_it_in_the_test_log() {
    let (_dir, store) = open();
    test_on(&store, "web01");
    let id = store.assets(&AssetFilter::default()).unwrap()[0].id;
    store
        .update_asset(id, &asset("web01.example.test", ""))
        .unwrap();
    assert_eq!(store.tests_on(id).unwrap()[0].asset, "web01.example.test");
}

#[test]
fn an_asset_with_tests_cannot_be_deleted() {
    let (_dir, store) = open();
    let test = test_on(&store, "web01");
    let id = store.assets(&AssetFilter::default()).unwrap()[0].id;
    assert_eq!(
        refusal(store.delete_asset(id)),
        "This asset has 1 test, so it has to stay."
    );

    store.delete_test(test).unwrap();
    store.delete_asset(id).unwrap();
    assert!(matches!(store.asset(id), Err(StoreError::NotFound)));
    assert!(matches!(store.delete_asset(id), Err(StoreError::NotFound)));
}

#[test]
fn search_looks_in_names_and_owners() {
    let (_dir, store) = open();
    for (name, owner) in [
        ("web01.example.test", "Platform team"),
        ("mail.example.test", "Élodie Martin"),
        ("odd_name%", ""),
    ] {
        store.add_asset(&asset(name, owner)).unwrap();
    }
    assert_eq!(names(&store, " WEB "), ["web01.example.test"]);
    assert_eq!(names(&store, "platform"), ["web01.example.test"]);
    assert_eq!(names(&store, "ÉLODIE"), ["mail.example.test"]);
    // These have a special meaning in SQL and must be plain text here.
    assert_eq!(names(&store, "%"), ["odd_name%"]);
    assert_eq!(names(&store, "_"), ["odd_name%"]);
    assert_eq!(names(&store, "'"), [""; 0]);
    assert_eq!(names(&store, "").len(), 3);

    let filter = AssetFilter {
        needs_owner: true,
        ..AssetFilter::default()
    };
    assert_eq!(store.assets(&filter).unwrap().len(), 1);
}

#[test]
fn ten_thousand_assets_stay_quick() {
    let (_dir, store) = open();
    for n in 0..10_000 {
        store
            .add_asset(&asset(&format!("host-{n:05}.example.test"), ""))
            .unwrap();
    }
    let started = Instant::now();
    assert_eq!(names(&store, "host-0999").len(), 10);
    assert_eq!(names(&store, "").len(), 10_000);
    // Generous on purpose: this catches a missing index, not a slow computer.
    assert!(started.elapsed() < Duration::from_secs(2));
}
