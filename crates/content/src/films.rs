//! Films from `content/films`, and the voices that go with them.
//!
//! A voice is spoken once, on a developer's computer, by `scripts/speak.py`. It is a sound
//! file, and a list that says where in it each line is. A line that was changed later isn't
//! in that list. Then the app shows it, and says nothing wrong.

use std::{borrow::Cow, collections::BTreeSet};

use niteni_core::film::{Film, Spoken};

use crate::file::{FileError, bytes_of, read_one, texts_in};

/// Reads a film, with its voice. That happens whenever someone opens its lesson. Reading all
/// of them before the first lesson can be shown would take too long.
pub fn film(key: &str) -> Option<Film> {
    read(key).ok()
}

/// The names of all films.
pub(crate) fn names() -> BTreeSet<&'static str> {
    texts_in("films").map(|(_, key)| key).collect()
}

fn read(key: &str) -> Result<Film, FileError> {
    let film = read_one("films", key, read_film)?;
    let voice = read_one("voices", key, read_voice).unwrap_or_default();
    Ok(Film { voice, ..film })
}

/// The sound file of a film. It holds every spoken line, one after the other.
pub fn sound(film: &str) -> Option<Cow<'static, [u8]>> {
    // A development build reads from the disk, and a name must not lead somewhere else.
    let is_name = film
        .chars()
        .all(|sign| sign.is_ascii_alphanumeric() || sign == '-');
    is_name
        .then(|| bytes_of(&format!("voices/{film}.webm")))
        .flatten()
}

fn read_film(key: &str, text: &str) -> Result<Film, FileError> {
    let film: Film = serde_saphyr::from_str(text)?;
    let problems = film.problems();
    if problems.is_empty() {
        Ok(Film {
            key: key.to_owned(),
            ..film
        })
    } else {
        Err(FileError::Film(problems.join("\n")))
    }
}

/// One line of a voice: who speaks, the words, and from where to where in milliseconds.
type Line = (String, String, u32, u32);

fn read_voice(_key: &str, text: &str) -> Result<Vec<Spoken>, FileError> {
    let lines: Vec<Line> = serde_saphyr::from_str(text)?;
    Ok(lines
        .into_iter()
        .map(|(by, text, from, to)| Spoken { by, text, from, to })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_film_can_be_shown() {
        let problems: Vec<_> = names()
            .iter()
            .filter_map(|key| Some(format!("films/{key}.yaml\n{}", read(key).err()?)))
            .collect();
        assert!(problems.is_empty(), "\n{}", problems.join("\n\n"));
    }

    #[test]
    fn every_line_of_a_film_has_a_voice() {
        for key in names() {
            let film = film(key).unwrap();
            assert!(sound(key).is_some(), "voices/{key}.webm is missing");
            for (by, text) in film.lines() {
                let is_spoken = film
                    .voice
                    .iter()
                    .any(|line| line.by == by && line.text == text && line.from < line.to);
                assert!(
                    is_spoken,
                    "films/{key}.yaml: nobody has spoken \"{text}\" yet. Run scripts/speak.py {key}"
                );
            }
        }
    }

    #[test]
    fn a_mistake_says_what_is_wrong() {
        let film = "title: A film\ncast: {}\nscenes: []\n";
        let error = read_film("some", film).unwrap_err().to_string();
        assert!(error.contains("two to eight scenes"), "{error}");
        let film = "title: A film\ncats: {}\n";
        let error = read_film("some", film).unwrap_err().to_string();
        assert!(error.contains("cats"), "{error}");
    }
}
