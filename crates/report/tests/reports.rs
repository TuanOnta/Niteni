//! Fills the real templates with invented records.

#![allow(clippy::unwrap_used, clippy::expect_used)]

use jiff::tz::TimeZone;
use niteni_core::{
    Attention, Mention,
    assessment::Assessment,
    asset::{Asset, AssetKind, Exposure},
    evidence::{Evidence, FileKind},
    finding::{Finding, FindingStatus, Severity, Step, StepKind},
    log::{Outcome, Test},
    prose::{Block, Inline, Prose, Tag, plain_blocks},
    report::{Report, ReportAbout, ReportData},
};
use niteni_report::{NAMES, render, web_page, workbook};

fn test(id: i64, outcome: Outcome) -> Test {
    Test {
        id,
        assessment_id: 1,
        technique: "T1552.001".to_owned(),
        tactic: "TA0006".to_owned(),
        asset_id: 1,
        asset: "build01.example.test".to_owned(),
        activity: "Searched for *.env files.\nFound one | with a password.".to_owned(),
        outcome,
        unnoticed: outcome.went_unnoticed(),
        seen: "Nothing.".to_owned(),
        at: format!("2026-12-2{id}T08:15:00Z"),
        findings: Vec::new(),
        evidence: Vec::new(),
    }
}

fn finding(id: i64, severity: Severity, status: FindingStatus) -> Finding {
    Finding {
        id,
        title: format!("Finding <{id}>"),
        severity,
        status,
        attention: (status == FindingStatus::Open).then(|| Attention {
            text: "3 days overdue".to_owned(),
            urgent: true,
        }),
        assets: vec![Mention {
            id: 1,
            name: "build01.example.test".to_owned(),
        }],
        technique: Some("T1552.001".to_owned()),
        owner: None,
        due: Some("2026-12-26".to_owned()),
        problem: Prose::new("Everyone can read `deploy.env`.\n\n# My heading\n\n- one\n- two"),
        impact: Prose::new("Someone can **change** what is released."),
        // Would swallow the rest of the report if it were pasted in as Markdown.
        proof: Prose::new("```\ngrep -r password\n"),
        fix: Prose::new("Move it."),
        sources: Prose::new(""),
        assessment: None,
        test_id: None,
        history: match status {
            FindingStatus::Closed => vec![Step {
                id: 1,
                kind: StepKind::RetestPassed,
                note: "Looked again.".to_owned(),
                person: None,
                review_on: None,
                at: "2026-12-28T08:15:00Z".to_owned(),
            }],
            _ => Vec::new(),
        },
        next_steps: Vec::new(),
        evidence: vec![Evidence {
            id: 7,
            name: "proof.png".to_owned(),
            kind: FileKind::Picture,
            size: 3,
            sha256: "abc".to_owned(),
            added_at: "2026-12-28T08:15:00Z".to_owned(),
        }],
        created_at: "2026-12-27T08:15:00Z".to_owned(),
        updated_at: "2026-12-28T08:15:00Z".to_owned(),
    }
}

fn data() -> ReportData {
    ReportData {
        assessment: Some(Assessment {
            id: 1,
            title: "Passwords in *deployment* files".to_owned(),
            goal: "Can a normal account read them?".to_owned(),
            scope: "Only build01.".to_owned(),
            attack_version: "20.2".to_owned(),
            finished: 3,
            stages: Vec::new(),
            tests_blocked: None,
            tests: vec![test(2, Outcome::Missed), test(1, Outcome::Detected)],
            findings: Vec::new(),
            coverage: Vec::new(),
            created_at: "2026-12-20T08:15:00Z".to_owned(),
            updated_at: "2026-12-28T08:15:00Z".to_owned(),
        }),
        findings: vec![
            finding(1, Severity::High, FindingStatus::Open),
            finding(2, Severity::Low, FindingStatus::Closed),
        ],
        assets: vec![Asset {
            id: 1,
            name: "build01.example.test".to_owned(),
            kind: AssetKind::Host,
            owner: None,
            exposure: Exposure::Internal,
            note: String::new(),
            tests: 2,
            findings: 2,
            created_at: String::new(),
            updated_at: String::new(),
        }],
        changed_at: Some("2026-12-28T08:15:00Z".to_owned()),
    }
}

fn fill(body: &str) -> Report {
    render(body, &data(), TimeZone::UTC).unwrap()
}

fn words(body: &str) -> String {
    plain_blocks(&fill(body).blocks).trim().to_owned()
}

fn problem(body: &str) -> String {
    render(body, &data(), TimeZone::UTC).unwrap_err().0
}

#[test]
fn every_template_works_with_full_and_with_empty_records() {
    for template in niteni_content::templates() {
        let mut full = data();
        let mut empty = data();
        if template.about == ReportAbout::Findings {
            full.assessment = None;
            empty.assessment = None;
        }
        if let Some(assessment) = &mut empty.assessment {
            assessment.goal.clear();
            assessment.scope.clear();
            assessment.tests.clear();
        }
        empty.findings.clear();
        empty.assets.clear();
        for data in [full, empty] {
            let report = render(&template.body, &data, TimeZone::UTC)
                .unwrap_or_else(|error| panic!("{}: {error}", template.key));
            let text = plain_blocks(&report.blocks);
            for left in ["{{", "{%", "undefined", "none", "\u{E000}", "****"] {
                assert!(!text.contains(left), "{}: {left} in\n{text}", template.key);
            }
        }
    }
}

#[test]
fn every_name_in_the_list_exists() {
    for name in NAMES {
        let body = format!("{{% if {} %}}x{{% endif %}}", name.name);
        assert!(
            render(&body, &data(), TimeZone::UTC).is_ok(),
            "{}",
            name.name
        );
    }
}

#[test]
fn typed_text_never_changes_the_report_around_it() {
    assert_eq!(
        words("# {{ assessment.title }}"),
        "Passwords in *deployment* files"
    );
    let report = fill("| A | B |\n| --- | --- |\n| {{ tests[0].activity }} | end |");
    let [Block::Table { rows, .. }] = &report.blocks[..] else {
        panic!("one table expected: {:?}", report.blocks);
    };
    assert_eq!(rows.len(), 1);
    assert_eq!(rows[0].len(), 2);
    assert!(rows[0][0].contains(&Inline::Break));
}

#[test]
fn texts_with_structure_keep_it() {
    let report = fill("## One\n\n{{ findings[0].problem }}\n\n{{ findings[0].proof }}\n\n## Two");
    let kinds: Vec<_> = report
        .blocks
        .iter()
        .map(|block| match block {
            Block::Heading { level, .. } => format!("h{level}"),
            Block::Paragraph { .. } => "p".to_owned(),
            Block::List { items, .. } => format!("{} items", items.len()),
            Block::Code { .. } => "code".to_owned(),
            other => format!("{other:?}"),
        })
        .collect();
    assert_eq!(kinds, ["h2", "p", "h4", "2 items", "code", "h2"]);
    // Inside a sentence there is only room for the words.
    assert_eq!(
        words("It says: {{ findings[0].impact }}"),
        "It says: Someone can change what is released."
    );
}

#[test]
fn severities_charts_and_pictures_are_put_in() {
    let report = fill(
        "{{ findings[0].severity }} {{ findings[0].files[0].picture }}\n\n{{ charts.outcome }}",
    );
    let Block::Paragraph { text } = &report.blocks[0] else {
        panic!("{:?}", report.blocks);
    };
    assert!(text.contains(&Inline::Tag {
        tag: Tag::Severity(Severity::High)
    }));
    assert!(text.contains(&Inline::Picture {
        evidence: 7,
        description: "proof.png".to_owned()
    }));
    assert!(matches!(&report.blocks[1], Block::Counts { counts } if counts.len() == 5));
}

#[test]
fn times_are_shown_on_the_clock_of_this_computer() {
    let zone = TimeZone::fixed(jiff::tz::offset(7));
    let report = render("{{ as_of }}", &data(), zone).unwrap();
    assert_eq!(
        plain_blocks(&report.blocks).trim(),
        "28\u{a0}Dec\u{a0}2026, 15:15"
    );
}

#[test]
fn one_thing_is_not_plural() {
    assert_eq!(words("{{ 1 | plural('test') }}"), "1 test");
    assert_eq!(words("{{ counts.tests | plural('test') }}"), "2 tests");
    assert_eq!(words("{{ 0 | plural('loss', 'losses') }}"), "0 losses");
}

#[test]
fn mistakes_are_explained_with_their_line() {
    assert_eq!(
        problem("# Title\n\n{{ assessment.titel }}"),
        "Line 3: This value doesn't exist. Check its name in the list."
    );
    assert!(problem("{% if x").starts_with("Line 1: This can't be read"));
    assert!(problem("{{ as_of | shout }}").contains("isn't known here"));
    let mut without = data();
    without.assessment = None;
    let error = render("{{ assessment.title }}", &without, TimeZone::UTC).unwrap_err();
    assert!(error.0.contains("no assessment"));
}

#[test]
fn a_hostile_template_is_stopped() {
    let endless =
        "{% for a in range(100000) %}{% for b in range(100000) %}x{% endfor %}{% endfor %}";
    assert!(render(endless, &data(), TimeZone::UTC).is_err());
    assert!(problem("{% include '/etc/passwd' %}").starts_with("Line 1"));
    assert_eq!(
        words("<script>alert(1)</script>"),
        "<script>alert(1)</script>"
    );
}

#[test]
fn a_secret_in_a_report_is_noticed() {
    assert_eq!(fill("DB_PASSWORD=Winter2026!").secrets, ["a password"]);
    assert!(fill("{{ assessment.title }}").secrets.is_empty());
}

#[test]
fn the_same_records_always_give_the_same_files() {
    let page = || {
        web_page(
            &fill("# {{ assessment.title }}\n\n{{ charts.severity }}"),
            |_| None,
        )
    };
    assert_eq!(page(), page());
    let book = || workbook(&data(), &TimeZone::UTC).unwrap();
    let first = book();
    std::thread::sleep(std::time::Duration::from_millis(1_100));
    assert_eq!(first, book());
    assert!(first.starts_with(b"PK"));
}
