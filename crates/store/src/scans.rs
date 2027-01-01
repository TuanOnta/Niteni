//! Importing, reading and comparing scans.

use std::{
    collections::HashMap,
    io::{Read, Write},
};

use flate2::{Compression, read::GzDecoder, write::GzEncoder};
use niteni_core::{
    Checked, FieldError,
    evidence::checksum,
    scan::{self, Comparison, Host, Port, SavedScan, Scan, ScanSummary, compare, hints},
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
    pub fn import_scan(
        &self,
        name: &Checked<String>,
        file: &[u8],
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
                store.add_host(id, host)?;
            }
            store.scan(id)
        })
    }

    fn add_host(&self, scan: i64, host: &Host) -> Result<(), StoreError> {
        self.conn
            .prepare_cached("INSERT INTO scan_host (scan_id, address, name) VALUES (?1, ?2, ?3)")?
            .execute(params![scan, host.address, host.name])?;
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

    /// Deletes a scan with its hosts and its original file.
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

    fn saved_scan(&self, id: i64) -> Result<Saved, StoreError> {
        let mut statement = self
            .conn
            .prepare_cached(&format!("{SELECT} WHERE id = ?1"))?;
        Ok(statement.query_row([id], read_scan)?)
    }

    fn hosts(&self, scan: i64) -> Result<Vec<Host>, StoreError> {
        let mut ports: HashMap<i64, Vec<Port>> = HashMap::new();
        let mut statement = self.conn.prepare_cached(
            "SELECT scan_port.* FROM scan_port JOIN scan_host ON scan_host.id = host_id
             WHERE scan_id = ?1 ORDER BY host_id, number, protocol",
        )?;
        let mut rows = statement.query([scan])?;
        while let Some(row) = rows.next()? {
            ports
                .entry(row.get("host_id")?)
                .or_default()
                .push(read_port(row)?);
        }

        let mut statement = self.conn.prepare_cached(
            "SELECT id, address, name FROM scan_host WHERE scan_id = ?1 ORDER BY id",
        )?;
        let hosts = statement
            .query_map([scan], |row| {
                Ok(Host {
                    address: row.get("address")?,
                    name: row.get("name")?,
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
