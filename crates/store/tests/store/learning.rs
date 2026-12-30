//! What someone did with the lessons.

use niteni_core::{
    Checked,
    lesson::{AttemptInput, LearnState, LessonNoteInput, TickKind},
    today::TodoKind,
};

use crate::common::{open, open_really_today};

fn attempt(right: u32) -> Checked<AttemptInput> {
    AttemptInput { right, asked: 3 }.check(3).unwrap()
}

#[test]
fn progress_follows_from_every_attempt() {
    let (_dir, mut store) = open();
    assert!(store.learned().unwrap().is_empty());
    store.add_attempt("dns", "DNS", &attempt(2)).unwrap();
    let today = store.today();
    let state = |store: &niteni_store::Store| store.learned().unwrap()["dns"].progress(today).state;
    assert_eq!(state(&store), LearnState::Started);
    store.add_attempt("dns", "DNS", &attempt(3)).unwrap();
    assert_eq!(state(&store), LearnState::Learned);

    // Some day it has to be repeated, and Today says so.
    store.pretend_today("2100-01-01".parse().unwrap());
    let todos = store.today_page().unwrap().todos;
    let lessons = todos.iter().find(|todo| todo.kind == TodoKind::Lessons);
    assert_eq!(lessons.unwrap().title, "Repeat 1 lesson");
}

#[test]
fn the_work_log_knows_what_was_learned() {
    let (_dir, store) = open_really_today();
    for right in [2, 3, 3] {
        store.add_attempt("dns", "DNS", &attempt(right)).unwrap();
    }
    let week = store.work_week(None).unwrap();
    let texts: Vec<_> = week
        .days
        .iter()
        .flat_map(|day| &day.work)
        .map(|work| &*work.text)
        .collect();
    assert_eq!(texts, ["Finished a lesson: DNS", "Repeated a lesson: DNS"]);
}

#[test]
fn notes_and_practice_are_kept_apart() {
    let (_dir, store) = open();
    let note = LessonNoteInput {
        note: " Ask for a lab. ".to_owned(),
    };
    store
        .set_lesson_note("dns", &note.check().unwrap())
        .unwrap();
    store.set_practised("dns", true).unwrap();
    let learned = store.learned().unwrap();
    assert_eq!(learned["dns"].note, "Ask for a lab.");
    assert!(learned["dns"].practised_at.is_some());
    store.set_practised("dns", false).unwrap();
    let learned = store.learned().unwrap();
    assert_eq!(learned["dns"].note, "Ask for a lab.");
    assert_eq!(learned["dns"].practised_at, None);
}

#[test]
fn a_role_path_remembers_what_was_ticked() {
    let (_dir, store) = open();
    let skill = "Read a packet capture";
    for _ in 0..2 {
        store
            .set_path_tick("soc-analyst", TickKind::Skill, skill, true)
            .unwrap();
    }
    let ticks = store.path_ticks("soc-analyst").unwrap();
    assert!(ticks.contains(&(TickKind::Skill, skill.to_owned())));
    assert!(store.path_ticks("threat-hunter").unwrap().is_empty());
    store
        .set_path_tick("soc-analyst", TickKind::Skill, skill, false)
        .unwrap();
    assert!(store.path_ticks("soc-analyst").unwrap().is_empty());
}
