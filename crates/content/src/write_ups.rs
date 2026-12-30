//! Ready texts for common findings, from `content/write-ups`.

use std::sync::LazyLock;

use niteni_core::{finding::Severity, lesson::Source, prose::Prose, write_up::WriteUp};
use serde::Deserialize;

use crate::file::{FileError, part, read_all, split};

/// What stands at the top of the file.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct Settings {
    title: String,
    severity: Severity,
    #[serde(default)]
    technique: String,
    sources: Vec<Source>,
}

static WRITE_UPS: LazyLock<Vec<WriteUp>> = LazyLock::new(|| {
    let mut write_ups: Vec<_> = read_all("write-ups", read)
        .filter_map(|(_, write_up)| write_up.ok())
        .collect();
    write_ups.sort_by_key(|write_up| write_up.title.to_lowercase());
    write_ups
});

/// Every write-up that ships with Niteni, by title.
pub fn write_ups() -> &'static [WriteUp] {
    &WRITE_UPS
}

fn read(key: &str, text: &str) -> Result<WriteUp, FileError> {
    let (settings, body): (Settings, _) = split(text)?;
    let sources: Vec<_> = settings
        .sources
        .iter()
        .map(|source| format!("[{}]({})", source.name, source.url))
        .collect();
    Ok(WriteUp {
        key: key.to_owned(),
        own: false,
        title: settings.title,
        severity: settings.severity,
        technique: settings.technique,
        problem: Prose::new(part(body, "What is wrong")?),
        impact: Prose::new(part(body, "What can happen")?),
        fix: Prose::new(part(body, "How to fix it")?),
        sources: Prose::new(sources.join("\n")),
    })
}

#[cfg(test)]
mod tests {
    use niteni_core::attack::is_known;

    use super::*;

    #[test]
    fn every_write_up_can_be_read() {
        let mut count = 0;
        for (key, write_up) in read_all("write-ups", read) {
            let write_up = write_up.unwrap_or_else(|error| panic!("write-ups/{key}.md: {error}"));
            count += 1;
            assert!(
                write_up.technique.is_empty() || is_known(&write_up.technique),
                "write-ups/{key}.md: {} is not a technique",
                write_up.technique
            );
            assert!(
                key.parse::<i64>().is_err(),
                "write-ups/{key}.md: numbers are for people's own write-ups"
            );
        }
        assert_eq!(count, write_ups().len());
        assert!(count > 0);
    }
}
