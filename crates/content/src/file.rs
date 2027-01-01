//! Reading one file: settings at the top between two `---` lines, then Markdown.

use std::{borrow::Cow, sync::LazyLock};

use rust_embed::RustEmbed;
use serde::de::DeserializeOwned;

#[derive(RustEmbed)]
#[folder = "../../content"]
#[include = "*/*.md"]
#[include = "*/*.yaml"]
#[include = "voices/*.webm"]
struct Files;

/// Where every file is. A development build looks through the whole folder for this, which
/// takes longer than reading most of the files. So that happens once.
static PATHS: LazyLock<Vec<Cow<'static, str>>> = LazyLock::new(|| Files::iter().collect());

/// Why a file can't be used.
#[derive(Debug, thiserror::Error)]
pub(crate) enum FileError {
    #[error("it is not text")]
    NotText,
    #[error("it has no settings between two --- lines at the top")]
    NoSettings,
    #[error("{0}")]
    Settings(#[from] serde_saphyr::Error),
    #[error("the part \"## {0}\" is missing")]
    MissingPart(&'static str),
    #[error("there is no {0} called {1}")]
    Unknown(&'static str, String),
    #[error("in \"## Check yourself\", {0}")]
    Question(&'static str),
    #[error("{0}")]
    Film(String),
}

/// Every text in a folder, in the order of their names: where it is, and its key. That is its
/// name without the ending.
pub(crate) fn texts_in(folder: &'static str) -> impl Iterator<Item = (&'static str, &'static str)> {
    PATHS.iter().filter_map(move |path| {
        let (parent, name) = path.split_once('/')?;
        let (key, ending) = name.rsplit_once('.')?;
        let is_text = matches!(ending, "md" | "yaml");
        (parent == folder && is_text).then_some((path.as_ref(), key))
    })
}

/// Reads every text in a folder, and gives each one with its key.
pub(crate) fn read_all<T>(
    folder: &'static str,
    read: impl Fn(&str, &str) -> Result<T, FileError>,
) -> impl Iterator<Item = (String, Result<T, FileError>)> {
    texts_in(folder).map(move |(path, key)| {
        let content = text_of(path).and_then(|text| read(key, &text));
        (key.to_owned(), content)
    })
}

/// Reads one file with settings only.
pub(crate) fn read_one<T>(
    folder: &str,
    key: &str,
    read: impl Fn(&str, &str) -> Result<T, FileError>,
) -> Result<T, FileError> {
    let text = text_of(&format!("{folder}/{key}.yaml"))?;
    read(key, &text)
}

/// Reads a file that isn't text, such as a sound.
pub(crate) fn bytes_of(path: &str) -> Option<Cow<'static, [u8]>> {
    Files::get(path).map(|file| file.data)
}

fn text_of(path: &str) -> Result<String, FileError> {
    let file = Files::get(path).ok_or(FileError::NotText)?;
    let text = match file.data {
        Cow::Borrowed(data) => std::str::from_utf8(data).map(str::to_owned),
        Cow::Owned(data) => String::from_utf8(data).map_err(|error| error.utf8_error()),
    };
    // Git on Windows may have changed the line endings.
    text.map(|text| text.replace("\r\n", "\n"))
        .map_err(|_| FileError::NotText)
}

/// Splits a file into its settings and its Markdown.
pub(crate) fn split<T: DeserializeOwned>(text: &str) -> Result<(T, &str), FileError> {
    let (settings, body) = text
        .strip_prefix("---\n")
        .and_then(|text| text.split_once("\n---\n"))
        .ok_or(FileError::NoSettings)?;
    Ok((serde_saphyr::from_str(settings)?, body.trim()))
}

/// Splits Markdown at its headings of the second level. What comes before the first one
/// is given on its own.
pub(crate) fn parts(body: &str) -> (String, Vec<(&str, String)>) {
    let mut intro = String::new();
    let mut parts: Vec<(&str, String)> = Vec::new();
    let mut in_code = false;
    for line in body.lines() {
        in_code ^= line.starts_with("```");
        match line.strip_prefix("## ") {
            Some(title) if !in_code => parts.push((title.trim(), String::new())),
            _ => {
                let text = parts.last_mut().map_or(&mut intro, |(_, text)| text);
                text.push_str(line);
                text.push('\n');
            }
        }
    }
    (intro, parts)
}

/// Finds what stands below a heading, up to the next heading of the same kind.
pub(crate) fn part(body: &str, heading: &'static str) -> Result<String, FileError> {
    let (_, parts) = parts(body);
    parts
        .into_iter()
        .find(|(title, _)| *title == heading)
        .map(|(_, text)| text.trim().to_owned())
        .filter(|text| !text.is_empty())
        .ok_or(FileError::MissingPart(heading))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Debug, serde::Deserialize)]
    struct Settings {
        title: String,
    }

    #[test]
    fn a_file_has_settings_and_markdown() {
        let (settings, body): (Settings, _) = split("---\ntitle: Hello\n---\n\nText\n").unwrap();
        assert_eq!((&*settings.title, body), ("Hello", "Text"));
        assert!(matches!(
            split::<Settings>("Text"),
            Err(FileError::NoSettings)
        ));
    }

    #[test]
    fn parts_are_found_by_their_heading() {
        let body = "Intro\n\n## One\n\nfirst\n\n### Deeper\n\n```\n## not a title\n```\n\n## Two\n\nsecond";
        assert_eq!(
            part(body, "One").unwrap(),
            "first\n\n### Deeper\n\n```\n## not a title\n```"
        );
        assert_eq!(part(body, "Two").unwrap(), "second");
        assert!(part(body, "Three").is_err());
        assert_eq!(parts(body).0.trim(), "Intro");
    }
}
