//! The names of what was tested, or what a finding is on.

use std::time::{Duration, Instant};

use niteni_core::log::Outcome;

use crate::common::{approved, finding, open, test};

#[test]
fn a_name_is_always_written_the_way_it_was_first_written() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    for (name, hour) in [("web01.example.test", 8), ("WEB01.example.test", 9)] {
        store
            .add_test(id, &test(name, hour, Outcome::Missed))
            .unwrap();
    }
    let tests = store.assessment(id).unwrap().tests;
    assert!(tests.iter().all(|test| test.asset == "web01.example.test"));
    assert_eq!(store.places("").unwrap(), ["web01.example.test"]);
}

#[test]
fn only_names_that_something_uses_are_suggested() {
    let (_dir, store) = open();
    let id = approved(&store, "Deployment secrets");
    let typo = test("wbe01.example.test", 8, Outcome::Missed);
    let logged = store.add_test(id, &typo).unwrap().tests[0].id;
    let names = ["mail.example.test", "Élodie's laptop", "odd_name%"];
    store
        .add_finding(&finding("Old TLS versions", &names).check().unwrap())
        .unwrap();
    assert_eq!(store.places("").unwrap().len(), 4);

    let right = test("web01.example.test", 8, Outcome::Missed);
    store.update_test(logged, &right).unwrap();
    assert_eq!(store.places("wbe").unwrap(), [""; 0]);
    assert_eq!(store.places(" WEB ").unwrap(), ["web01.example.test"]);
    assert_eq!(store.places("ÉLODIE").unwrap(), ["Élodie's laptop"]);
    // These have a special meaning in SQL and must be plain text here.
    assert_eq!(store.places("%").unwrap(), ["odd_name%"]);
    assert_eq!(store.places("_").unwrap(), ["odd_name%"]);
}

#[test]
fn suggestions_stay_quick_and_short_with_many_names() {
    let (_dir, store) = open();
    for part in 0..5 {
        let names: Vec<_> = (0..2_000)
            .map(|n| format!("host-{part}-{n:04}.example.test"))
            .collect();
        let names: Vec<_> = names.iter().map(|name| &**name).collect();
        store
            .add_finding(&finding("On many hosts", &names).check().unwrap())
            .unwrap();
    }
    let started = Instant::now();
    assert_eq!(store.places("host-3-199").unwrap().len(), 10);
    assert_eq!(store.places("").unwrap().len(), 20);
    // Generous on purpose: this catches a missing index, not a slow computer.
    assert!(started.elapsed() < Duration::from_secs(1));
}
