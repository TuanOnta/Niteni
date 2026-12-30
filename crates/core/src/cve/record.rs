//! Reads the official record of a vulnerability, in the CVE Record Format 5.
//!
//! People paste it from `cveawg.mitre.org`. Every organisation fills it in a little
//! differently, so whatever is missing or unusual is left out instead of refused.

use serde_json::Value;

use super::{CveInput, Exploitation, is_cve_name, score};
use crate::FieldError;

/// Longer lists of products don't help anyone.
const AFFECTED_MAX: usize = 40;
const SOURCES_MAX: usize = 20;

/// Turns an official record into a form that is filled in.
pub fn read_record(text: &str) -> Result<CveInput, Vec<FieldError>> {
    let refuse = |message: &str| vec![FieldError::new("record", message)];
    let record: Value = serde_json::from_str(text.trim())
        .map_err(|_| refuse("This isn't a complete record. Copy all of the text."))?;
    let name = text_at(&record, "/cveMetadata/cveId");
    if !is_cve_name(name) {
        return Err(refuse("This is not an official CVE record."));
    }
    if text_at(&record, "/cveMetadata/state") == "REJECTED" {
        return Err(refuse(&format!(
            "{name} was rejected. It isn't a vulnerability any more."
        )));
    }

    // The record of the finder comes first. Others may add to it.
    let finder = &record["containers"]["cna"];
    let others = list(&record["containers"]["adp"]);
    let everyone: Vec<&Value> = std::iter::once(finder).chain(others).collect();
    let metrics: Vec<&Value> = everyone
        .iter()
        .flat_map(|container| list(&container["metrics"]))
        .collect();

    let kev_added = other_metric(&metrics, "kev")
        .map(|kev| text_at(kev, "/dateAdded"))
        .unwrap_or_default();
    Ok(CveInput {
        title: text_at(finder, "/title").to_owned(),
        summary: english(&finder["descriptions"]).trim().to_owned(),
        vector: vector(&metrics),
        exploitation: exploitation(&metrics),
        // Some records add a time to the day.
        kev_added: kev_added.chars().take(10).collect(),
        affected: affected(&everyone),
        sources: sources(finder),
        ..CveInput::only_named(name)
    })
}

fn text_at<'a>(value: &'a Value, path: &str) -> &'a str {
    value.pointer(path).and_then(Value::as_str).unwrap_or("")
}

fn list(value: &Value) -> impl Iterator<Item = &Value> {
    value.as_array().into_iter().flatten()
}

fn english(texts: &Value) -> &str {
    list(texts)
        .find(|text| text_at(text, "/lang").starts_with("en"))
        .map(|text| text_at(text, "/value"))
        .unwrap_or("")
}

/// The newest kind of CVSS that has a vector.
fn vector(metrics: &[&Value]) -> String {
    ["cvssV4_0", "cvssV3_1", "cvssV3_0"]
        .iter()
        .flat_map(|kind| metrics.iter().map(move |metric| &metric[*kind]))
        .map(|metric| text_at(metric, "/vectorString"))
        .find(|vector| score(vector).is_some())
        .unwrap_or("")
        .to_owned()
}

/// CISA adds what it knows as a metric with a name of its own.
fn other_metric<'a>(metrics: &[&'a Value], name: &str) -> Option<&'a Value> {
    metrics
        .iter()
        .map(|metric| &metric["other"])
        .find(|other| text_at(other, "/type") == name)
        .map(|other| &other["content"])
}

fn exploitation(metrics: &[&Value]) -> Exploitation {
    let known = other_metric(metrics, "ssvc").and_then(|ssvc| {
        list(&ssvc["options"])
            .map(|option| text_at(option, "/Exploitation"))
            .find(|value| !value.is_empty())
    });
    match known.map(str::to_lowercase).as_deref() {
        Some("active") => Exploitation::Active,
        Some("poc" | "public poc") => Exploitation::Proof,
        Some("none") => Exploitation::NoSign,
        _ => Exploitation::Unknown,
    }
}

/// One line for each product, for example `Example Server: 1.0 up to 1.4.2`.
fn affected(everyone: &[&Value]) -> String {
    let mut lines: Vec<String> = Vec::new();
    for product in everyone.iter().flat_map(|one| list(&one["affected"])) {
        let known = |path| Some(text_at(product, path)).filter(|name| !matches!(*name, "" | "n/a"));
        let Some(name) = known("/product").or_else(|| known("/packageName")) else {
            continue;
        };
        let versions: Vec<_> = list(&product["versions"])
            .filter(|version| text_at(version, "/status") == "affected")
            .filter_map(range)
            .collect();
        let fixed: Vec<_> = list(&product["versions"])
            .filter(|version| text_at(version, "/status") == "unaffected")
            .map(|version| text_at(version, "/version"))
            .filter(|version| !version.is_empty())
            .collect();
        let line = match (versions.is_empty(), fixed.is_empty()) {
            (false, _) => format!("{name}: {}", versions.join("; ")),
            // Without versions, the product counts as affected only if it says so.
            _ if text_at(product, "/defaultStatus") != "affected" => continue,
            (_, true) => name.to_owned(),
            (_, false) => format!("{name}: fixed in {}", fixed.join(", ")),
        };
        if !lines.contains(&line) {
            lines.push(line);
        }
    }
    lines.truncate(AFFECTED_MAX);
    lines.join("\n")
}

fn range(version: &Value) -> Option<String> {
    let from = text_at(version, "/version");
    let before = text_at(version, "/lessThan");
    let last = text_at(version, "/lessThanOrEqual");
    let from_text = if matches!(from, "0" | "*" | "") {
        "all"
    } else {
        from
    };
    let mut text = match (before, last) {
        _ if from == "n/a" => return None,
        ("", "") => from_text.to_owned(),
        (before, "") if before.contains('*') => format!("{from_text} and newer"),
        (before, "") => format!("{from_text} up to, but not including, {before}"),
        (_, last) if last.contains('*') => format!("{from_text} and newer"),
        (_, last) => format!("{from_text} up to {last}"),
    };
    let fixed: Vec<_> = list(&version["changes"])
        .filter(|change| text_at(change, "/status") == "unaffected")
        .map(|change| text_at(change, "/at"))
        .filter(|at| !at.is_empty() && *at != before)
        .collect();
    if !fixed.is_empty() {
        text.push_str(&format!(" (fixed in {})", fixed.join(", ")));
    }
    Some(text)
}

/// Advice from the maker comes first.
fn sources(finder: &Value) -> String {
    let is_from_maker =
        |source: &&Value| list(&source["tags"]).any(|tag| tag.as_str() == Some("vendor-advisory"));
    let all: Vec<_> = list(&finder["references"]).collect();
    let mut lines: Vec<&str> = Vec::new();
    let first = all.iter().copied().filter(|source| is_from_maker(source));
    for source in first.chain(all.iter().copied()) {
        let url = text_at(source, "/url");
        if !url.is_empty() && !lines.contains(&url) {
            lines.push(url);
        }
    }
    lines.truncate(SOURCES_MAX);
    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;

    const RECORD: &str = include_str!("../../tests/cves/CVE-2099-10001.json");

    #[test]
    fn an_official_record_fills_the_form() {
        let input = read_record(RECORD).unwrap();
        assert_eq!(input.name, "CVE-2099-10001");
        assert_eq!(input.title, "Example Server lets anyone read files");
        assert!(input.summary.starts_with("Example Server 1.0"));
        assert_eq!(input.exploitation, Exploitation::Active);
        assert_eq!(input.kev_added, "2099-02-03");
        assert!(input.vector.starts_with("CVSS:3.1/"));
        assert_eq!(
            input.affected,
            "Example Server: 1.0 up to, but not including, 1.4.3 (fixed in 1.2.9); 2.0 up to 2.1.0\n\
             Example Appliance"
        );
        assert_eq!(
            input.sources.lines().next(),
            Some("https://vendor.example.test/advisory/1")
        );
        input.check().unwrap();
    }

    #[test]
    fn something_else_is_refused() {
        for (text, reason) in [
            ("", "isn't a complete record"),
            (&RECORD[..500], "isn't a complete record"),
            ("{}", "not an official CVE record"),
            ("[1, 2]", "not an official CVE record"),
            (
                r#"{"cveMetadata": {"cveId": "CVE-2099-10002", "state": "REJECTED"}}"#,
                "was rejected",
            ),
        ] {
            let message = read_record(text).unwrap_err()[0].message.clone();
            assert!(message.contains(reason), "{message}");
        }
    }

    #[test]
    fn an_almost_empty_record_is_fine() {
        let text = r#"{"cveMetadata": {"cveId": "CVE-2099-10002", "state": "PUBLISHED"},
                       "containers": {"cna": {"affected": [{"product": "n/a"}], "metrics": 5}}}"#;
        assert_eq!(
            read_record(text).unwrap(),
            CveInput::only_named("CVE-2099-10002")
        );
    }
}
