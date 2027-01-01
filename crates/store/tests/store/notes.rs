//! Collecting everything that becomes a note.

use niteni_core::{log::Outcome, work_log::WorkInput};

use crate::common::{approved, finding, open, test};

#[test]
fn notes_are_made_from_every_record_and_every_day() {
    let (_dir, store) = open();
    assert!(store.notes_data().unwrap().work.is_empty());

    let id = approved(&store, "Deployment secrets");
    let missed = test("build01.example.test", 9, Outcome::Missed);
    store.add_test(id, &missed).unwrap();
    let written = finding("Password in a file", &["build02.example.test"]);
    store.add_finding(&written.check().unwrap()).unwrap();
    let long_ago = WorkInput {
        text: "Met the platform team.".to_owned(),
        at: "2019-01-02T12:00:00Z".to_owned(),
    };
    store.add_work(&long_ago.check().unwrap()).unwrap();

    let data = store.notes_data().unwrap();
    assert_eq!(data.assessments[0].tests.len(), 1);
    assert_eq!(data.findings[0].title, "Password in a file");
    assert_eq!(data.work[0].day, "2019-01-02");
    assert_eq!(data.work[0].work[0].text, "Met the platform team.");
    assert!(data.work.len() > 1, "today is there as well");
}
