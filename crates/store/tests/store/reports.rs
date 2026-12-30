//! Collecting the records for a report.

use niteni_core::{
    log::Outcome,
    report::{ReportAbout, TemplateInput},
};

use crate::common::{approved, finding, open, test};

#[test]
fn a_report_only_gets_what_belongs_to_its_assessment() {
    let (_dir, store) = open();
    let first = approved(&store, "Deployment secrets");
    let second = approved(&store, "Another");
    store
        .add_test(first, &test("build01", 9, Outcome::Missed))
        .unwrap();
    store
        .add_test(second, &test("web01", 9, Outcome::Missed))
        .unwrap();
    let mut inside = finding("Password in deployment files", &["build01", "build02"]);
    inside.assessment_id = Some(first);
    store.add_finding(&inside.check().unwrap()).unwrap();
    store
        .add_finding(&finding("Something else", &["web01"]).check().unwrap())
        .unwrap();

    let one = store.report_data(Some(first)).unwrap();
    assert_eq!(one.findings.len(), 1);
    let assets: Vec<_> = one.assets.iter().map(|asset| &*asset.name).collect();
    assert_eq!(assets, ["build01", "build02"]);
    assert!(one.changed_at.is_some());

    let all = store.report_data(None).unwrap();
    assert!(all.assessment.is_none());
    assert_eq!(all.findings.len(), 2);
    assert!(store.report_data(Some(404)).is_err());
}

#[test]
fn templates_can_be_added_changed_and_deleted() {
    let (_dir, store) = open();
    let mut input = TemplateInput {
        name: "My memo".to_owned(),
        about: ReportAbout::Assessment,
        body: "# {{ assessment.title }}".to_owned(),
    };
    let saved = store.add_template(&input.check().unwrap()).unwrap();
    assert!(saved.own);
    let id = saved.key.parse().unwrap();
    input.name = "Memo".to_owned();
    store.update_template(id, &input.check().unwrap()).unwrap();
    assert_eq!(store.templates().unwrap()[0].name, "Memo");
    store.delete_template(id).unwrap();
    assert!(store.templates().unwrap().is_empty());
}
