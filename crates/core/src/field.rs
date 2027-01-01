//! Checks shared by every form, and by everything that is read back.

use std::{fmt, ops::Deref};

use jiff::{Timestamp, Unit, civil::Date};
use serde::Serialize;
use ts_rs::TS;

/// The longest name of a person or a team.
pub(crate) const PERSON_MAX: usize = 120;

/// One thing to fix in one field of a form.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct FieldError {
    /// The field, spelled the way the API spells it.
    pub field: &'static str,
    /// What to fix, written for the person filling in the form.
    pub message: String,
}

impl FieldError {
    /// Creates an error for one field.
    pub fn new(field: &'static str, message: impl Into<String>) -> Self {
        Self {
            field,
            message: message.into(),
        }
    }
}

/// Input that passed its checks and was cleaned.
///
/// Only the `check` functions in this crate can create one, and the database only
/// saves these. That is how unchecked text can never reach it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Checked<T>(T);

impl<T> Checked<T> {
    pub(crate) fn new(value: T) -> Self {
        Self(value)
    }
}

impl<T> Deref for Checked<T> {
    type Target = T;

    fn deref(&self) -> &T {
        &self.0
    }
}

/// Cleans the fields of one form, and collects everything that needs fixing.
///
/// A field with a problem becomes empty for the moment. That is safe, because
/// [`Form::done`] gives nothing back while there is a problem.
#[derive(Debug, Default)]
pub(crate) struct Form {
    errors: Vec<FieldError>,
}

impl Form {
    /// A single line of text, trimmed. It may be empty.
    pub(crate) fn line(&mut self, field: &'static str, value: &str, max: usize) -> String {
        let value = value.trim();
        if value.chars().any(char::is_control) {
            self.problem(field, "Keep this on one line.");
            return String::new();
        }
        self.within(field, value.to_owned(), max)
    }

    /// Longer text, trimmed, which may contain line breaks. It may be empty.
    pub(crate) fn text(&mut self, field: &'static str, value: &str, max: usize) -> String {
        let value = value.replace("\r\n", "\n");
        if value
            .chars()
            .any(|c| c.is_control() && c != '\n' && c != '\t')
        {
            self.problem(field, "This contains characters that can't be saved.");
            return String::new();
        }
        self.within(field, value.trim().to_owned(), max)
    }

    /// Code, exactly as it was pasted. Only empty lines around it are cut.
    pub(crate) fn code(&mut self, field: &'static str, value: &str, max: usize) -> String {
        let value = value.replace("\r\n", "\n");
        let value = value.trim_end().trim_start_matches('\n');
        if value
            .chars()
            .any(|c| c.is_control() && c != '\n' && c != '\t')
        {
            self.problem(field, "This contains characters that can't be saved.");
            return String::new();
        }
        self.within(field, value.to_owned(), max)
    }

    /// Refuses an empty field, and says what belongs there.
    pub(crate) fn needed(&mut self, field: &'static str, value: String, message: &str) -> String {
        if value.is_empty() && !self.has_problem(field) {
            self.problem(field, message);
        }
        value
    }

    /// A day, for example `2026-12-29`. It may be empty.
    pub(crate) fn day(&mut self, field: &'static str, value: &str) -> String {
        match value.trim() {
            "" => String::new(),
            value => match value.parse::<Date>() {
                Ok(day) if (2000..=2200).contains(&day.year()) => day.to_string(),
                _ => {
                    self.problem(field, "Choose a date.");
                    String::new()
                }
            },
        }
    }

    /// A moment in any time zone, written in UTC, to the second. Written like this,
    /// moments sort the same way as text.
    pub(crate) fn moment(&mut self, field: &'static str, value: &str) -> String {
        value
            .trim()
            .parse::<Timestamp>()
            .and_then(|time| time.round(Unit::Second))
            .ok()
            .filter(|time| *time >= Timestamp::UNIX_EPOCH)
            .map(|time| time.to_string())
            .unwrap_or_else(|| {
                self.problem(field, "Choose a date and a time.");
                String::new()
            })
    }

    /// Notes something that needs fixing.
    pub(crate) fn problem(&mut self, field: &'static str, message: impl Into<String>) {
        self.errors.push(FieldError::new(field, message));
    }

    /// Gives the cleaned input back, or everything that needs fixing.
    pub(crate) fn done<T>(self, cleaned: T) -> Result<Checked<T>, Vec<FieldError>> {
        if self.errors.is_empty() {
            Ok(Checked::new(cleaned))
        } else {
            Err(self.errors)
        }
    }

    fn within(&mut self, field: &'static str, value: String, max: usize) -> String {
        if value.chars().count() > max {
            self.problem(field, format!("Use at most {max} characters."));
            return String::new();
        }
        value
    }

    fn has_problem(&self, field: &str) -> bool {
        self.errors.iter().any(|error| error.field == field)
    }
}

/// A saved value that this version of Niteni doesn't know.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UnknownValue(String);

impl fmt::Display for UnknownValue {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "unknown value {:?}", self.0)
    }
}

impl std::error::Error for UnknownValue {}

/// Gives an enum one short name per value, used in the database and the API, and a
/// list of all its values in the order forms show them.
macro_rules! named {
    ($type:ident { $($value:ident = $name:literal),+ $(,)? }) => {
        impl $type {
            /// Every value, in the order that forms and lists use.
            pub const ALL: &'static [Self] = &[$(Self::$value),+];

            /// The name used in the database and the API.
            pub fn as_str(self) -> &'static str {
                match self {
                    $(Self::$value => $name),+
                }
            }
        }

        impl ::std::str::FromStr for $type {
            type Err = $crate::UnknownValue;

            fn from_str(name: &str) -> Result<Self, Self::Err> {
                match name {
                    $($name => Ok(Self::$value),)+
                    _ => Err($crate::UnknownValue::new(name)),
                }
            }
        }
    };
}
pub(crate) use named;

impl UnknownValue {
    pub(crate) fn new(name: &str) -> Self {
        Self(name.to_owned())
    }
}

/// Checks that the names in `named!` are the ones that the API uses.
#[cfg(test)]
pub(crate) fn assert_names_match<T>(all: &[T], as_str: fn(T) -> &'static str)
where
    T: Copy + Serialize + fmt::Debug + PartialEq + std::str::FromStr<Err = UnknownValue>,
{
    for value in all {
        assert_eq!(serde_json::to_value(value).unwrap(), as_str(*value));
        assert_eq!(as_str(*value).parse(), Ok(*value));
    }
    assert!("something else".parse::<T>().is_err());
}

/// The fields that need fixing, in order.
#[cfg(test)]
pub(crate) fn problems<T: fmt::Debug>(
    result: Result<Checked<T>, Vec<FieldError>>,
) -> Vec<&'static str> {
    let errors = result.expect_err("this should be refused");
    errors.into_iter().map(|error| error.field).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check(clean: impl FnOnce(&mut Form) -> String) -> Result<String, String> {
        let mut form = Form::default();
        let cleaned = clean(&mut form);
        match form.done(cleaned) {
            Ok(cleaned) => Ok(cleaned.to_string()),
            Err(errors) => Err(errors[0].message.clone()),
        }
    }

    #[test]
    fn text_is_trimmed_and_limited() {
        assert_eq!(
            check(|form| form.line("name", "  web-01  ", 10)),
            Ok("web-01".to_owned())
        );
        assert!(check(|form| form.line("name", "a\nb", 10)).is_err());
        assert!(check(|form| form.line("name", "abcdefghijk", 10)).is_err());
    }

    #[test]
    fn limits_count_characters_not_bytes() {
        assert!(check(|form| form.line("name", "ééééé", 5)).is_ok());
    }

    #[test]
    fn paragraphs_keep_line_breaks() {
        assert_eq!(
            check(|form| form.text("note", "one\r\ntwo", 10)),
            Ok("one\ntwo".to_owned())
        );
        assert!(check(|form| form.text("note", "one\u{0}", 10)).is_err());
    }

    #[test]
    fn a_needed_field_has_one_problem_at_a_time() {
        let mut form = Form::default();
        let long = form.line("name", "abcdefghijk", 10);
        form.needed("name", long, "Give it a name.");
        assert_eq!(form.done(()).unwrap_err().len(), 1);

        let missing = check(|form| form.needed("name", String::new(), "Give it a name."));
        assert_eq!(missing, Err("Give it a name.".to_owned()));
    }

    #[test]
    fn days_are_real_days() {
        assert_eq!(
            check(|form| form.day("due", " 2028-02-29 ")),
            Ok("2028-02-29".to_owned())
        );
        assert_eq!(check(|form| form.day("due", "")), Ok(String::new()));
        for wrong in ["2026-02-29", "29-12-2026", "soon", "0026-12-29"] {
            assert!(check(|form| form.day("due", wrong)).is_err(), "{wrong}");
        }
    }

    #[test]
    fn moments_are_kept_in_utc() {
        assert_eq!(
            check(|form| form.moment("at", "2026-12-29T15:15:00.4+07:00")),
            Ok("2026-12-29T08:15:00Z".to_owned())
        );
        for wrong in [
            "",
            "yesterday",
            "2026-12-29",
            "2026-12-29T08:15:00",
            "1969-01-01T00:00:00Z",
        ] {
            assert!(check(|form| form.moment("at", wrong)).is_err(), "{wrong}");
        }
    }
}
