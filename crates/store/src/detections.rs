//! Saving the detection backlog.

use niteni_core::{
    Checked, Mention,
    detection::{Detection, DetectionInput, DetectionStage, Tried},
};
use rusqlite::{OptionalExtension, Row, params};

use crate::{
    Store, StoreError,
    follow_ups::mention,
    read::{known, prose},
};

const SELECT: &str = "SELECT detection.*, query.name AS query, step.stage, step.at AS stage_since
                      FROM detection
                      JOIN detection_step AS step ON step.id =
                          (SELECT max(id) FROM detection_step WHERE detection_id = detection.id)
                      LEFT JOIN query ON query.id = query_id";

impl Store {
    /// Lists every detection. The one that changed last comes first.
    pub fn detections(&self) -> Result<Vec<Detection>, StoreError> {
        self.read_detections("true", [])
    }

    /// Loads one detection.
    pub fn detection(&self, id: i64) -> Result<Detection, StoreError> {
        self.read_detections("detection.id = ?1", [id])?
            .pop()
            .ok_or(StoreError::NotFound)
    }

    /// Puts a detection on the backlog. It starts as an idea.
    pub fn add_detection(&self, input: &Checked<DetectionInput>) -> Result<Detection, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "INSERT INTO detection (name, technique, look_for, needs, query_id, test_id)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
                params![
                    input.name,
                    input.technique,
                    input.look_for,
                    input.needs,
                    input.query_id,
                    input.test_id
                ],
            )?;
            let id = store.conn.last_insert_rowid();
            store.reach_stage(id, DetectionStage::Idea)?;
            store.detection(id)
        })
    }

    /// Replaces what is known about a detection. It stays in its stage, unless it was live
    /// for another technique.
    pub fn update_detection(
        &self,
        id: i64,
        input: &Checked<DetectionInput>,
    ) -> Result<Detection, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "UPDATE detection
                 SET name = ?2, technique = ?3, look_for = ?4, needs = ?5, query_id = ?6,
                     test_id = ?7, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                 WHERE id = ?1",
                params![
                    id,
                    input.name,
                    input.technique,
                    input.look_for,
                    input.needs,
                    input.query_id,
                    input.test_id
                ],
            )?;
            let detection = store.detection(id)?;
            if detection.stage == DetectionStage::Live && detection.live_blocked.is_some() {
                store.reach_stage(id, DetectionStage::Testing)?;
                return store.detection(id);
            }
            Ok(detection)
        })
    }

    /// Moves a detection on, or back. The rules are in niteni-core.
    pub fn move_detection(&self, id: i64, stage: DetectionStage) -> Result<Detection, StoreError> {
        self.in_one_go(|store| {
            let detection = store.detection(id)?;
            stage.may_be_reached(&detection.technique, detection.newest_test.as_ref())?;
            if detection.stage != stage {
                store.reach_stage(id, stage)?;
            }
            store.detection(id)
        })
    }

    /// Deletes a detection and its history.
    pub fn delete_detection(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM detection WHERE id = ?1", id)
    }

    fn reach_stage(&self, id: i64, stage: DetectionStage) -> Result<(), StoreError> {
        self.conn.execute(
            "INSERT INTO detection_step (detection_id, stage) VALUES (?1, ?2)",
            params![id, stage.as_str()],
        )?;
        self.conn.execute(
            "UPDATE detection SET updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
             WHERE id = ?1",
            [id],
        )?;
        Ok(())
    }

    fn read_detections(
        &self,
        condition: &'static str,
        values: impl rusqlite::Params,
    ) -> Result<Vec<Detection>, StoreError> {
        let mut statement = self.conn.prepare_cached(&format!(
            "{SELECT} WHERE {condition} ORDER BY detection.updated_at DESC, detection.id DESC"
        ))?;
        let mut detections = statement
            .query_map(values, read_detection)?
            .collect::<Result<Vec<_>, _>>()?;
        for detection in &mut detections {
            let newest = self.newest_test_of(&detection.technique)?;
            detection.attention = detection.stage.attention(newest.as_ref());
            detection.live_blocked = DetectionStage::Live
                .may_be_reached(&detection.technique, newest.as_ref())
                .err()
                .map(|blocked| blocked.0);
            detection.newest_test = newest;
        }
        Ok(detections)
    }

    /// The newest test of a technique or one of its sub-techniques.
    fn newest_test_of(&self, technique: &str) -> Result<Option<Tried>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT assessment.id, title, outcome, happened_at
             FROM test JOIN assessment ON assessment.id = assessment_id
             WHERE technique = ?1 OR substr(technique, 1, length(?1) + 1) = ?1 || '.'
             ORDER BY happened_at DESC, test.id DESC LIMIT 1",
        )?;
        let newest = statement
            .query_row([technique], |row| {
                Ok(Tried {
                    assessment: Mention {
                        id: row.get("id")?,
                        name: row.get("title")?,
                    },
                    outcome: known(row, "outcome")?,
                    at: row.get("happened_at")?,
                })
            })
            .optional()?;
        Ok(newest)
    }
}

fn read_detection(row: &Row<'_>) -> rusqlite::Result<Detection> {
    Ok(Detection {
        id: row.get("id")?,
        name: row.get("name")?,
        technique: row.get("technique")?,
        stage: known(row, "stage")?,
        stage_since: row.get("stage_since")?,
        look_for: prose(row, "look_for")?,
        needs: prose(row, "needs")?,
        query: mention(row, "query_id", "query")?,
        test_id: row.get("test_id")?,
        newest_test: None,
        live_blocked: None,
        attention: None,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
    })
}
