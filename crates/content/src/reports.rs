//! Templates for reports, from `content/reports`.

use std::sync::LazyLock;

use niteni_core::report::{ReportAbout, Template};
use serde::Deserialize;

use crate::file::{FileError, read_all, split};

/// What stands at the top of the file.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct Settings {
    name: String,
    about: ReportAbout,
    text: String,
}

static TEMPLATES: LazyLock<Vec<Template>> = LazyLock::new(|| {
    let templates = read_all("reports", read).filter_map(|(_, template)| template.ok());
    templates.collect()
});

/// Every template that ships with Niteni.
pub fn templates() -> &'static [Template] {
    &TEMPLATES
}

fn read(key: &str, text: &str) -> Result<Template, FileError> {
    let (settings, body): (Settings, _) = split(text)?;
    Ok(Template {
        key: key.to_owned(),
        own: false,
        name: settings.name,
        about: settings.about,
        text: settings.text,
        body: body.to_owned(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_template_can_be_read() {
        for (key, template) in read_all("reports", read) {
            if let Err(error) = template {
                panic!("reports/{key}.md: {error}");
            }
        }
        for about in ReportAbout::ALL {
            assert!(templates().iter().any(|template| template.about == *about));
        }
    }
}
