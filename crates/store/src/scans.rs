//! Importing, reading and comparing scans.

use std::{
    collections::HashMap,
    io::{Read, Write},
};

use flate2::{Compression, read::GzDecoder, write::GzEncoder};
use niteni_core::{
    Checked, FieldError,
    asset::found_by_scan,
    evidence::checksum,
    scan::{self, Comparison, Host, LastSeen, Port, SavedScan, Scan, ScanSummary, compare, hints},
};
use rusqlite::{OptionalExtension, Row, params};

use crate::{Store, StoreError};

const SELECT: &str =
    "SELECT id, name, sha256, scanner, args, started_at, finished_at, ranges, tried,
            imported_at,
            (SELECT count(*) FROM scan_host WHERE scan_id = scan.id) AS hosts,
            (SELECT count(*) FROM scan_host JOIN scan_port ON host_id = scan_host.id
             WHERE scan_id = scan.id AND state = 'open') AS open
     FROM scan";

/// A row of `scan`, without its hosts and its original file.
struct Saved {
    summary: ScanSummary,
    sha256: String,
    /// Has everything but the hosts.
    scan: Scan,
}

impl Store {
    /// Lists every scan, the newest first.
    pub fn scans(&self) -> Result<Vec<ScanSummary>, StoreError> {
        let mut statement = self.conn.prepare_cached(&format!(
            "{SELECT} ORDER BY coalesce(started_at, imported_at) DESC, id DESC"
        ))?;
        let scans = statement
            .query_map([], |row| Ok(read_scan(row)?.summary))?
            .collect::<Result<_, _>>()?;
        Ok(scans)
    }

    /// Loads one scan with everything that was found.
    pub fn scan(&self, id: i64) -> Result<SavedScan, StoreError> {
        let saved = self.saved_scan(id)?;
        let hosts = self.hosts(id)?;
        Ok(SavedScan {
            summary: saved.summary,
            sha256: saved.sha256,
            hints: hints(&hosts),
            hosts,
        })
    }

    /// Imports a result file from nmap. Either all of it is saved, or nothing.
    ///
    /// Hosts that are known already are linked to their asset. With `add_assets`, the
    /// others become new assets.
    pub fn import_scan(
        &self,
        name: &Checked<String>,
        file: &[u8],
        add_assets: bool,
    ) -> Result<SavedScan, StoreError> {
        let refuse = |message: &str| StoreError::Invalid(vec![FieldError::new("file", message)]);
        let scan = scan::read(file).map_err(|error| refuse(error.as_text()))?;
        let sha256 = checksum(file);
        self.in_one_go(|store| {
            let known: Option<String> = store
                .conn
                .query_row(
                    "SELECT name FROM scan WHERE sha256 = ?1",
                    [&sha256],
                    |row| row.get(0),
                )
                .optional()?;
            if let Some(known) = known {
                return Err(refuse(&format!(
                    "This file is here already, under the name {known}."
                )));
            }

            store.conn.execute(
                "INSERT INTO scan (name, sha256, scanner, args, started_at, finished_at, ranges,
                                   tried, original)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
                params![
                    name.as_str(),
                    sha256,
                    scan.scanner,
                    scan.args,
                    scan.started_at,
                    scan.finished_at,
                    scan.ranges.to_string(),
                    scan.tried,
                    pack(file)?,
                ],
            )?;
            let id = store.conn.last_insert_rowid();
            for host in &scan.hosts {
                store.add_host(id, host, add_assets)?;
            }
            store.scan(id)
        })
    }

    fn add_host(&self, scan: i64, host: &Host, add_assets: bool) -> Result<(), StoreError> {
        let known: Option<i64> = self
            .conn
            .prepare_cached(
                "SELECT id FROM asset WHERE name = ?1 OR name = ?2
                 ORDER BY name = ?1 DESC LIMIT 1",
            )?
            .query_row([host.label(), &host.address], |row| row.get(0))
            .optional()?;
        let asset = match known {
            Some(id) => Some(id),
            None if add_assets => match found_by_scan(host.label()) {
                Some(asset) => Some(self.add_asset(&asset)?.id),
                None => None,
            },
            None => None,
        };
        self.conn
            .prepare_cached(
                "INSERT INTO scan_host (scan_id, asset_id, address, name) VALUES (?1, ?2, ?3, ?4)",
            )?
            .execute(params![scan, asset, host.address, host.name])?;
        let id = self.conn.last_insert_rowid();
        for port in &host.ports {
            self.conn
                .prepare_cached(
                    "INSERT OR IGNORE INTO scan_port (host_id, number, protocol, state, service,
                                                      product, tls, weakest)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                )?
                .execute(params![
                    id,
                    port.number,
                    port.protocol,
                    port.state,
                    port.service,
                    port.product,
                    port.tls.join(","),
                    port.weakest,
                ])?;
        }
        Ok(())
    }

    /// Gives the file back exactly as it was imported.
    pub fn original_scan(&self, id: i64) -> Result<Vec<u8>, StoreError> {
        let packed: Vec<u8> =
            self.conn
                .query_row("SELECT original FROM scan WHERE id = ?1", [id], |row| {
                    row.get(0)
                })?;
        let mut file = Vec::new();
        GzDecoder::new(&packed[..]).read_to_end(&mut file)?;
        Ok(file)
    }

    /// Deletes a scan. The assets that it added stay.
    pub fn delete_scan(&self, id: i64) -> Result<(), StoreError> {
        self.delete_one("DELETE FROM scan WHERE id = ?1", id)
    }

    /// Compares two scans. The order in which they are given says which one is older.
    pub fn compare_scans(&self, before: i64, after: i64) -> Result<Comparison, StoreError> {
        let load = |id| {
            let mut scan = self.saved_scan(id)?.scan;
            scan.hosts = self.hosts(id)?;
            Ok::<_, StoreError>(scan)
        };
        Ok(compare(&load(before)?, &load(after)?))
    }

    /// What the newest scan that saw an asset says about it.
    pub fn last_seen(&self, asset: i64) -> Result<Option<LastSeen>, StoreError> {
        let newest: Option<(i64, i64)> = self
            .conn
            .prepare_cached(
                "SELECT scan_id, scan_host.id FROM scan_host JOIN scan ON scan.id = scan_id
                 WHERE asset_id = ?1
                 ORDER BY coalesce(started_at, imported_at) DESC, scan_host.id DESC LIMIT 1",
            )?
            .query_row([asset], |row| Ok((row.get(0)?, row.get(1)?)))
            .optional()?;
        let Some((scan, host)) = newest else {
            return Ok(None);
        };
        let scan = self.saved_scan(scan)?.summary;
        let mut hosts = self.hosts_where("scan_host.id = ?1", host)?;
        Ok(hosts.pop().map(|host| LastSeen { scan, host }))
    }

    /// Links hosts in earlier scans to an asset that was added or renamed later.
    pub(crate) fn link_scans(&self, asset: i64, name: &str) -> Result<(), StoreError> {
        self.conn
            .prepare_cached(
                "UPDATE scan_host SET asset_id = ?1
                 WHERE asset_id IS NULL AND (name = ?2 OR address = ?2)",
            )?
            .execute(params![asset, name])?;
        Ok(())
    }

    fn saved_scan(&self, id: i64) -> Result<Saved, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached(&format!("{SELECT} WHERE id = ?1"))?;
        Ok(statement.query_row([id], read_scan)?)
    }

    fn hosts(&self, scan: i64) -> Result<Vec<Host>, StoreError> {
        self.hosts_where("scan_id = ?1", scan)
    }

    /// `condition` is always written in this file, never taken from anyone's input.
    fn hosts_where(&self, condition: &'static str, value: i64) -> Result<Vec<Host>, StoreError> {
        let mut ports: HashMap<i64, Vec<Port>> = HashMap::new();
        let mut statement = self.conn.prepare_cached(&format!(
            "SELECT scan_port.* FROM scan_port JOIN scan_host ON scan_host.id = host_id
             WHERE {condition} ORDER BY host_id, number, protocol"
        ))?;
        let mut rows = statement.query([value])?;
        while let Some(row) = rows.next()? {
            ports
                .entry(row.get("host_id")?)
                .or_default()
                .push(read_port(row)?);
        }

        let mut statement = self.conn.prepare_cached(&format!(
            "SELECT id, asset_id, address, name FROM scan_host WHERE {condition} ORDER BY id"
        ))?;
        let hosts = statement
            .query_map([value], |row| {
                Ok(Host {
                    address: row.get("address")?,
                    name: row.get("name")?,
                    asset_id: row.get("asset_id")?,
                    ports: ports.remove(&row.get("id")?).unwrap_or_default(),
                })
            })?
            .collect::<Result<_, _>>()?;
        Ok(hosts)
    }
}

/// Scan files repeat themselves a lot, so they become about twenty times smaller.
fn pack(file: &[u8]) -> Result<Vec<u8>, StoreError> {
    let mut packed = GzEncoder::new(Vec::new(), Compression::default());
    packed.write_all(file)?;
    Ok(packed.finish()?)
}

fn read_scan(row: &Row<'_>) -> rusqlite::Result<Saved> {
    let ranges: String = row.get("ranges")?;
    let scan = Scan {
        scanner: row.get("scanner")?,
        args: row.get("args")?,
        started_at: row.get("started_at")?,
        finished_at: row.get("finished_at")?,
        ranges: ranges.parse().unwrap_or_default(),
        hosts: Vec::new(),
        tried: row.get("tried")?,
    };
    Ok(Saved {
        summary: ScanSummary {
            id: row.get("id")?,
            name: row.get("name")?,
            scanner: scan.scanner.clone(),
            args: scan.args.clone(),
            started_at: scan.started_at.clone(),
            range: scan.ranges.count(),
            hosts: row.get("hosts")?,
            tried: scan.tried,
            open: row.get("open")?,
            imported_at: row.get("imported_at")?,
        },
        sha256: row.get("sha256")?,
        scan,
    })
}

fn read_port(row: &Row<'_>) -> rusqlite::Result<Port> {
    let tls: String = row.get("tls")?;
    Ok(Port {
        protocol: row.get("protocol")?,
        number: row.get("number")?,
        state: row.get("state")?,
        service: row.get("service")?,
        product: row.get("product")?,
        tls: tls
            .split(',')
            .filter(|version| !version.is_empty())
            .map(str::to_owned)
            .collect(),
        weakest: row.get("weakest")?,
    })
}
