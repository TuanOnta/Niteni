//! Saving and finding findings, their history and your own write-ups.

use std::collections::HashMap;

use niteni_core::{
    Attention, Checked, Date, Mention,
    finding::{Finding, FindingInput, FindingStatus, FindingSummary, LastStep, Step, StepInput},
    write_up::{WriteUp, WriteUpInput},
};
use rusqlite::{Row, params};

use crate::{
    EvidenceOf, Store, StoreError,
    read::{day, filled, known, prose},
};

/// Which findings to list.
#[derive(Debug, Clone, Default)]
pub struct FindingFilter {
    /// Text to find in the title, the problem, the owner or an asset. Empty finds
    /// everything.
    pub search: String,
    /// Only the findings of this assessment.
    pub assessment: Option<i64>,
    /// Only the findings on this asset.
    pub asset: Option<i64>,
}

/// Findings and their history.
impl Store {
    /// Lists matching findings: what needs work comes first, then the most serious,
    /// then the ones with the nearest date.
    pub fn findings(&self, filter: &FindingFilter) -> Result<Vec<FindingSummary>, StoreError> {
        let today = self.today();
        let mut statement = self.conn.prepare_cached(
            "SELECT finding.id, title, severity, finding.owner, due, step.kind, step.review_on,
                    (SELECT count(*) FROM finding_asset WHERE finding_id = finding.id) AS assets,
                    (SELECT min(name) FROM finding_asset JOIN asset ON asset.id = asset_id
                     WHERE finding_id = finding.id) AS asset
             FROM finding
             LEFT JOIN finding_step AS step
                    ON step.id = (SELECT max(id) FROM finding_step WHERE finding_id = finding.id)
             WHERE (?1 = '' OR instr(fold(title), ?1) OR instr(fold(problem), ?1)
                    OR instr(fold(coalesce(finding.owner, '')), ?1)
                    OR EXISTS (SELECT 1 FROM finding_asset JOIN asset ON asset.id = asset_id
                               WHERE finding_id = finding.id AND instr(fold(name), ?1)))
               AND (?2 IS NULL OR assessment_id = ?2)
               AND (?3 IS NULL OR EXISTS (SELECT 1 FROM finding_asset
                                          WHERE finding_id = finding.id AND asset_id = ?3))",
        )?;
        let search = filter.search.trim().to_lowercase();
        let mut findings = statement
            .query_map(params![search, filter.assessment, filter.asset], |row| {
                read_summary(row, today)
            })?
            .collect::<Result<Vec<_>, _>>()?;

        findings.sort_by(|a, b| {
            let rank = |finding: &FindingSummary| {
                (
                    !finding.status.needs_work(),
                    finding.severity,
                    finding.due.is_none(),
                )
            };
            rank(a)
                .cmp(&rank(b))
                .then_with(|| a.due.cmp(&b.due))
                .then_with(|| b.id.cmp(&a.id))
        });
        Ok(findings)
    }

    /// Loads one finding with its history and evidence.
    pub fn finding(&self, id: i64) -> Result<Finding, StoreError> {
        let today = self.today();
        let history = self.history(id)?;
        let last = history.last().map(last_step);
        let status = FindingStatus::after(last, today);
        let assets = self.assets_of_finding(id)?;
        let evidence = self.evidence_of(EvidenceOf::Finding(id))?;

        let mut statement = self.conn.prepare_cached(
            "SELECT finding.*, assessment.title AS assessment
             FROM finding LEFT JOIN assessment ON assessment.id = assessment_id
             WHERE finding.id = ?1",
        )?;
        Ok(statement.query_row([id], |row| {
            let owner: Option<String> = row.get("owner")?;
            Ok(Finding {
                id: row.get("id")?,
                title: row.get("title")?,
                severity: known(row, "severity")?,
                status,
                attention: Attention::of(status, last, owner.as_deref(), day(row, "due")?, today),
                assets,
                technique: row.get("technique")?,
                owner,
                due: row.get("due")?,
                problem: prose(row, "problem")?,
                impact: prose(row, "impact")?,
                proof: prose(row, "proof")?,
                fix: prose(row, "fix")?,
                sources: prose(row, "sources")?,
                assessment: match (row.get("assessment_id")?, row.get("assessment")?) {
                    (Some(id), Some(name)) => Some(Mention { id, name }),
                    _ => None,
                },
                test_id: row.get("test_id")?,
                history,
                next_steps: status.next_steps(),
                evidence,
                created_at: row.get("created_at")?,
                updated_at: row.get("updated_at")?,
            })
        })?)
    }

    /// Writes a finding down. It starts open.
    pub fn add_finding(&self, input: &Checked<FindingInput>) -> Result<Finding, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "INSERT INTO finding (assessment_id, test_id, title, severity, technique, owner,
                                      due, problem, impact, proof, fix, sources)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
                params![
                    input.assessment_id,
                    input.test_id,
                    input.title,
                    input.severity.as_str(),
                    filled(&input.technique),
                    filled(&input.owner),
                    filled(&input.due),
                    input.problem,
                    input.impact,
                    input.proof,
                    input.fix,
                    input.sources,
                ],
            )?;
            let id = store.conn.last_insert_rowid();
            store.set_assets(id, input)?;
            store.finding(id)
        })
    }

    /// Replaces what was written down. The history stays as it is.
    pub fn update_finding(
        &self,
        id: i64,
        input: &Checked<FindingInput>,
    ) -> Result<Finding, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "UPDATE finding
                 SET assessment_id = ?2, test_id = ?3, title = ?4, severity = ?5, technique = ?6,
                     owner = ?7, due = ?8, problem = ?9, impact = ?10, proof = ?11, fix = ?12,
                     sources = ?13, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                 WHERE id = ?1",
                params![
                    id,
                    input.assessment_id,
                    input.test_id,
                    input.title,
                    input.severity.as_str(),
                    filled(&input.technique),
                    filled(&input.owner),
                    filled(&input.due),
                    input.problem,
                    input.impact,
                    input.proof,
                    input.fix,
                    input.sources,
                ],
            )?;
            store.set_assets(id, input)?;
            store.finding(id)
        })
    }

    /// Deletes a finding with its history and evidence.
    pub fn delete_finding(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM finding WHERE id = ?1", id)
    }

    /// Adds the next step to the history. The rules in niteni-core decide whether it
    /// may come next.
    pub fn take_step(&self, id: i64, input: &StepInput) -> Result<Finding, StoreError> {
        self.in_one_go(|store| {
            store.finding(id)?.status.may_take(input.kind)?;
            let step = input.check(store.today())?;
            store.conn.execute(
                "INSERT INTO finding_step (finding_id, kind, note, person, review_on)
                 VALUES (?1, ?2, ?3, ?4, ?5)",
                params![
                    id,
                    step.kind.as_str(),
                    step.note,
                    filled(&step.person),
                    filled(&step.review_on),
                ],
            )?;
            store.finding_changed(id)
        })
    }

    /// Takes the newest step back, for when it was a mistake.
    pub fn undo_step(&self, id: i64) -> Result<Finding, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "DELETE FROM finding_step
                 WHERE id = (SELECT max(id) FROM finding_step WHERE finding_id = ?1)",
                [id],
            )?;
            store.finding_changed(id)
        })
    }

    fn finding_changed(&self, id: i64) -> Result<Finding, StoreError> {
        self.conn.execute(
            "UPDATE finding SET updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?1",
            [id],
        )?;
        self.finding(id)
    }

    fn history(&self, finding: i64) -> Result<Vec<Step>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM finding_step WHERE finding_id = ?1 ORDER BY id")?;
        let history = statement
            .query_map([finding], |row| {
                Ok(Step {
                    id: row.get("id")?,
                    kind: known(row, "kind")?,
                    note: row.get("note")?,
                    person: row.get("person")?,
                    review_on: row.get("review_on")?,
                    at: row.get("at")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(history)
    }

    fn assets_of_finding(&self, finding: i64) -> Result<Vec<Mention>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT id, name FROM finding_asset JOIN asset ON asset.id = asset_id
             WHERE finding_id = ?1 ORDER BY name",
        )?;
        let assets = statement
            .query_map([finding], |row| {
                Ok(Mention {
                    id: row.get("id")?,
                    name: row.get("name")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(assets)
    }

    fn set_assets(&self, finding: i64, input: &Checked<FindingInput>) -> Result<(), StoreError> {
        self.conn
            .execute("DELETE FROM finding_asset WHERE finding_id = ?1", [finding])?;
        for name in input.asset_names() {
            self.conn.execute(
                "INSERT OR IGNORE INTO finding_asset (finding_id, asset_id) VALUES (?1, ?2)",
                params![finding, self.asset_named(&name)?],
            )?;
        }
        Ok(())
    }

    /// How many findings of each assessment need work, and how many of those have no
    /// owner or no date.
    pub(crate) fn open_findings(
        &self,
        only: Option<i64>,
    ) -> Result<HashMap<i64, OpenFindings>, StoreError> {
        let today = self.today();
        let mut statement = self.conn.prepare_cached(
            "SELECT assessment_id, owner, due, step.kind, step.review_on
             FROM finding
             LEFT JOIN finding_step AS step
                    ON step.id = (SELECT max(id) FROM finding_step WHERE finding_id = finding.id)
             WHERE assessment_id IS NOT NULL AND (?1 IS NULL OR assessment_id = ?1)",
        )?;
        let mut rows = statement.query([only])?;
        let mut open: HashMap<i64, OpenFindings> = HashMap::new();
        while let Some(row) = rows.next()? {
            if FindingStatus::after(read_last_step(row)?, today).needs_work() {
                let counts = open.entry(row.get("assessment_id")?).or_default();
                let owner: Option<String> = row.get("owner")?;
                counts.all += 1;
                counts.unplanned += u32::from(owner.is_none() || day(row, "due")?.is_none());
            }
        }
        Ok(open)
    }
}

/// The findings of one assessment that need work.
#[derive(Debug, Clone, Copy, Default)]
pub(crate) struct OpenFindings {
    pub(crate) all: u32,
    /// The ones without an owner or without a date.
    pub(crate) unplanned: u32,
}

/// Your own write-ups.
impl Store {
    /// Lists your own write-ups by title.
    pub fn write_ups(&self) -> Result<Vec<WriteUp>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM write_up ORDER BY title COLLATE NOCASE")?;
        let write_ups = statement
            .query_map([], read_write_up)?
            .collect::<Result<_, _>>()?;
        Ok(write_ups)
    }

    /// Adds a write-up.
    pub fn add_write_up(&self, input: &Checked<WriteUpInput>) -> Result<WriteUp, StoreError> {
        self.conn.execute(
            "INSERT INTO write_up (title, severity, technique, problem, impact, fix, sources)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
            params![
                input.title,
                input.severity.as_str(),
                input.technique,
                input.problem,
                input.impact,
                input.fix,
                input.sources,
            ],
        )?;
        self.write_up(self.conn.last_insert_rowid())
    }

    /// Replaces a write-up. Findings that were made from it don't change.
    pub fn update_write_up(
        &self,
        id: i64,
        input: &Checked<WriteUpInput>,
    ) -> Result<WriteUp, StoreError> {
        self.conn.execute(
            "UPDATE write_up
             SET title = ?2, severity = ?3, technique = ?4, problem = ?5, impact = ?6, fix = ?7,
                 sources = ?8, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
             WHERE id = ?1",
            params![
                id,
                input.title,
                input.severity.as_str(),
                input.technique,
                input.problem,
                input.impact,
                input.fix,
                input.sources,
            ],
        )?;
        self.write_up(id)
    }

    /// Deletes a write-up. Findings that were made from it stay.
    pub fn delete_write_up(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM write_up WHERE id = ?1", id)
    }

    fn write_up(&self, id: i64) -> Result<WriteUp, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM write_up WHERE id = ?1")?;
        Ok(statement.query_row([id], read_write_up)?)
    }
}

fn read_summary(row: &Row<'_>, today: Date) -> rusqlite::Result<FindingSummary> {
    let last = read_last_step(row)?;
    let status = FindingStatus::after(last, today);
    let owner: Option<String> = row.get("owner")?;
    Ok(FindingSummary {
        id: row.get("id")?,
        title: row.get("title")?,
        severity: known(row, "severity")?,
        status,
        attention: Attention::of(status, last, owner.as_deref(), day(row, "due")?, today),
        owner,
        due: row.get("due")?,
        asset: row.get("asset")?,
        assets: row.get("assets")?,
    })
}

/// Reads the newest step from a row that may have none.
fn read_last_step(row: &Row<'_>) -> rusqlite::Result<Option<LastStep>> {
    let kind: Option<String> = row.get("kind")?;
    match kind {
        None => Ok(None),
        Some(_) => Ok(Some(LastStep {
            kind: known(row, "kind")?,
            review_on: day(row, "review_on")?,
        })),
    }
}

fn last_step(step: &Step) -> LastStep {
    LastStep {
        kind: step.kind,
        review_on: step.review_on.as_deref().and_then(|day| day.parse().ok()),
    }
}

fn read_write_up(row: &Row<'_>) -> rusqlite::Result<WriteUp> {
    let id: i64 = row.get("id")?;
    Ok(WriteUp {
        key: id.to_string(),
        own: true,
        title: row.get("title")?,
        severity: known(row, "severity")?,
        technique: row.get("technique")?,
        problem: prose(row, "problem")?,
        impact: prose(row, "impact")?,
        fix: prose(row, "fix")?,
        sources: prose(row, "sources")?,
    })
}
