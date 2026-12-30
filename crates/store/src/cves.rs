//! Saving vulnerabilities, and which assets have them.

use std::collections::HashMap;

use niteni_core::{
    Checked, Mention,
    asset::Exposure,
    cve::{
        Advice, AssetCve, AssetState, Candidate, Cve, CveAsset, CveAssetInput, CveInput,
        CveSummary, Exploitation, Facts, Kev, KevStatus, score, severity,
    },
};
use rusqlite::{ErrorCode, Row, params};

use crate::{
    Store, StoreError,
    read::{filled, known, prose},
    settings::KEV_VERSION,
};

/// The state of the linked assets, counted.
#[derive(Debug, Clone, Copy, Default)]
struct Linked {
    all: u32,
    affected: u32,
    unchecked: u32,
    exposed: u32,
}

impl Linked {
    fn add(&mut self, state: AssetState, exposure: Exposure) {
        let open = matches!(state, AssetState::Affected | AssetState::Unchecked);
        self.all += 1;
        self.affected += u32::from(state == AssetState::Affected);
        self.unchecked += u32::from(state == AssetState::Unchecked);
        self.exposed += u32::from(open && exposure == Exposure::Internet);
    }
}

impl Store {
    /// Lists matching vulnerabilities: the most urgent first, then the highest score.
    pub fn cves(&self, search: &str) -> Result<Vec<CveSummary>, StoreError> {
        let mut linked = self.linked()?;
        let mut statement = self.conn.prepare_cached(
            "SELECT * FROM cve
             WHERE ?1 = '' OR instr(fold(name), ?1) OR instr(fold(title), ?1)
                OR instr(fold(affected), ?1)",
        )?;
        let mut cves = statement
            .query_map([search.trim().to_lowercase()], |row| {
                let id = row.get("id")?;
                let linked = linked.remove(&id).unwrap_or_default();
                let score = score_of(row)?;
                Ok(CveSummary {
                    id,
                    name: row.get("name")?,
                    title: row.get("title")?,
                    score,
                    severity: score.map(severity),
                    advice: advice(row, linked)?,
                    affected: linked.affected,
                    unchecked: linked.unchecked,
                })
            })?
            .collect::<Result<Vec<_>, _>>()?;
        cves.sort_by(|a, b| {
            (a.advice.urgency.cmp(&b.advice.urgency))
                .then_with(|| b.score.unwrap_or(0.0).total_cmp(&a.score.unwrap_or(0.0)))
                .then_with(|| b.name.cmp(&a.name))
        });
        Ok(cves)
    }

    /// Loads one vulnerability with its assets.
    pub fn cve(&self, id: i64) -> Result<Cve, StoreError> {
        let assets = self.cve_assets(id)?;
        let mut linked = Linked::default();
        for asset in &assets {
            linked.add(asset.state, asset.exposure);
        }
        let mut statement = self
            .conn
            .prepare_cached("SELECT * FROM cve WHERE id = ?1")?;
        let mut cve = statement.query_row([id], |row| {
            let score = score_of(row)?;
            Ok(Cve {
                id: row.get("id")?,
                name: row.get("name")?,
                title: row.get("title")?,
                summary: prose(row, "summary")?,
                vector: row.get("vector")?,
                score,
                severity: score.map(severity),
                exploitation: known(row, "exploitation")?,
                kev_added: row.get("kev_added")?,
                epss: row.get("epss")?,
                affected: row.get("affected")?,
                sources: prose(row, "sources")?,
                note: prose(row, "note")?,
                advice: advice(row, linked)?,
                assets,
                findings: Vec::new(),
                created_at: row.get("created_at")?,
                updated_at: row.get("updated_at")?,
            })
        })?;
        cve.findings = self.findings_about(&cve.name)?;
        Ok(cve)
    }

    /// Adds a vulnerability. CISA's list is asked too, if there is a copy of it.
    pub fn add_cve(&self, input: &Checked<CveInput>) -> Result<Cve, StoreError> {
        self.in_one_go(|store| {
            store
                .conn
                .execute(
                    "INSERT INTO cve (name, title, summary, vector, exploitation, kev_added, epss,
                                      affected, sources, note)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
                    params![
                        input.name,
                        input.title,
                        input.summary,
                        input.vector,
                        input.exploitation.as_str(),
                        filled(&input.kev_added),
                        epss(input),
                        input.affected,
                        input.sources,
                        input.note,
                    ],
                )
                .map_err(explain)?;
            let id = store.conn.last_insert_rowid();
            store.apply_kev()?;
            store.cve(id)
        })
    }

    /// Replaces what is known about a vulnerability. Its assets stay.
    pub fn update_cve(&self, id: i64, input: &Checked<CveInput>) -> Result<Cve, StoreError> {
        self.in_one_go(|store| {
            store
                .conn
                .execute(
                    "UPDATE cve
                     SET name = ?2, title = ?3, summary = ?4, vector = ?5, exploitation = ?6,
                         kev_added = ?7, epss = ?8, affected = ?9, sources = ?10, note = ?11,
                         updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                     WHERE id = ?1",
                    params![
                        id,
                        input.name,
                        input.title,
                        input.summary,
                        input.vector,
                        input.exploitation.as_str(),
                        filled(&input.kev_added),
                        epss(input),
                        input.affected,
                        input.sources,
                        input.note,
                    ],
                )
                .map_err(explain)?;
            store.cve(id)
        })
    }

    /// Deletes a vulnerability and what is known about its assets.
    pub fn delete_cve(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM cve WHERE id = ?1", id)
    }

    /// Links assets to a vulnerability. They start as not checked. The ones that are
    /// linked already don't change.
    pub fn link_assets(&self, id: i64, names: &[Checked<String>]) -> Result<Cve, StoreError> {
        self.in_one_go(|store| {
            for name in names {
                let asset = store.asset_named(name)?;
                store.conn.execute(
                    "INSERT OR IGNORE INTO cve_asset (cve_id, asset_id, state, note)
                     VALUES (?1, ?2, 'unchecked', '')",
                    params![id, asset],
                )?;
            }
            store.cve_changed(id)
        })
    }

    /// Writes down what someone found out about some of the linked assets.
    pub fn set_cve_assets(
        &self,
        id: i64,
        input: &Checked<CveAssetInput>,
    ) -> Result<Cve, StoreError> {
        self.in_one_go(|store| {
            for asset in &input.assets {
                let changed = store.conn.execute(
                    "UPDATE cve_asset
                     SET state = ?3, note = ?4, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                     WHERE cve_id = ?1 AND asset_id = ?2",
                    params![id, asset, input.state.as_str(), input.note],
                )?;
                if changed == 0 {
                    return Err(StoreError::NotFound);
                }
            }
            store.cve_changed(id)
        })
    }

    /// Takes an asset off the list of a vulnerability.
    pub fn unlink_asset(&self, id: i64, asset: i64) -> Result<Cve, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute(
                "DELETE FROM cve_asset WHERE cve_id = ?1 AND asset_id = ?2",
                params![id, asset],
            )?;
            store.cve_changed(id)
        })
    }

    /// Lists the vulnerabilities that were linked to an asset: what it has comes first.
    pub fn cves_of_asset(&self, asset: i64) -> Result<Vec<AssetCve>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT cve.id, name, title, state, cve_asset.note
             FROM cve_asset JOIN cve ON cve.id = cve_id
             WHERE asset_id = ?1
             ORDER BY CASE state WHEN 'affected' THEN 0 WHEN 'unchecked' THEN 1
                                 WHEN 'fixed' THEN 2 ELSE 3 END, name DESC",
        )?;
        let cves = statement
            .query_map([asset], |row| {
                Ok(AssetCve {
                    cve: Mention {
                        id: row.get("id")?,
                        name: row.get("name")?,
                    },
                    title: row.get("title")?,
                    state: known(row, "state")?,
                    note: row.get("note")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(cves)
    }

    /// Finds assets on which the newest scan saw a product, for example `nginx`. The ones
    /// that are linked already are left out.
    pub fn candidates(&self, id: i64, product: &str) -> Result<Vec<Candidate>, StoreError> {
        let wanted = product.trim().to_lowercase();
        if wanted.is_empty() {
            return Ok(Vec::new());
        }
        let mut statement = self.conn.prepare_cached(
            "SELECT asset.id, asset.name, product, number, protocol
             FROM asset
             JOIN scan_host AS host ON host.id =
                 (SELECT other.id FROM scan_host AS other JOIN scan ON scan.id = other.scan_id
                  WHERE other.asset_id = asset.id
                  ORDER BY coalesce(started_at, imported_at) DESC, other.id DESC LIMIT 1)
             JOIN scan_port ON host_id = host.id
             WHERE state = 'open' AND instr(fold(product), ?2)
               AND NOT EXISTS (SELECT 1 FROM cve_asset WHERE cve_id = ?1 AND asset_id = asset.id)
             ORDER BY asset.name, number",
        )?;
        let mut rows = statement.query(params![id, wanted])?;
        let mut candidates: Vec<Candidate> = Vec::new();
        while let Some(row) = rows.next()? {
            let asset = Mention {
                id: row.get("id")?,
                name: row.get("name")?,
            };
            let product: String = row.get("product")?;
            let number: u16 = row.get("number")?;
            let protocol: String = row.get("protocol")?;
            let seen = format!("{product} on {number}/{protocol}");
            match candidates.last_mut() {
                Some(last) if last.asset.id == asset.id => {
                    last.seen.push_str(", ");
                    last.seen.push_str(&seen);
                }
                _ => candidates.push(Candidate { asset, seen }),
            }
        }
        Ok(candidates)
    }

    /// Replaces the copy of CISA's list, and updates every vulnerability that is on it.
    pub fn import_kev(&self, kev: &Kev) -> Result<KevStatus, StoreError> {
        self.in_one_go(|store| {
            store.conn.execute("DELETE FROM kev", [])?;
            let mut statement = store
                .conn
                .prepare_cached("INSERT OR REPLACE INTO kev (name, added) VALUES (?1, ?2)")?;
            for entry in &kev.entries {
                statement.execute([&entry.name, &entry.added])?;
            }
            store.remember(KEV_VERSION, &kev.version)?;
            store.apply_kev()?;
            store.kev_status()?.ok_or(StoreError::NotFound)
        })
    }

    /// What is known about the copy of CISA's list, if there is one.
    pub fn kev_status(&self) -> Result<Option<KevStatus>, StoreError> {
        let Some(version) = self.setting(KEV_VERSION)? else {
            return Ok(None);
        };
        let count = self
            .conn
            .query_row("SELECT count(*) FROM kev", [], |row| row.get(0))?;
        Ok(Some(KevStatus { version, count }))
    }

    fn apply_kev(&self) -> Result<(), StoreError> {
        self.conn.execute(
            "UPDATE cve
             SET exploitation = 'active',
                 kev_added = (SELECT added FROM kev WHERE kev.name = cve.name)
             WHERE name IN (SELECT name FROM kev)",
            [],
        )?;
        Ok(())
    }

    fn cve_changed(&self, id: i64) -> Result<Cve, StoreError> {
        self.conn.execute(
            "UPDATE cve SET updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?1",
            [id],
        )?;
        self.cve(id)
    }

    fn cve_assets(&self, id: i64) -> Result<Vec<CveAsset>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT asset.id, asset.name, owner, exposure, state, cve_asset.note,
                    cve_asset.updated_at
             FROM cve_asset JOIN asset ON asset.id = asset_id
             WHERE cve_id = ?1
             ORDER BY CASE state WHEN 'affected' THEN 0 WHEN 'unchecked' THEN 1
                                 WHEN 'fixed' THEN 2 ELSE 3 END, name",
        )?;
        let assets = statement
            .query_map([id], |row| {
                Ok(CveAsset {
                    asset: Mention {
                        id: row.get("id")?,
                        name: row.get("name")?,
                    },
                    owner: row.get("owner")?,
                    exposure: known(row, "exposure")?,
                    state: known(row, "state")?,
                    note: row.get("note")?,
                    updated_at: row.get("updated_at")?,
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(assets)
    }

    /// The linked assets of every vulnerability, counted.
    fn linked(&self) -> Result<HashMap<i64, Linked>, StoreError> {
        let mut statement = self.conn.prepare_cached(
            "SELECT cve_id, state, exposure FROM cve_asset JOIN asset ON asset.id = asset_id",
        )?;
        let mut rows = statement.query([])?;
        let mut linked: HashMap<i64, Linked> = HashMap::new();
        while let Some(row) = rows.next()? {
            linked
                .entry(row.get("cve_id")?)
                .or_default()
                .add(known(row, "state")?, known(row, "exposure")?);
        }
        Ok(linked)
    }

    /// Findings that mention a vulnerability by its name.
    pub(crate) fn findings_about(&self, name: &str) -> Result<Vec<Mention>, StoreError> {
        // The name must not be a part of a longer one, such as CVE-2021-1 in CVE-2021-1234.
        let mut statement = self.conn.prepare_cached(
            "SELECT id, title, title || ' ' || problem || ' ' || sources || ' ' AS text
             FROM finding WHERE instr(text, ?1) ORDER BY id DESC",
        )?;
        let findings = statement
            .query_map([name], |row| {
                let text: String = row.get("text")?;
                let mention = Mention {
                    id: row.get("id")?,
                    name: row.get("title")?,
                };
                Ok(mentions(&text, name).then_some(mention))
            })?
            .filter_map(Result::transpose)
            .collect::<Result<_, _>>()?;
        Ok(findings)
    }
}

fn mentions(text: &str, name: &str) -> bool {
    text.match_indices(name).any(|(at, _)| {
        !text[at + name.len()..]
            .chars()
            .next()
            .is_some_and(|next| next.is_ascii_digit())
    })
}

fn epss(input: &Checked<CveInput>) -> Option<f64> {
    input.epss.parse().ok()
}

fn score_of(row: &Row<'_>) -> rusqlite::Result<Option<f64>> {
    let vector: String = row.get("vector")?;
    Ok(score(&vector))
}

fn advice(row: &Row<'_>, linked: Linked) -> rusqlite::Result<Advice> {
    let exploitation: Exploitation = known(row, "exploitation")?;
    Ok(Advice::of(Facts {
        score: score_of(row)?,
        epss: row.get("epss")?,
        exploitation: Some(exploitation),
        assets: linked.all,
        affected: linked.affected,
        unchecked: linked.unchecked,
        exposed: linked.exposed,
    }))
}

fn explain(error: rusqlite::Error) -> StoreError {
    match error.sqlite_error_code() {
        Some(ErrorCode::ConstraintViolation) => StoreError::DuplicateCve,
        _ => error.into(),
    }
}
