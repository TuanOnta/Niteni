//! Collects the records for a report, and saves your own templates.

use std::collections::BTreeSet;

use niteni_core::{
    Checked,
    report::{ReportData, Template, TemplateInput},
};
use rusqlite::{Row, params};

use crate::{FindingFilter, Store, StoreError, read::known};

impl Store {
    /// Collects everything that belongs to an assessment, or every finding.
    pub fn report_data(&self, assessment: Option<i64>) -> Result<ReportData, StoreError> {
        // One view of the records, even when another tab changes something.
        self.in_one_go(|store| {
            let findings = store.findings(&FindingFilter {
                assessment,
                ..FindingFilter::default()
            })?;
            let findings = findings
                .iter()
                .map(|finding| store.finding(finding.id))
                .collect::<Result<Vec<_>, _>>()?;
            let assessment = assessment.map(|id| store.assessment(id)).transpose()?;

            let tested = assessment.iter().flat_map(|one| &one.tests);
            let assets: BTreeSet<i64> = findings
                .iter()
                .flat_map(|finding| finding.assets.iter().map(|asset| asset.id))
                .chain(tested.map(|test| test.asset_id))
                .collect();
            let mut assets = assets
                .into_iter()
                .map(|id| store.asset(id))
                .collect::<Result<Vec<_>, _>>()?;
            assets.sort_by_key(|asset| asset.name.to_lowercase());

            let changed_at = findings
                .iter()
                .map(|finding| &finding.updated_at)
                .chain(assessment.iter().map(|one| &one.updated_at))
                .chain(assets.iter().map(|asset| &asset.updated_at))
                .max()
                .cloned();
            Ok(ReportData {
                assessment,
                findings,
                assets,
                changed_at,
            })
        })
    }

    /// Lists your own templates by name.
    pub fn templates(&self) -> Result<Vec<Template>, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM report_template ORDER BY name COLLATE NOCASE")?;
        let templates = statement
            .query_map([], read_template)?
            .collect::<Result<_, _>>()?;
        Ok(templates)
    }

    /// Adds a template.
    pub fn add_template(&self, input: &Checked<TemplateInput>) -> Result<Template, StoreError> {
        self.conn.execute(
            "INSERT INTO report_template (name, about, body) VALUES (?1, ?2, ?3)",
            params![input.name, input.about.as_str(), input.body],
        )?;
        self.template(self.conn.last_insert_rowid())
    }

    /// Replaces a template.
    pub fn update_template(
        &self,
        id: i64,
        input: &Checked<TemplateInput>,
    ) -> Result<Template, StoreError> {
        self.conn.execute(
            "UPDATE report_template
             SET name = ?2, about = ?3, body = ?4,
                 updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
             WHERE id = ?1",
            params![id, input.name, input.about.as_str(), input.body],
        )?;
        self.template(id)
    }

    /// Deletes a template.
    pub fn delete_template(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM report_template WHERE id = ?1", id)
    }

    fn template(&self, id: i64) -> Result<Template, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM report_template WHERE id = ?1")?;
        Ok(statement.query_row([id], read_template)?)
    }
}

fn read_template(row: &Row<'_>) -> rusqlite::Result<Template> {
    let id: i64 = row.get("id")?;
    Ok(Template {
        key: id.to_string(),
        own: true,
        name: row.get("name")?,
        about: known(row, "about")?,
        text: String::new(),
        body: row.get("body")?,
    })
}
