//! Turns invented records into notes, and reads them again.

#![allow(clippy::unwrap_used, clippy::expect_used)]

use std::{
    collections::BTreeMap,
    io::{Cursor, Read},
};

use jiff::tz::TimeZone;
use niteni_core::{
    Mention,
    assessment::Assessment,
    detection::{Detection, DetectionStage, Tried},
    evidence::{Evidence, FileKind},
    finding::{Finding, FindingStatus, FindingSummary, Severity, Step, StepKind},
    follow_up::{Ask, FollowUp},
    log::{Outcome, Test},
    notes::{LessonNote, NotesData},
    prose::{Block, Prose, blocks},
    query::Query,
    stage::{CheckStatus, StageStatus},
    work_log::{Work, WorkDay, WorkKind},
};
use niteni_report::Notes;
use serde::Deserialize;

const AT: &str = "2026-12-28T08:15:00Z";

fn text(text: &str) -> String {
    text.to_owned()
}

fn mention(id: i64, name: &str) -> Mention {
    Mention {
        id,
        name: text(name),
    }
}

fn proof() -> Evidence {
    Evidence {
        id: 7,
        name: text("login page.png"),
        kind: FileKind::Picture,
        size: 3,
        sha256: "0123456789abcdef".repeat(4),
        added_at: text(AT),
    }
}

fn test(id: i64, outcome: Outcome, seen: &str) -> Test {
    Test {
        id,
        assessment_id: 1,
        technique: text("T1552.001"),
        tactic: text("TA0006"),
        asset: text("build01.example.test"),
        activity: text("Searched for *.env files.\n- Found one"),
        outcome,
        unnoticed: outcome.went_unnoticed(),
        seen: text(seen),
        at: format!("2026-12-2{id}T08:15:00Z"),
        findings: vec![mention(1, "Password in a file")],
        evidence: vec![proof()],
    }
}

fn finding(id: i64, title: &str) -> Finding {
    Finding {
        id,
        title: text(title),
        severity: Severity::High,
        status: FindingStatus::Accepted,
        attention: None,
        assets: vec![text("build01.example.test")],
        technique: Some(text("T1552.001")),
        owner: Some(text("Platform team")),
        due: Some(text("2027-01-08")),
        problem: Prose::new("Everyone can **read** `deploy.env`."),
        impact: Prose::new(""),
        // Would swallow the rest of the note if it were pasted in as it is.
        proof: Prose::new("```sh\ngrep -r password"),
        fix: Prose::new("Move it. <!-- and hide the rest"),
        sources: Prose::new("https://example.test/a_b"),
        assessment: Some(mention(1, "Deployment files")),
        test_id: Some(1),
        history: vec![Step {
            id: 1,
            kind: StepKind::RiskAccepted,
            note: text("Replaced in spring.\nUntil then, watched."),
            person: Some(text("Head of operations")),
            review_on: Some(text("2027-03-31")),
            at: text(AT),
        }],
        next_steps: Vec::new(),
        evidence: vec![proof()],
        created_at: text(AT),
        updated_at: text(AT),
    }
}

fn data() -> NotesData {
    let assessment = Assessment {
        id: 1,
        title: text("Deployment files"),
        goal: text("Can a normal account read them?"),
        scope: text("Only build01."),
        attack_version: text("20.2"),
        finished: 0,
        stages: vec![StageStatus {
            name: "Plan",
            finished: false,
            checks: vec![CheckStatus {
                key: "plan.goal",
                text: "The goal is a question that tests can answer",
                done: true,
                blocked: None,
            }],
        }],
        tests_blocked: None,
        tests: vec![
            test(2, Outcome::Unchecked, ""),
            test(1, Outcome::Missed, "Nothing."),
        ],
        findings: vec![FindingSummary {
            id: 1,
            title: text("Password in a file"),
            severity: Severity::High,
            status: FindingStatus::Accepted,
            attention: None,
            owner: None,
            due: None,
            asset: None,
            assets: 1,
        }],
        coverage: Vec::new(),
        created_at: text(AT),
        updated_at: text("2026-12-29T17:30:00Z"),
    };
    NotesData {
        assessments: vec![assessment],
        findings: vec![
            finding(1, "Password in a file"),
            finding(2, "password in a file"),
        ],
        detections: vec![Detection {
            id: 1,
            name: text("Many files are searched"),
            technique: text("T1552.001"),
            stage: DetectionStage::Testing,
            stage_since: text(AT),
            look_for: Prose::new("One account, many files."),
            needs: Prose::new(""),
            query: Some(mention(1, "Files with passwords")),
            test_id: None,
            newest_test: Some(Tried {
                assessment: mention(1, "Deployment files"),
                outcome: Outcome::Missed,
                at: text(AT),
            }),
            live_blocked: None,
            attention: None,
            created_at: text(AT),
            updated_at: text(AT),
        }],
        queries: vec![Query {
            id: 1,
            name: text("Files with passwords"),
            language: text("Sigma"),
            text: text("detection:\n  a: \"```\""),
            note: Prose::new(""),
            techniques: vec![text("T1083")],
            used_at: None,
            created_at: text(AT),
            updated_at: text(AT),
        }],
        follow_ups: vec![FollowUp {
            id: 1,
            what: text("Send the list: today?"),
            person: text("Rina"),
            due: text("2027-01-04"),
            note: String::new(),
            finding: Some(mention(1, "Password in a file")),
            history: vec![Ask {
                note: text("On holiday."),
                at: text(AT),
                due: Some(text("2027-01-04")),
            }],
            done_at: None,
            attention: None,
            created_at: text(AT),
        }],
        work: vec![WorkDay {
            day: text("2026-12-28"),
            work: vec![
                Work {
                    kind: WorkKind::Own,
                    id: text("1"),
                    text: text("Talked about:\npasswords"),
                    at: text(AT),
                },
                Work {
                    kind: WorkKind::Finding,
                    id: text("2"),
                    text: text("Wrote a finding: password in a file"),
                    at: text(AT),
                },
                Work {
                    kind: WorkKind::Scan,
                    id: text("9"),
                    text: text("Imported a scan: first.xml"),
                    at: text(AT),
                },
            ],
        }],
        lessons: vec![LessonNote {
            key: text("dns"),
            title: text("DNS"),
            attack: vec![text("T1071.004")],
            note: text("Ask for the *resolver* logs."),
        }],
    }
}

/// Every file in the zip, by its path.
fn unpack(data: &NotesData) -> BTreeMap<String, String> {
    let packed = Notes::new(data, TimeZone::UTC).zip().unwrap();
    let mut archive = zip::ZipArchive::new(Cursor::new(packed)).unwrap();
    (0..archive.len())
        .map(|index| {
            let mut file = archive.by_index(index).unwrap();
            let mut text = String::new();
            file.read_to_string(&mut text).unwrap();
            (file.name().unwrap().into_owned(), text)
        })
        .collect()
}

/// Turns `%20` back into a space.
fn decoded(link: &str) -> String {
    let mut bytes = Vec::new();
    let mut rest = link.bytes();
    while let Some(byte) = rest.next() {
        bytes.push(match byte {
            b'%' => {
                let hex = [rest.next().unwrap(), rest.next().unwrap()];
                u8::from_str_radix(std::str::from_utf8(&hex).unwrap(), 16).unwrap()
            }
            byte => byte,
        });
    }
    String::from_utf8(bytes).unwrap()
}

/// A fact, the way that another program would understand it.
#[derive(Debug, PartialEq, Deserialize)]
#[serde(untagged)]
enum Fact {
    Text(String),
    List(Vec<String>),
}

fn one(text: &str) -> Fact {
    Fact::Text(text.to_owned())
}

fn many(text: &str) -> Fact {
    Fact::List(vec![text.to_owned()])
}

/// The facts at the top, and what comes below them.
fn facts(note: &str) -> (BTreeMap<String, Fact>, &str) {
    let (facts, body) = note
        .strip_prefix("---\n")
        .and_then(|note| note.split_once("\n---\n"))
        .expect("a note starts with facts");
    (serde_saphyr::from_str(facts).unwrap(), body)
}

fn headings(markdown: &str) -> Vec<String> {
    let is_heading = |block: &Block| matches!(block, Block::Heading { .. });
    let found = blocks(markdown).into_iter().filter(is_heading);
    found
        .map(|heading| {
            niteni_core::prose::plain_blocks(&[heading])
                .trim()
                .to_owned()
        })
        .collect()
}

#[test]
fn every_record_gets_a_note_of_its_own() {
    let paths: Vec<_> = unpack(&data()).into_keys().collect();
    assert_eq!(
        paths,
        [
            "Niteni/Assessments/Deployment files.md",
            "Niteni/Detections/Many files are searched.md",
            "Niteni/Findings/Password in a file.md",
            "Niteni/Findings/password in a file (2).md",
            "Niteni/Follow-ups/Rina, Send the list today.md",
            "Niteni/Lessons/DNS.md",
            "Niteni/Queries/Files with passwords.md",
            "Niteni/Read me first.md",
            "Niteni/Techniques/T1071.004 DNS.md",
            "Niteni/Techniques/T1083 File and Directory Discovery.md",
            "Niteni/Techniques/T1552.001 Credentials In Files.md",
            "Niteni/Work log/2026-12-28.md",
        ]
    );
}

#[test]
fn every_link_leads_to_a_note_that_exists() {
    let notes = unpack(&data());
    let mut links = 0;
    for (path, note) in &notes {
        for link in note.split("](../").skip(1) {
            let target = format!("Niteni/{}", decoded(link.split(')').next().unwrap()));
            assert!(notes.contains_key(&target), "{path} points to {target}");
            links += 1;
        }
    }
    assert!(links > 15, "only {links} links");
}

#[test]
fn the_first_note_says_that_nothing_is_encrypted() {
    let notes = unpack(&data());
    let first = &notes["Niteni/Read me first.md"];
    assert!(first.contains("These files are not encrypted"));
    assert!(first.contains("changed on 29 Dec 2026, 17:30"));
    assert!(first.contains("- **Findings:** 2\n"));
    let empty = unpack(&NotesData::default());
    assert_eq!(empty.len(), 1);
    assert!(empty["Niteni/Read me first.md"].contains("not encrypted"));
}

#[test]
fn the_facts_at_the_top_can_be_read_by_other_programs() {
    let notes = unpack(&data());
    for (path, note) in &notes {
        if path != "Niteni/Read me first.md" {
            let (facts, _) = facts(note);
            assert!(facts.contains_key("type"), "{path}");
            assert!(facts.contains_key("tags"), "{path}");
        }
    }
    let (finding, _) = facts(&notes["Niteni/Findings/Password in a file.md"]);
    assert_eq!(finding["severity"], one("High"));
    assert_eq!(finding["due"], one("2027-01-08"));
    assert_eq!(finding["written"], one("2026-12-28T08:15:00"));
    assert_eq!(finding["assets"], many("build01.example.test"));
    // A name that had to be changed for the file can still be found.
    let (follow_up, _) = facts(&notes["Niteni/Follow-ups/Rina, Send the list today.md"]);
    assert_eq!(follow_up["aliases"], many("Rina, Send the list: today?"));
}

#[test]
fn what_was_written_never_swallows_the_rest_of_a_note() {
    let notes = unpack(&data());
    let (_, body) = facts(&notes["Niteni/Findings/Password in a file.md"]);
    assert_eq!(
        headings(body),
        [
            "Password in a file",
            "What is wrong",
            "Proof",
            "How to fix it",
            "Where to read more",
            "History",
            "Files in Niteni"
        ]
    );
    let (_, body) = facts(&notes["Niteni/Assessments/Deployment files.md"]);
    assert_eq!(
        headings(body),
        [
            "Deployment files",
            "Question",
            "Scope",
            "Stages",
            "Tests",
            "21 Dec 2026, 08:15: Missed",
            "22 Dec 2026, 08:15: Not checked",
            "Findings"
        ]
    );
    // What isn't checked never looks like good news.
    assert!(body.contains("Nobody has looked for this yet."));
}

#[test]
fn a_hostile_title_stays_one_title() {
    let title = "x\"\n---\n# y [z](javascript:alert) ../../../evil";
    let mut hostile = data();
    hostile.findings[1].title = text(title);
    let notes = unpack(&hostile);
    let (path, note) = notes
        .iter()
        .find(|(path, _)| path.contains("evil"))
        .unwrap();
    assert_eq!(path.matches('/').count(), 2, "{path}");
    assert!(path.split('/').all(|part| part != ".."), "{path}");
    let (facts, body) = facts(note);
    let on_one_line = title.replace('\n', " ");
    assert_eq!(facts["aliases"], many(&on_one_line));
    assert_eq!(headings(body)[0], on_one_line);
}

#[test]
fn a_secret_in_the_notes_is_noticed() {
    let about = |data: &NotesData| Notes::new(data, TimeZone::UTC).about();
    let clean = about(&data());
    assert_eq!((clean.files, clean.secrets), (12, Vec::new()));
    let mut with_secret = data();
    with_secret.work[0].work[0].text = text("Found DB_PASSWORD=Winter2026! in a script");
    assert_eq!(about(&with_secret).secrets, ["a password"]);
}

#[test]
fn the_same_records_always_give_the_same_file() {
    let pack = || Notes::new(&data(), TimeZone::UTC).zip().unwrap();
    let first = pack();
    std::thread::sleep(std::time::Duration::from_millis(2_100));
    assert_eq!(first, pack());
}
