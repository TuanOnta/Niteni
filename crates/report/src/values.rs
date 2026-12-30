//! Everything a template can show, under the names that are listed in `names.rs`.

use std::collections::BTreeMap;

use jiff::{Timestamp, civil::Date, tz::TimeZone};
use minijinja::{Value, context};
use niteni_core::{
    assessment::Assessment,
    attack::{self, Matrix},
    evidence::{Evidence, FileKind},
    finding::{Finding, FindingStatus, Severity, Step},
    log::{Outcome, Test},
    prose::{Block, Inline, Prose, Tag, TagCount},
    report::ReportData,
};

use crate::marks::{Mark, Marks, without_marks};

/// Prepares the values of one report.
pub(crate) struct Values {
    marks: Marks,
    zone: TimeZone,
}

/// Counts of the same kind, in the order that lists use.
type Counts = Vec<TagCount>;

impl Values {
    pub(crate) fn new(zone: TimeZone) -> Self {
        Self {
            marks: Marks::default(),
            zone,
        }
    }

    /// Everything together, and what the marks in it stand for.
    pub(crate) fn of(mut self, data: &ReportData) -> (Value, Marks) {
        let version = data
            .assessment
            .as_ref()
            .map_or(attack::CURRENT, |assessment| &assessment.attack_version);
        let matrix = attack::matrix(version);

        let findings: Vec<_> = data
            .findings
            .iter()
            .enumerate()
            .map(|(index, finding)| self.finding(index + 1, finding, matrix))
            .collect();
        let tests = data.assessment.iter().flat_map(|a| &a.tests);
        let severities = count(Severity::ALL, Tag::Severity, |severity| {
            let open = data.findings.iter().filter(|f| f.status.needs_work());
            open.filter(|f| f.severity == severity).count()
        });
        let statuses = count(FindingStatus::ALL, Tag::Status, |status| {
            data.findings.iter().filter(|f| f.status == status).count()
        });
        let outcomes = count(Outcome::ALL, Tag::Outcome, |outcome| {
            tests.clone().filter(|test| test.outcome == outcome).count()
        });

        let mut numbers = BTreeMap::from([
            ("findings".to_owned(), data.findings.len() as u32),
            ("tests".to_owned(), tests.clone().count() as u32),
            ("assets".to_owned(), data.assets.len() as u32),
            (
                "needs_work".to_owned(),
                data.findings
                    .iter()
                    .filter(|f| f.status.needs_work())
                    .count() as u32,
            ),
        ]);
        for TagCount { tag, count } in severities.iter().chain(&statuses).chain(&outcomes) {
            numbers.insert(name(*tag).to_owned(), *count);
        }

        let mut values = BTreeMap::from([
            ("as_of", self.moment(data.changed_at.as_deref())),
            ("findings", Value::from(findings)),
            ("assets", Value::from(self.assets(data))),
            ("counts", Value::from(numbers)),
            (
                "charts",
                context! {
                    severity => self.chart(severities),
                    status => self.chart(statuses),
                    outcome => self.chart(outcomes),
                },
            ),
        ]);
        if let Some(assessment) = &data.assessment {
            values.insert("assessment", self.assessment(assessment));
            values.insert("tests", Value::from(self.tests(assessment, matrix)));
        }
        (Value::from(values), self.marks)
    }

    fn assessment(&mut self, assessment: &Assessment) -> Value {
        let stages: Vec<_> = assessment
            .stages
            .iter()
            .map(|stage| {
                context! {
                    name => stage.name,
                    finished => stage.finished,
                    checks => stage.checks.iter().map(|check| context! {
                        text => check.text,
                        done => check.done,
                    }).collect::<Vec<_>>(),
                }
            })
            .collect();
        let mut times: Vec<_> = assessment.tests.iter().map(|test| &*test.at).collect();
        times.sort_unstable();
        context! {
            title => text(&assessment.title),
            goal => text(&assessment.goal),
            scope => self.prose(&Prose::new(&assessment.scope)),
            finished_stages => assessment.finished,
            stages,
            attack_version => &*assessment.attack_version,
            started => self.moment(Some(&assessment.created_at)),
            first_test => self.moment(times.first().copied()),
            last_test => self.moment(times.last().copied()),
        }
    }

    /// The oldest test comes first, because a report tells what happened in order.
    fn tests(&mut self, assessment: &Assessment, matrix: Option<&Matrix>) -> Vec<Value> {
        let mut tests: Vec<&Test> = assessment.tests.iter().collect();
        tests.reverse();
        tests
            .into_iter()
            .enumerate()
            .map(|(index, test)| {
                context! {
                    number => index + 1,
                    at => self.moment(Some(&test.at)),
                    technique => &*test.technique,
                    technique_name => technique_name(matrix, &test.technique),
                    goal => matrix
                        .and_then(|matrix| matrix.tactics.iter().find(|t| t.id == test.tactic))
                        .map_or(&*test.tactic, |tactic| &*tactic.name),
                    asset => text(&test.asset),
                    activity => text(&test.activity),
                    outcome => self.tag(Tag::Outcome(test.outcome)),
                    seen => text(&test.seen),
                    findings => test
                        .findings
                        .iter()
                        .map(|finding| text(&finding.name))
                        .collect::<Vec<_>>(),
                    files => self.files(&test.evidence),
                }
            })
            .collect()
    }

    fn finding(&mut self, number: usize, finding: &Finding, matrix: Option<&Matrix>) -> Value {
        let technique = finding.technique.as_deref().unwrap_or_default();
        let assets: Vec<_> = finding
            .assets
            .iter()
            .map(|asset| text(&asset.name))
            .collect();
        context! {
            number,
            title => text(&finding.title),
            severity => self.tag(Tag::Severity(finding.severity)),
            status => self.tag(Tag::Status(finding.status)),
            needs_work => finding.status.needs_work(),
            urgent => finding.attention.as_ref().is_some_and(|attention| attention.urgent),
            attention => finding.attention.as_ref().map_or("", |attention| &*attention.text),
            owner => text(finding.owner.as_deref().unwrap_or_default()),
            due => day(finding.due.as_deref()),
            assets => assets.join(", "),
            technique,
            technique_name => technique_name(matrix, technique),
            assessment => text(finding.assessment.as_ref().map_or("", |from| &*from.name)),
            problem => self.prose(&finding.problem),
            impact => self.prose(&finding.impact),
            proof => self.prose(&finding.proof),
            fix => self.prose(&finding.fix),
            sources => self.prose(&finding.sources),
            found => self.moment(Some(&finding.created_at)),
            history => finding.history.iter().map(|step| self.step(step)).collect::<Vec<_>>(),
            files => self.files(&finding.evidence),
        }
    }

    fn step(&self, step: &Step) -> Value {
        context! {
            what => step.kind.as_text(),
            at => self.moment(Some(&step.at)),
            note => text(&step.note),
            person => text(step.person.as_deref().unwrap_or_default()),
            review_on => day(step.review_on.as_deref()),
        }
    }

    fn files(&mut self, files: &[Evidence]) -> Vec<Value> {
        files
            .iter()
            .map(|file| {
                let picture = match file.kind {
                    FileKind::Picture => self.mark(Mark::Inline(Inline::Picture {
                        evidence: file.id,
                        description: file.name.clone(),
                    })),
                    _ => Value::from(""),
                };
                context! {
                    name => text(&file.name),
                    picture,
                    sha256 => &*file.sha256,
                    added => self.moment(Some(&file.added_at)),
                }
            })
            .collect()
    }

    fn assets(&self, data: &ReportData) -> Vec<Value> {
        data.assets
            .iter()
            .map(|asset| {
                context! {
                    name => text(&asset.name),
                    kind => asset.kind.as_text(),
                    owner => text(asset.owner.as_deref().unwrap_or_default()),
                    exposure => asset.exposure.as_text(),
                }
            })
            .collect()
    }

    fn mark(&mut self, mark: Mark) -> Value {
        Value::from_safe_string(self.marks.add(mark))
    }

    fn tag(&mut self, tag: Tag) -> Value {
        self.mark(Mark::Inline(Inline::Tag { tag }))
    }

    /// Text with structure keeps it. Empty text stays empty, so that a template can
    /// ask for it with `{% if %}`.
    fn prose(&mut self, prose: &Prose) -> Value {
        if prose.blocks.is_empty() {
            return Value::from("");
        }
        self.mark(Mark::Blocks(prose.blocks.clone()))
    }

    fn chart(&mut self, counts: Counts) -> Value {
        if counts.iter().all(|count| count.count == 0) {
            return Value::from("");
        }
        self.mark(Mark::Blocks(vec![Block::Counts { counts }]))
    }

    /// For example `29 Dec 2026, 15:15`, on the clock of this computer. The spaces keep
    /// a date on one line.
    fn moment(&self, utc: Option<&str>) -> Value {
        utc.and_then(|utc| utc.parse::<Timestamp>().ok())
            .map(|moment| {
                let local = moment.to_zoned_datetime(self.zone.clone());
                local.strftime("%-d\u{a0}%b\u{a0}%Y, %H:%M").to_string()
            })
            .unwrap_or_default()
            .into()
    }
}

fn day(day: Option<&str>) -> String {
    day.and_then(|day| day.parse::<Date>().ok())
        .map(|day| day.strftime("%-d\u{a0}%b\u{a0}%Y").to_string())
        .unwrap_or_default()
}

fn text(text: &str) -> String {
    without_marks(text)
}

/// "Unsecured Credentials: Credentials In Files" for a sub-technique.
fn technique_name(matrix: Option<&Matrix>, id: &str) -> String {
    let name = |id: &str| {
        matrix
            .and_then(|matrix| matrix.technique(id))
            .map_or("", |technique| &*technique.name)
    };
    match id.split_once('.') {
        Some((parent, _)) => format!("{}: {}", name(parent), name(id)),
        None => name(id).to_owned(),
    }
}

fn count<T: Copy>(all: &[T], tag: fn(T) -> Tag, number: impl Fn(T) -> usize) -> Counts {
    all.iter()
        .map(|value| TagCount {
            tag: tag(*value),
            count: u32::try_from(number(*value)).unwrap_or(u32::MAX),
        })
        .collect()
}

fn name(tag: Tag) -> &'static str {
    match tag {
        Tag::Severity(severity) => severity.as_str(),
        Tag::Status(status) => status.as_str(),
        Tag::Outcome(outcome) => outcome.as_str(),
    }
}
