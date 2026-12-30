//! Saving and finding assessments, their checklists and their test logs.

use std::collections::HashMap;

use niteni_core::{
    Checked, Mention,
    assessment::{Assessment, AssessmentInput, AssessmentSummary},
    attack::{self, Matrix},
    coverage::{Cell, coverage},
    log::{Outcome, OutcomeCounts, Test, TestInput},
    stage::{Facts, Progress},
};
use rusqlite::{Row, params};

use crate::{EvidenceOf, FindingFilter, Store, StoreError, findings::OpenFindings, read::known};

/// The columns of `assessment`, without anything that has to be worked out.
struct Saved {
    id: i64,
    title: String,
    goal: String,
    scope: String,
    attack_version: String,
    created_at: String,
    updated_at: String,
}

/// Assessments.
impl Store {
    /// Lists every assessment. The one that changed last comes first.
    pub fn assessments(&self) -> Result<Vec<AssessmentSummary>, StoreError> {
        let mut ticked = self.ticked(None)?;
        let mut outcomes = self.outcomes(None)?;
        let mut unexplained = self.unexplained(None)?;
        let mut open = self.open_findings(None)?;
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM assessment ORDER BY updated_at DESC, id DESC")?;
        let saved = statement
            .query_map([], read_assessment)?
            .collect::<Result<Vec<_>, _>>()?;

        Ok(saved
            .into_iter()
            .map(|saved| {
                let outcomes = outcomes.remove(&saved.id).unwrap_or_default();
                let open = open.remove(&saved.id).unwrap_or_default();
                let facts = facts(
                    &saved.scope,
                    &outcomes,
                    unexplained.remove(&saved.id).unwrap_or_default(),
                    open,
                );
                let progress = Progress::new(ticked.remove(&saved.id).unwrap_or_default(), facts);
                let finished = progress.finished();
                AssessmentSummary {
                    id: saved.id,
                    title: saved.title,
                    goal: saved.goal,
                    finished,
                    stage: progress.stages().get(finished).map(|stage| stage.name),
                    outcomes,
                    open_findings: open.all,
                    updated_at: saved.updated_at,
                }
            })
            .collect())
    }

    /// Loads one assessment with its checklists, test log, findings and matrix.
    pub fn assessment(&self, id: i64) -> Result<Assessment, StoreError> {
        let saved = self.saved(id)?;
        let progress = self.progress(&saved)?;
        let tests = self.tests_where("assessment_id = ?1", params![id])?;
        let findings = self.findings(&FindingFilter {
            assessment: Some(id),
            ..FindingFilter::default()
        })?;
        Ok(Assessment {
            id: saved.id,
            title: saved.title,
            goal: saved.goal,
            scope: saved.scope,
            attack_version: saved.attack_version,
            finished: progress.finished(),
            stages: progress.stages(),
            tests_blocked: progress.may_log_tests().err().map(|blocked| blocked.0),
            coverage: coverage(&tests),
            tests,
            findings,
            created_at: saved.created_at,
            updated_at: saved.updated_at,
        })
    }

    /// Starts an assessment with an empty checklist, log and matrix.
    pub fn add_assessment(
        &self,
        input: &Checked<AssessmentInput>,
    ) -> Result<Assessment, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "INSERT INTO assessment (title, goal, scope, attack_version)
                 VALUES (?1, ?2, ?3, ?4)",
                params![input.title, input.goal, input.scope, attack::CURRENT],
            )?;
            store.assessment(store.conn.last_insert_rowid())
        })
    }

    /// Replaces the name, goal and scope.
    pub fn update_assessment(
        &self,
        id: i64,
        input: &Checked<AssessmentInput>,
    ) -> Result<Assessment, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "UPDATE assessment SET title = ?2, goal = ?3, scope = ?4 WHERE id = ?1",
                params![id, input.title, input.goal, input.scope],
            )?;
            store.changed(id)
        })
    }

    /// Deletes an assessment with its checklist and test log. Its findings stay,
    /// because the weaknesses are still there.
    pub fn delete_assessment(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM assessment WHERE id = ?1", id)
    }

    /// Ticks or unticks one check. Ticking follows the rules in niteni-core.
    pub fn set_check(&self, id: i64, key: &str, done: bool) -> Result<Assessment, StoreError> {
        self.in_one_go(|store| {
            if done {
                store.progress(&store.saved(id)?)?.may_tick(key)?;
                store.conn.execute(
                    "INSERT OR IGNORE INTO assessment_check (assessment_id, key) VALUES (?1, ?2)",
                    params![id, key],
                )?;
            } else {
                store.conn.execute(
                    "DELETE FROM assessment_check WHERE assessment_id = ?1 AND key = ?2",
                    params![id, key],
                )?;
            }
            store.changed(id)
        })
    }
}

/// The test log.
impl Store {
    /// Finds the tests of a technique and its sub-techniques in every assessment,
    /// newest first.
    pub fn tests_of(&self, technique: &str) -> Result<Vec<Test>, StoreError> {
        self.tests_where(
            "technique = ?1 OR substr(technique, 1, length(?1) + 1) = ?1 || '.'",
            params![technique],
        )
    }

    /// Works out the matrix of all assessments together.
    pub fn coverage(&self) -> Result<Vec<Cell>, StoreError> {
        Ok(coverage(&self.tests_where("true", params![])?))
    }

    /// Logs a test. Refused until the scope is approved.
    pub fn add_test(&self, assessment: i64, input: &TestInput) -> Result<Assessment, StoreError> {
        self.in_one_go(|store| {
            store.progress(&store.saved(assessment)?)?.may_log_tests()?;
            let test = input.check(store.matrix_of(assessment)?)?;
            store.conn.execute(
                "INSERT INTO test (assessment_id, asset_id, technique, tactic, activity, outcome,
                                   seen, happened_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                params![
                    assessment,
                    store.asset_named(&test.asset_name())?,
                    test.technique,
                    test.tactic,
                    test.activity,
                    test.outcome.as_str(),
                    test.seen,
                    test.at,
                ],
            )?;
            store.changed(assessment)
        })
    }

    /// Replaces a logged test, for example when blue has looked for it.
    pub fn update_test(&self, id: i64, input: &TestInput) -> Result<Assessment, StoreError> {
        self.in_one_go(|store| {
            let assessment = store.assessment_of(id)?;
            let test = input.check(store.matrix_of(assessment)?)?;
            store.conn.execute(
                "UPDATE test
                 SET asset_id = ?2, technique = ?3, tactic = ?4, activity = ?5, outcome = ?6,
                     seen = ?7, happened_at = ?8,
                     updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                 WHERE id = ?1",
                params![
                    id,
                    store.asset_named(&test.asset_name())?,
                    test.technique,
                    test.tactic,
                    test.activity,
                    test.outcome.as_str(),
                    test.seen,
                    test.at,
                ],
            )?;
            store.changed(assessment)
        })
    }

    /// Deletes a logged test.
    pub fn delete_test(&self, id: i64) -> Result<Assessment, StoreError> {
        self.in_one_go(|store| {
            let assessment = store.assessment_of(id)?;
            store.conn.execute("DELETE FROM test WHERE id = ?1", [id])?;
            store.changed(assessment)
        })
    }
}

/// Smaller steps that the functions above share.
impl Store {
    fn saved(&self, id: i64) -> Result<Saved, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM assessment WHERE id = ?1")?;
        Ok(statement.query_row([id], read_assessment)?)
    }

    /// Remembers that an assessment changed, and loads it again.
    fn changed(&self, id: i64) -> Result<Assessment, StoreError> {
        self.conn.execute(
            "UPDATE assessment SET updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
             WHERE id = ?1",
            [id],
        )?;
        self.assessment(id)
    }

    /// Combines the ticked checks of an assessment with what is known about it.
    fn progress(&self, saved: &Saved) -> Result<Progress, StoreError> {
        let id = saved.id;
        let facts = facts(
            &saved.scope,
            &self.outcomes(Some(id))?.remove(&id).unwrap_or_default(),
            self.unexplained(Some(id))?.remove(&id).unwrap_or_default(),
            self.open_findings(Some(id))?
                .remove(&id)
                .unwrap_or_default(),
        );
        let ticked = self.ticked(Some(id))?.remove(&id).unwrap_or_default();
        Ok(Progress::new(ticked, facts))
    }

    /// The matrix of the ATT&CK version that an assessment was started with.
    fn matrix_of(&self, assessment: i64) -> Result<&'static Matrix, StoreError> {
        // Versions are never removed, so an unknown one comes from a newer Niteni.
        attack::matrix(&self.saved(assessment)?.attack_version).ok_or(StoreError::NewerVersion)
    }

    fn assessment_of(&self, test: i64) -> Result<i64, StoreError> {
        Ok(self.conn.query_row(
            "SELECT assessment_id FROM test WHERE id = ?1",
            [test],
            |row| row.get(0),
        )?)
    }

    /// The ticked checks of one assessment, or of all.
    fn ticked(&self, only: Option<i64>) -> Result<HashMap<i64, Vec<String>>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT assessment_id, key FROM assessment_check
             WHERE ?1 IS NULL OR assessment_id = ?1",
        )?;
        let mut rows = statement.query([only])?;
        let mut ticked: HashMap<i64, Vec<String>> = HashMap::new();
        while let Some(row) = rows.next()? {
            ticked.entry(row.get(0)?).or_default().push(row.get(1)?);
        }
        Ok(ticked)
    }

    /// How the tests of one assessment turned out, or of all.
    fn outcomes(&self, only: Option<i64>) -> Result<HashMap<i64, OutcomeCounts>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT assessment_id, outcome, count(*) FROM test
             WHERE ?1 IS NULL OR assessment_id = ?1
             GROUP BY assessment_id, outcome",
        )?;
        let mut rows = statement.query([only])?;
        let mut outcomes: HashMap<i64, OutcomeCounts> = HashMap::new();
        while let Some(row) = rows.next()? {
            let counts = outcomes.entry(row.get(0)?).or_default();
            counts.add(known(row, "outcome")?, row.get(2)?);
        }
        Ok(outcomes)
    }

    /// How many missed tests of one assessment, or of all, have neither a finding nor a
    /// note.
    fn unexplained(&self, only: Option<i64>) -> Result<HashMap<i64, u32>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT assessment_id, count(*) FROM test
             WHERE (?1 IS NULL OR assessment_id = ?1) AND outcome = 'missed' AND seen = ''
               AND NOT EXISTS (SELECT 1 FROM finding WHERE test_id = test.id)
             GROUP BY assessment_id",
        )?;
        let unexplained = statement
            .query_map([only], |row| Ok((row.get(0)?, row.get(1)?)))?
            .collect::<Result<_, _>>()?;
        Ok(unexplained)
    }

    /// Finds tests, newest first. `condition` is always written in this crate, never
    /// taken from anyone's input.
    pub(crate) fn tests_where(
        &self,
        condition: &'static str,
        values: impl rusqlite::Params,
    ) -> Result<Vec<Test>, StoreError> {
        let mut statement = self.conn.prepare_cached(&format!(
            "SELECT test.*, asset.name AS asset,
                    EXISTS (SELECT 1 FROM finding WHERE test_id = test.id) AS has_findings,
                    EXISTS (SELECT 1 FROM evidence WHERE test_id = test.id) AS has_evidence
             FROM test JOIN asset ON asset.id = asset_id
             WHERE {condition}
             ORDER BY happened_at DESC, test.id DESC"
        ))?;
        let mut rows = statement.query(values)?;
        let mut tests = Vec::new();
        while let Some(row) = rows.next()? {
            let mut test = read_test(row)?;
            // Most tests have neither, so asking for each one would be slow.
            if row.get("has_findings")? {
                test.findings = self.findings_from(test.id)?;
            }
            if row.get("has_evidence")? {
                test.evidence = self.evidence_of(EvidenceOf::Test(test.id))?;
            }
            tests.push(test);
        }
        Ok(tests)
    }

    fn findings_from(&self, test: i64) -> Result<Vec<Mention>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT id, title FROM finding WHERE test_id = ?1 ORDER BY id")?;
        let findings = statement
            .query_map([test], |row| {
                Ok(Mention {
                    id: row.get("id")?,
                    name: row.get("title")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(findings)
    }
}

fn facts(scope: &str, outcomes: &OutcomeCounts, unexplained: u32, open: OpenFindings) -> Facts {
    Facts {
        has_scope: !scope.is_empty(),
        tests: outcomes.total(),
        unchecked: outcomes.unchecked,
        unexplained,
        unplanned: open.unplanned,
        unfixed: open.all,
    }
}

fn read_assessment(row: &Row<'_>) -> rusqlite::Result<Saved> {
    Ok(Saved {
        id: row.get("id")?,
        title: row.get("title")?,
        goal: row.get("goal")?,
        scope: row.get("scope")?,
        attack_version: row.get("attack_version")?,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
    })
}

fn read_test(row: &Row<'_>) -> rusqlite::Result<Test> {
    let outcome: Outcome = known(row, "outcome")?;
    Ok(Test {
        id: row.get("id")?,
        assessment_id: row.get("assessment_id")?,
        asset_id: row.get("asset_id")?,
        asset: row.get("asset")?,
        technique: row.get("technique")?,
        tactic: row.get("tactic")?,
        activity: row.get("activity")?,
        outcome,
        unnoticed: outcome.went_unnoticed(),
        seen: row.get("seen")?,
        at: row.get("happened_at")?,
        findings: Vec::new(),
        evidence: Vec::new(),
    })
}
