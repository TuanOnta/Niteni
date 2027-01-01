//! Turns every record into a note: a Markdown file with facts at the top, and links to
//! the notes it belongs to. All of them together are one zip file. Obsidian reads it, and
//! so does any other editor.
//!
//! The files are not encrypted, and the first note says so. The same records always give
//! the same bytes.

mod names;
mod text;

use std::{
    collections::{BTreeMap, BTreeSet},
    fmt::Write as _,
    io::{Cursor, Write as _},
};

use jiff::{Timestamp, civil::Date, tz::TimeZone};
use niteni_core::{
    Mention,
    assessment::Assessment,
    attack::{self, Matrix, Technique},
    detection::Detection,
    evidence::Evidence,
    finding::Finding,
    follow_up::FollowUp,
    log::{Outcome, Test},
    notes::{LessonNote, NotesAbout, NotesData},
    query::Query,
    secret,
    work_log::{Work, WorkDay, WorkKind},
};
use zip::{ZipWriter, result::ZipError, write::SimpleFileOptions};

use self::{
    names::{Folder, Names},
    text::{below_a_dash, code, own_markdown, plain, quoted},
};

/// Everything is in one folder, so that it doesn't get mixed up with other notes.
const TOP: &str = "Niteni";

/// Every record as a note.
pub struct Notes {
    files: Vec<File>,
    zone: TimeZone,
}

struct File {
    /// Where it is, for example `Niteni/Findings/Weak password.md`.
    path: String,
    text: String,
    /// When its record last changed, in UTC.
    changed: String,
}

impl Notes {
    /// Writes the notes. Times are shown in `zone`.
    pub fn new(data: &NotesData, zone: TimeZone) -> Self {
        let pen = Pen::new(data, &zone);
        let mut files = Vec::new();
        let mut add = |folder: Folder, id: String, text: String, changed: &str| {
            if let Some(file) = pen.names.file(folder, id) {
                files.push(File {
                    path: format!("{TOP}/{}/{file}.md", folder.name()),
                    text,
                    changed: changed.to_owned(),
                });
            }
        };
        for one in &data.assessments {
            let (id, text) = (one.id.to_string(), pen.assessment(one));
            add(Folder::Assessments, id, text, &one.updated_at);
        }
        for one in &data.findings {
            let (id, text) = (one.id.to_string(), pen.finding(one));
            add(Folder::Findings, id, text, &one.updated_at);
        }
        for one in &data.detections {
            let (id, text) = (one.id.to_string(), pen.detection(one));
            add(Folder::Detections, id, text, &one.updated_at);
        }
        for one in &data.queries {
            let (id, text) = (one.id.to_string(), pen.query(one));
            add(Folder::Queries, id, text, &one.updated_at);
        }
        for one in &data.follow_ups {
            let changed = one.history.last().map_or(&one.created_at, |ask| &ask.at);
            let (id, text) = (one.id.to_string(), pen.follow_up(one));
            add(Folder::FollowUps, id, text, changed);
        }
        for one in &data.work {
            let changed = one.work.last().map_or("", |work| &work.at);
            add(Folder::WorkLog, one.day.clone(), pen.day(one), changed);
        }
        for one in &data.lessons {
            add(Folder::Lessons, one.key.clone(), pen.lesson(one), "");
        }
        for id in &pen.techniques {
            add(Folder::Techniques, id.clone(), pen.technique(id), "");
        }

        let changed = files.iter().map(|file| &*file.changed).max();
        let first = File {
            path: format!("{TOP}/Read me first.md"),
            text: pen.first_note(changed.unwrap_or_default()),
            changed: changed.unwrap_or_default().to_owned(),
        };
        files.insert(0, first);
        Self { files, zone }
    }

    /// What someone should know before they save them.
    pub fn about(&self) -> NotesAbout {
        let texts: Vec<_> = self.files.iter().map(|file| &*file.text).collect();
        NotesAbout {
            files: u32::try_from(self.files.len()).unwrap_or(u32::MAX),
            secrets: secret::find(&texts.join("\n\n")).found,
        }
    }

    /// Packs them into one file.
    pub fn zip(&self) -> Result<Vec<u8>, ZipError> {
        let mut zip = ZipWriter::new(Cursor::new(Vec::new()));
        for File {
            path,
            text,
            changed,
        } in &self.files
        {
            let options = SimpleFileOptions::default().last_modified_time(self.clock(changed));
            zip.start_file(path, options)?;
            zip.write_all(text.as_bytes())?;
        }
        Ok(zip.finish()?.into_inner())
    }

    /// A moment the way that zip files write it: on the clock of this computer.
    fn clock(&self, utc: &str) -> zip::DateTime {
        let local = utc.parse::<Timestamp>().ok().and_then(|moment| {
            let at = moment.to_zoned_datetime(self.zone.clone()).datetime();
            let number = |part: i8| u8::try_from(part).ok();
            zip::DateTime::from_date_and_time(
                u16::try_from(at.year()).ok()?,
                number(at.month())?,
                number(at.day())?,
                number(at.hour())?,
                number(at.minute())?,
                number(at.second())?,
            )
            .ok()
        });
        // Never the time of now, or every copy would be different.
        local.unwrap_or_default()
    }
}

/// Writes one note after the other.
struct Pen<'a> {
    data: &'a NotesData,
    zone: &'a TimeZone,
    names: Names,
    /// Every technique that is mentioned somewhere.
    techniques: BTreeSet<String>,
    tests_of: BTreeMap<&'a str, Vec<Logged<'a>>>,
}

/// A test, and the assessment that it belongs to.
#[derive(Clone, Copy)]
struct Logged<'a>(&'a Assessment, &'a Test);

impl<'a> Pen<'a> {
    fn new(data: &'a NotesData, zone: &'a TimeZone) -> Self {
        let mut names = Names::default();
        let mut name = |folder: Folder, records: Vec<(i64, String)>| {
            let mut records = records;
            // In the order in which they were added, so that a file keeps its name.
            records.sort_by_key(|(id, _)| *id);
            for (id, title) in records {
                names.add(folder, id, &title);
            }
        };
        macro_rules! titles {
            ($records:expr, $title:expr) => {
                $records.iter().map(|one| (one.id, $title(one))).collect()
            };
        }
        name(
            Folder::Assessments,
            titles!(data.assessments, |one: &Assessment| one.title.clone()),
        );
        name(
            Folder::Findings,
            titles!(data.findings, |one: &Finding| one.title.clone()),
        );
        name(
            Folder::Detections,
            titles!(data.detections, |one: &Detection| one.name.clone()),
        );
        name(
            Folder::Queries,
            titles!(data.queries, |one: &Query| one.name.clone()),
        );
        name(Folder::FollowUps, titles!(data.follow_ups, title_of));
        for day in &data.work {
            names.add(Folder::WorkLog, &day.day, &day.day);
        }
        for lesson in &data.lessons {
            names.add(Folder::Lessons, &lesson.key, &lesson.title);
        }

        let logged = || {
            let assessments = data.assessments.iter();
            assessments.flat_map(|one| one.tests.iter().map(move |test| Logged(one, test)))
        };
        let mut tests_of: BTreeMap<&str, Vec<_>> = BTreeMap::new();
        for one in logged() {
            tests_of.entry(&one.1.technique).or_default().push(one);
        }
        for tests in tests_of.values_mut() {
            tests.sort_by(|a, b| (&b.1.at, b.1.id).cmp(&(&a.1.at, a.1.id)));
        }

        let findings = data
            .findings
            .iter()
            .filter_map(|one| one.technique.as_ref());
        let techniques: BTreeSet<String> = logged()
            .map(|one| &one.1.technique)
            .chain(findings)
            .chain(data.detections.iter().map(|one| &one.technique))
            .chain(data.queries.iter().flat_map(|one| &one.techniques))
            .chain(data.lessons.iter().flat_map(|one| &one.attack))
            .cloned()
            .collect();
        for id in &techniques {
            let name = known(id).map_or("", |(_, technique)| &technique.name);
            names.add(Folder::Techniques, id, &format!("{id} {name}"));
        }
        Self {
            data,
            zone,
            names,
            techniques,
            tests_of,
        }
    }

    fn first_note(&self, changed: &str) -> String {
        let NotesData {
            assessments,
            findings,
            detections,
            queries,
            follow_ups,
            work,
            lessons,
        } = self.data;
        let mut text = String::from(
            "# Your notes from Niteni\n\n\
             > [!warning] These files are not encrypted\n\
             > Everyone who can open this folder can read what is weak, and where. Keep it on \
             an encrypted disk, and out of folders that are copied to a cloud. Delete it when \
             you no longer need it.\n\n",
        );
        if !changed.is_empty() {
            let _ = writeln!(
                text,
                "The newest record in here changed on {}. What you change in these files \
                 doesn't go back to Niteni.\n",
                self.moment(changed)
            );
        }
        text.push_str("## What is in here\n\n");
        for (folder, number) in [
            (Folder::Assessments, assessments.len()),
            (Folder::Findings, findings.len()),
            (Folder::Detections, detections.len()),
            (Folder::Queries, queries.len()),
            (Folder::FollowUps, follow_ups.len()),
            (Folder::WorkLog, work.len()),
            (Folder::Lessons, lessons.len()),
            (Folder::Techniques, self.techniques.len()),
        ] {
            let what = match folder {
                Folder::WorkLog => ", one for each day",
                Folder::Lessons => ", with your own words about them",
                Folder::Techniques => ", every one that is mentioned somewhere",
                _ => "",
            };
            let _ = writeln!(text, "- **{}:** {number}{what}", folder.name());
        }
        text.push_str(
            "\n## What isn't\n\n\
             Files that prove something and the original scans stay in Niteni, where they are \
             encrypted. The notes only name them. Your own write-ups and report templates are \
             left out too.\n",
        );
        text
    }

    fn assessment(&self, one: &Assessment) -> String {
        let stage = one.stages.get(one.finished);
        let mut text = Facts::new("assessment")
            .text("stage", stage.map_or("Finished", |stage| stage.name))
            .text("attack_version", &one.attack_version)
            .moment("started", &one.created_at, self.zone)
            .moment("changed", &one.updated_at, self.zone)
            .done(&one.title, self.names.file(Folder::Assessments, one.id));
        section(&mut text, "Question", &plain(&one.goal));
        section(&mut text, "Scope", &own_markdown(&one.scope));

        let mut stages = String::new();
        for stage in &one.stages {
            let _ = writeln!(stages, "- [{}] **{}**", tick(stage.finished), stage.name);
            for check in &stage.checks {
                let _ = writeln!(stages, "    - [{}] {}", tick(check.done), check.text);
            }
        }
        section(&mut text, "Stages", stages.trim_end());

        // The oldest comes first, because this tells what happened in order.
        let tests = one.tests.iter().rev().map(|test| self.test(test));
        section(&mut text, "Tests", &tests.collect::<Vec<_>>().join("\n\n"));
        let findings = one.findings.iter().map(|finding| {
            format!(
                "{}: {}, {}",
                self.names
                    .link(Folder::Findings, finding.id, &finding.title),
                finding.severity.as_text(),
                finding.status.as_text().to_lowercase()
            )
        });
        section(&mut text, "Findings", &list(findings));
        text
    }

    fn test(&self, test: &Test) -> String {
        let mut text = format!(
            "### {}: {}\n\n- **Technique:** {}\n",
            self.moment(&test.at),
            test.outcome.as_text(),
            self.technique_link(&test.technique)
        );
        if let Some(goal) = goal(&test.tactic) {
            let _ = writeln!(text, "- **Goal:** {goal}");
        }
        let _ = writeln!(text, "- **Asset:** {}", plain(&test.asset));
        for finding in &test.findings {
            let _ = writeln!(text, "- **Finding:** {}", self.finding_link(finding));
        }
        let files = self.files(&test.evidence);
        if !files.is_empty() {
            let _ = writeln!(text, "- **Proof in Niteni:** {files}");
        }
        let seen = match (&*test.seen, test.outcome) {
            ("", Outcome::Unchecked) => "Nobody has looked for this yet.".to_owned(),
            ("", _) => "Nothing was written down.".to_owned(),
            (seen, _) => plain(seen),
        };
        let _ = write!(
            text,
            "\n**Red did**\n\n{}\n\n**Blue saw**\n\n{seen}",
            plain(&test.activity)
        );
        text
    }

    fn finding(&self, one: &Finding) -> String {
        let from = one.assessment.as_ref();
        let mut text = Facts::new("finding")
            .text("severity", one.severity.as_text())
            .text("status", one.status.as_text())
            .text("owner", one.owner.as_deref().unwrap_or_default())
            .day("due", one.due.as_deref())
            .list("assets", one.assets.iter().map(|name| &**name))
            .text("technique", one.technique.as_deref().unwrap_or_default())
            .text("assessment", from.map_or("", |from| &from.name))
            .moment("written", &one.created_at, self.zone)
            .moment("changed", &one.updated_at, self.zone)
            .done(&one.title, self.names.file(Folder::Findings, one.id));

        let mut belongs: Vec<_> = one
            .assets
            .iter()
            .map(|name| format!("**Asset:** {}", plain(name)))
            .collect();
        belongs.extend(one.technique.iter().map(|id| {
            let link = self.technique_link(id);
            format!("**Technique:** {link}")
        }));
        belongs.extend(from.map(|from| {
            let link = self.names.link(Folder::Assessments, from.id, &from.name);
            format!("**Assessment:** {link}")
        }));
        text.push_str(&list(belongs.into_iter()));
        text.push('\n');

        for (title, prose) in [
            ("What is wrong", &one.problem),
            ("What can happen", &one.impact),
            ("Proof", &one.proof),
            ("How to fix it", &one.fix),
            ("Where to read more", &one.sources),
        ] {
            section(&mut text, title, &own_markdown(&prose.source));
        }
        let history = one.history.iter().map(|step| {
            let mut line = format!("{}: {}", self.moment(&step.at), step.kind.as_text());
            if let Some(person) = &step.person {
                let _ = write!(line, " by {}", plain(person));
            }
            if let Some(day) = &step.review_on {
                let _ = write!(line, ", to look at again on {}", day_in_words(day));
            }
            with_note(line, &step.note)
        });
        section(&mut text, "History", &list(history));
        section(&mut text, "Files in Niteni", &self.files(&one.evidence));
        text
    }

    fn detection(&self, one: &Detection) -> String {
        let mut text = Facts::new("detection")
            .text("stage", one.stage.as_text())
            .moment("since", &one.stage_since, self.zone)
            .text("technique", &one.technique)
            .moment("added", &one.created_at, self.zone)
            .moment("changed", &one.updated_at, self.zone)
            .done(&one.name, self.names.file(Folder::Detections, one.id));
        let link = self.technique_link(&one.technique);
        let mut belongs = vec![format!("**Technique:** {link}")];
        belongs.extend(one.query.as_ref().map(|query| {
            let link = self.names.link(Folder::Queries, query.id, &query.name);
            format!("**Query:** {link}")
        }));
        belongs.extend(one.newest_test.as_ref().map(|test| {
            let from = &test.assessment;
            let link = self.names.link(Folder::Assessments, from.id, &from.name);
            let (at, outcome) = (self.moment(&test.at), test.outcome.as_text());
            format!("**Newest test:** {at}, {outcome} in {link}")
        }));
        text.push_str(&list(belongs.into_iter()));
        text.push('\n');
        section(
            &mut text,
            "What to look for",
            &own_markdown(&one.look_for.source),
        );
        section(
            &mut text,
            "Which logs it needs",
            &own_markdown(&one.needs.source),
        );
        text
    }

    fn query(&self, one: &Query) -> String {
        let mut text = Facts::new("query")
            .text("language", &one.language)
            .list("techniques", one.techniques.iter().map(|id| &**id))
            .moment("added", &one.created_at, self.zone)
            .moment("changed", &one.updated_at, self.zone)
            .done(&one.name, self.names.file(Folder::Queries, one.id));
        text.push_str(&code(&one.text, &one.language));
        text.push('\n');
        section(&mut text, "Note", &own_markdown(&one.note.source));
        let helps = one.techniques.iter().map(|id| self.technique_link(id));
        section(&mut text, "It helps to find", &list(helps));
        text
    }

    fn follow_up(&self, one: &FollowUp) -> String {
        let done = one.done_at.as_deref();
        let mut text = Facts::new("follow-up")
            .text("person", &one.person)
            .day("ask_again", done.is_none().then_some(&*one.due))
            .text("status", if done.is_some() { "Done" } else { "Open" })
            .moment("asked", &one.created_at, self.zone)
            .moment("done", done.unwrap_or_default(), self.zone)
            .done(&title_of(one), self.names.file(Folder::FollowUps, one.id));
        let mut about = Vec::new();
        about.extend(one.finding.as_ref().map(|finding| {
            let link = self.finding_link(finding);
            format!("**Finding:** {link}")
        }));
        if !about.is_empty() {
            text.push_str(&list(about.into_iter()));
            text.push('\n');
        }
        section(&mut text, "Note", &plain(&one.note));
        let history = one.history.iter().map(|ask| {
            let what = match &ask.due {
                Some(day) => format!("asked again, next time on {}", day_in_words(day)),
                None => "done".to_owned(),
            };
            with_note(format!("{}: {what}", self.moment(&ask.at)), &ask.note)
        });
        section(&mut text, "History", &list(history));
        text
    }

    fn day(&self, one: &WorkDay) -> String {
        let title = one.day.parse::<Date>().map_or_else(
            |_| one.day.clone(),
            |day| day.strftime("%A, %-d %B %Y").to_string(),
        );
        let mut text = Facts::new("work-log")
            .day("day", Some(&one.day))
            .done(&title, None);
        text.push_str(&list(one.work.iter().map(|work| self.work(work))));
        text.push('\n');
        text
    }

    fn work(&self, work: &Work) -> String {
        let mut line = below_a_dash(&plain(&work.text));
        if let Ok(at) = work.at.parse::<Timestamp>() {
            let at = at.to_zoned_datetime(self.zone.clone());
            line.insert_str(0, &format!("{} ", at.strftime("%H:%M")));
        }
        let folder = match work.kind {
            WorkKind::Own | WorkKind::Scan => return line,
            WorkKind::Assessment => Folder::Assessments,
            WorkKind::Finding => Folder::Findings,
            WorkKind::FollowUp => Folder::FollowUps,
            WorkKind::Detection => Folder::Detections,
            WorkKind::Lesson => Folder::Lessons,
        };
        if self.names.file(folder, &work.id).is_some() {
            let link = self.names.link(folder, &work.id, "Open the note");
            let _ = write!(line, " ({link})");
        }
        line
    }

    fn lesson(&self, one: &LessonNote) -> String {
        let mut text = Facts::new("lesson")
            .list("techniques", one.attack.iter().map(|id| &**id))
            .done(&one.title, self.names.file(Folder::Lessons, &one.key));
        text.push_str(&own_markdown(&one.note));
        text.push('\n');
        let explains = one.attack.iter().map(|id| self.technique_link(id));
        section(&mut text, "The lesson explains", &list(explains));
        text
    }

    fn technique(&self, id: &str) -> String {
        let name = full_name(id);
        let title = format!("{id}: {name}");
        let mut text = Facts::new("technique")
            .text("id", id)
            .done(&title, self.names.file(Folder::Techniques, id));
        if let Some((matrix, technique)) = known(id) {
            let goals = matrix.tactics.iter();
            let goals = goals.filter(|tactic| technique.tactics.contains(&tactic.id));
            let goals: Vec<_> = goals.map(|tactic| &*tactic.name).collect();
            let _ = writeln!(text, "Attackers use it for: {}.\n", goals.join(", "));
        }
        let _ = writeln!(
            text,
            "[Read about it at MITRE](https://attack.mitre.org/techniques/{}/)",
            id.replace('.', "/")
        );
        let tests = self.tests_of.get(id).into_iter().flatten();
        let tests = tests.map(|Logged(from, test)| self.tested(from, test, &plain(&test.asset)));
        section(&mut text, "Tests", &list(tests));
        text
    }

    /// One line about a test, for notes about something else.
    fn tested(&self, from: &Assessment, test: &Test, what: &str) -> String {
        format!(
            "{}: **{}**, {what}, in {}",
            self.moment(&test.at),
            test.outcome.as_text(),
            self.names.link(Folder::Assessments, from.id, &from.title)
        )
    }

    fn technique_link(&self, id: &str) -> String {
        let words = format!("{} ({id})", full_name(id));
        self.names.link(Folder::Techniques, id, &words)
    }

    fn finding_link(&self, finding: &Mention) -> String {
        self.names.link(Folder::Findings, finding.id, &finding.name)
    }

    fn files(&self, files: &[Evidence]) -> String {
        let names: Vec<_> = files.iter().map(|file| plain(&file.name)).collect();
        names.join(", ")
    }

    /// For example `29 Dec 2026, 15:15`, on the clock of this computer.
    fn moment(&self, utc: &str) -> String {
        utc.parse::<Timestamp>().map_or_else(
            |_| String::new(),
            |moment| {
                let local = moment.to_zoned_datetime(self.zone.clone());
                local.strftime("%-d %b %Y, %H:%M").to_string()
            },
        )
    }
}

/// The facts at the top of a note. Obsidian can search and sort by them.
struct Facts {
    kind: &'static str,
    lines: String,
}

impl Facts {
    fn new(kind: &'static str) -> Self {
        Self {
            kind,
            lines: format!("---\ntype: {kind}\n"),
        }
    }

    /// Writes a fact that is ready as it is. An empty one is left out.
    fn line(mut self, name: &str, value: &str) -> Self {
        if !value.is_empty() {
            let _ = writeln!(self.lines, "{name}: {value}");
        }
        self
    }

    fn text(self, name: &str, value: &str) -> Self {
        let value = match value {
            "" => String::new(),
            value => quoted(value),
        };
        self.line(name, &value)
    }

    fn day(self, name: &str, day: Option<&str>) -> Self {
        let day = day.filter(|day| day.parse::<Date>().is_ok());
        self.line(name, day.unwrap_or_default())
    }

    fn moment(self, name: &str, utc: &str, zone: &TimeZone) -> Self {
        let local = utc.parse::<Timestamp>().map_or_else(
            |_| String::new(),
            |moment| {
                let local = moment.to_zoned_datetime(zone.clone());
                local.strftime("%Y-%m-%dT%H:%M:%S").to_string()
            },
        );
        self.line(name, &local)
    }

    fn list<'v>(mut self, name: &str, values: impl Iterator<Item = &'v str>) -> Self {
        let mut values = values.peekable();
        if values.peek().is_some() {
            let _ = writeln!(self.lines, "{name}:");
        }
        for value in values {
            let _ = writeln!(self.lines, "  - {}", quoted(value));
        }
        self
    }

    /// Ends the facts, and writes the title below them. A title that isn't the name of the
    /// file becomes a second name, so that it can be found.
    fn done(self, title: &str, file: Option<&str>) -> String {
        let kind = self.kind;
        let title = &*title.replace('\n', " ");
        let facts = match file {
            Some(file) if file != title => self.list("aliases", [title].into_iter()),
            _ => self,
        };
        format!(
            "{}tags:\n  - niteni/{kind}\n---\n\n# {}\n\n",
            facts.lines,
            plain(title)
        )
    }
}

fn title_of(follow_up: &FollowUp) -> String {
    format!("{}, {}", follow_up.person, follow_up.what)
}

/// Adds a part with its heading. An empty one is left out.
fn section(note: &mut String, title: &str, text: &str) {
    if !text.is_empty() {
        let end = note.trim_end().len();
        note.truncate(end);
        let _ = writeln!(note, "\n\n## {title}\n\n{text}");
    }
}

fn list(lines: impl Iterator<Item = String>) -> String {
    let lines: Vec<_> = lines.map(|line| format!("- {line}")).collect();
    lines.join("\n")
}

/// A line of a list, with what somebody wrote about it below.
fn with_note(line: String, note: &str) -> String {
    match note {
        "" => line,
        note => format!("{line}  \n  {}", below_a_dash(&plain(note))),
    }
}

fn tick(done: bool) -> char {
    if done { 'x' } else { ' ' }
}

fn day_in_words(day: &str) -> String {
    day.parse::<Date>().map_or_else(
        |_| day.to_owned(),
        |day| day.strftime("%-d %b %Y").to_string(),
    )
}

/// Finds a technique in the newest version that has it.
fn known(id: &str) -> Option<(&'static Matrix, &'static Technique)> {
    attack::VERSIONS.iter().rev().find_map(|version| {
        let matrix = attack::matrix(version)?;
        Some((matrix, matrix.technique(id)?))
    })
}

/// "Unsecured Credentials: Credentials In Files" for a sub-technique.
fn full_name(id: &str) -> String {
    let name = |id: &str| {
        known(id)
            .map_or(id, |(_, technique)| &technique.name)
            .to_owned()
    };
    match id.split_once('.') {
        Some((parent, _)) => format!("{}: {}", name(parent), name(id)),
        None => name(id),
    }
}

fn goal(tactic: &str) -> Option<&'static str> {
    attack::VERSIONS.iter().rev().find_map(|version| {
        let tactics = &attack::matrix(version)?.tactics;
        let tactic = tactics.iter().find(|one| one.id == tactic)?;
        Some(&*tactic.name)
    })
}
