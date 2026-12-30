//! Writing and reading single values.

use std::{error::Error, str::FromStr};

use niteni_core::{Date, prose::Prose};
use rusqlite::{Row, types::Type};

/// Reads a column that may only hold values this version of Niteni knows.
pub(crate) fn known<T>(row: &Row<'_>, column: &str) -> rusqlite::Result<T>
where
    T: FromStr<Err: Error + Send + Sync + 'static>,
{
    let index = row.as_ref().column_index(column)?;
    row.get_ref(index)?.as_str()?.parse().map_err(|error| {
        rusqlite::Error::FromSqlConversionFailure(index, Type::Text, Box::new(error))
    })
}

/// Reads a column that holds a day, or nothing.
pub(crate) fn day(row: &Row<'_>, column: &str) -> rusqlite::Result<Option<Date>> {
    let day: Option<String> = row.get(column)?;
    Ok(day.and_then(|day| day.parse().ok()))
}

/// Reads a column that holds Markdown.
pub(crate) fn prose(row: &Row<'_>, column: &str) -> rusqlite::Result<Prose> {
    let source: String = row.get(column)?;
    Ok(Prose::new(source))
}

/// Empty text is saved as "nothing", so that one question finds both.
pub(crate) fn filled(text: &str) -> Option<&str> {
    Some(text).filter(|text| !text.is_empty())
}
