//! Follow-ups, the work log and the Today page.

use niteni_core::{
    Checked,
    follow_up::{AskInput, FollowUpInput},
    log::Outcome,
    today::TodoKind,
    work_log::{WorkInput, WorkKind},
};
use niteni_store::StoreError;

use crate::common::{approved, asset, day, finding, open, test};

fn follow_up(due: &str) -> Checked<FollowUpInput> {
    FollowUpInput {
        what: "The new rule for passwords".to_owned(),
        person: "Rina Hartono".to_owned(),
        due: due.to_owned(),
        note: String::new(),
        finding_id: None,
        cve_id: None,
    }
    .check()
    .unwrap()
}

fn ask(due: &str) -> AskInput {
    AskInput {
        note: "She is waiting for the network team.".to_owned(),
        due: due.to_owned(),
    }
}

fn work(text: &str, at: &str) -> Checked<WorkInput> {
    WorkInput {
        text: text.to_owned(),
        at: at.to_owned(),
    }
    .check()
    .unwrap()
}

#[test]
fn someone_is_asked_until_it_is_done() {
    let (_dir, store) = open();
    let id = store.add_follow_up(&follow_up("2026-12-28")).unwrap().id;
    let late = store.follow_up(id).unwrap();
    assert_eq!(late.attention.unwrap().text, "1 day overdue");

    assert!(matches!(
        store.ask_again(id, &ask("2026-12-29")),
        Err(StoreError::Invalid(_))
    ));
    let asked = store.ask_again(id, &ask("2027-01-20")).unwrap();
    assert_eq!(asked.due, "2027-01-20");
    assert_eq!(asked.attention, None);
    assert_eq!(asked.done_at, None);

    let later = store.add_follow_up(&follow_up("2027-01-10")).unwrap().id;
    let done = store.ask_again(id, &ask("")).unwrap();
    assert!(done.done_at.is_some());
    assert_eq!(done.history.len(), 2);
    let order: Vec<_> = store
        .follow_ups()
        .unwrap()
        .iter()
        .map(|one| one.id)
        .collect();
    assert_eq!(order, [later, id], "what is done comes last");

    // It can be opened again by asking again.
    assert_eq!(
        store.ask_again(id, &ask("2027-02-01")).unwrap().done_at,
        None
    );
    store.delete_follow_up(id).unwrap();
    assert!(matches!(store.follow_up(id), Err(StoreError::NotFound)));
}

#[test]
fn the_work_log_writes_itself_and_has_your_own_entries() {
    let (_dir, store) = open();
    let assessment = approved(&store, "Deployment secrets");
    store
        .add_test(assessment, &test("build01", 8, Outcome::Missed))
        .unwrap();
    store
        .add_work(&work("Met the platform team.", "2026-12-29T09:30:00Z"))
        .unwrap();
    store
        .add_work(&work("Last week.", "2026-12-24T09:30:00Z"))
        .unwrap();

    let week = store.work_week(Some(day("2026-12-31"))).unwrap();
    assert_eq!(week.first, "2026-12-28");
    // The assessment itself was started at the moment when this test runs.
    let planned: Vec<_> = week.days[0]
        .work
        .iter()
        .map(|one| &*one.text)
        .filter(|text| !text.starts_with("Started an assessment"))
        .collect();
    assert_eq!(
        planned,
        [
            "Tested: T1552.001 on build01. Searched deployment files for a planted test password.",
            "Met the platform team."
        ]
    );
    assert_eq!(week.days[0].work[0].kind, WorkKind::Assessment);
    assert!(week.text.contains("\nTuesday 29 December\n- Tested: "));

    let own = week.days[0].work[1].id.parse().unwrap();
    store
        .update_work(own, &work("Met the network team.", "2026-12-29T09:30:00Z"))
        .unwrap();
    assert!(
        store
            .work_week(None)
            .unwrap()
            .text
            .contains("- Met the network team.")
    );
    store.delete_work(own).unwrap();
    assert!(matches!(store.delete_work(own), Err(StoreError::NotFound)));
}

#[test]
fn today_says_what_needs_you_and_why() {
    let (dir, store) = open();
    let empty = store.today_page().unwrap();
    assert!(empty.is_empty);
    assert_eq!(empty.todos, []);

    let assessment = approved(&store, "Deployment secrets");
    store
        .add_test(assessment, &test("build01", 8, Outcome::Unchecked))
        .unwrap();
    store.add_follow_up(&follow_up("2026-12-29")).unwrap();
    store.add_follow_up(&follow_up("2027-03-01")).unwrap();
    let mut late = finding("Default password", &["build01"]);
    late.due = "2026-12-01".to_owned();
    store.add_finding(&late.check().unwrap()).unwrap();

    let today = store.today_page().unwrap();
    assert!(!today.is_empty);
    assert_eq!(today.running.len(), 1);
    let todos: Vec<_> = today
        .todos
        .iter()
        .map(|todo| (todo.kind, &*todo.attention.text))
        .collect();
    assert_eq!(
        todos,
        [
            (TodoKind::FollowUp, "Due today"),
            (TodoKind::Finding, "28 days overdue"),
            (TodoKind::Assessment, "Blue has to look for 1 test"),
            (TodoKind::Assets, "Nobody can fix what is found on them"),
            (TodoKind::Backup, "There is none yet"),
        ]
    );

    store.backup_to(&dir.path().join("copy")).unwrap();
    let kinds = store.today_page().unwrap().todos;
    assert!(kinds.iter().all(|todo| todo.kind != TodoKind::Backup));
}

#[test]
fn an_asset_alone_is_enough_to_begin() {
    let (_dir, store) = open();
    store.add_asset(&asset("web01", "Platform team")).unwrap();
    assert!(!store.today_page().unwrap().is_empty);
}
