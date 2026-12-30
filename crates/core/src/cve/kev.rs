//! Reads the list of vulnerabilities that attackers are known to use. CISA publishes it
//! as a file, the Known Exploited Vulnerabilities Catalog.

use jiff::civil::Date;
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use super::is_cve_name;
use crate::FieldError;

/// The whole list.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Kev {
    /// The version of the list, for example `2026.12.28`.
    pub version: String,
    /// Everything on it.
    pub entries: Vec<KevEntry>,
}

/// One vulnerability on the list.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct KevEntry {
    /// Its official name.
    pub name: String,
    /// The day it was added to the list.
    pub added: String,
}

/// What Niteni knows about its copy of the list.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct KevStatus {
    /// The version of the list.
    pub version: String,
    /// How many vulnerabilities are on it.
    pub count: u32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct File {
    catalog_version: String,
    vulnerabilities: Vec<Line>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Line {
    #[serde(rename = "cveID")]
    cve_id: String,
    date_added: String,
}

/// Reads the JSON file. The other formats of the list have less in them.
pub fn read_kev(file: &[u8]) -> Result<Kev, Vec<FieldError>> {
    let refuse = || {
        vec![FieldError::new(
            "file",
            "This isn't the list from CISA. Choose the file \
             known_exploited_vulnerabilities.json.",
        )]
    };
    let file: File = serde_json::from_slice(file).map_err(|_| refuse())?;
    let entries: Vec<_> = file
        .vulnerabilities
        .into_iter()
        .map(|line| KevEntry {
            name: line.cve_id,
            added: line.date_added,
        })
        .filter(|entry| is_cve_name(&entry.name) && entry.added.parse::<Date>().is_ok())
        .collect();
    if entries.is_empty() {
        return Err(refuse());
    }
    Ok(Kev {
        version: file.catalog_version.chars().take(40).collect(),
        entries,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_list_is_read() {
        let kev = read_kev(include_bytes!("../../tests/cves/kev.json")).unwrap();
        assert_eq!(kev.version, "2099.02.03");
        assert_eq!(kev.entries.len(), 2);
        assert_eq!(kev.entries[0].name, "CVE-2099-10001");
        assert_eq!(kev.entries[0].added, "2099-02-03");
    }

    #[test]
    fn something_else_is_refused() {
        for other in [
            &b""[..],
            b"{}",
            br#"{"catalogVersion": "1", "vulnerabilities": []}"#,
            br#"{"catalogVersion": "1", "vulnerabilities": [{"cveID": "x", "dateAdded": "y"}]}"#,
        ] {
            assert!(read_kev(other).is_err());
        }
    }
}
