//! Fills a template, and reads the Markdown that comes out.

use std::fmt::Write as _;

use jiff::tz::TimeZone;
use minijinja::{
    AutoEscape, Environment, ErrorKind, UndefinedBehavior, syntax::SyntaxConfig, value::ValueKind,
};
use niteni_core::{
    prose::{Block, blocks, escape, plain, plain_blocks},
    report::{Report, ReportData},
    secret,
};

use crate::{
    marks::{Mark, Marks},
    values::Values,
};

/// Enough for thousands of findings, but a loop that never ends is stopped.
const FUEL: u64 = 20_000_000;

/// What is wrong with a template, for the person who wrote it.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
#[error("{0}")]
pub struct TemplateError(pub String);

/// Fills a template with saved records. Times are shown in `zone`.
pub fn render(body: &str, data: &ReportData, zone: TimeZone) -> Result<Report, TemplateError> {
    let (values, mut marks) = Values::new(zone).of(data);
    let new_line = marks.add(Mark::Inline(niteni_core::prose::Inline::Break));

    let mut environment = Environment::empty();
    add_filters(&mut environment);
    environment.set_undefined_behavior(UndefinedBehavior::Strict);
    environment.set_fuel(Some(FUEL));
    environment.set_auto_escape_callback(|_| AutoEscape::Custom("markdown".into()));
    environment.set_formatter(move |out, _, value| {
        match (value.as_str(), value.kind()) {
            (Some(text), _) if value.is_safe() => out.write_str(text)?,
            // A line break would end a row of a table, so it is put back later.
            (Some(text), _) => out.write_str(&escape(text).replace('\n', &new_line))?,
            (None, ValueKind::None | ValueKind::Undefined) => {}
            (None, _) => out.write_str(&escape(&value.to_string()))?,
        }
        Ok(())
    });
    let syntax = SyntaxConfig::builder()
        .trim_blocks(true)
        .lstrip_blocks(true)
        .build()
        .map_err(|error| TemplateError(error.to_string()))?;
    environment.set_syntax(syntax);

    let markdown = environment
        .render_str(body, values)
        .map_err(|error| explain(&error, data))?;
    Ok(finish(&markdown, &marks))
}

/// Only what is useful in a report. Nothing here can reach outside of it.
fn add_filters(environment: &mut Environment<'_>) {
    use minijinja::{filters, tests};
    environment.add_filter("count", filters::length);
    environment.add_filter("first", filters::first);
    environment.add_filter("join", filters::join);
    environment.add_filter("last", filters::last);
    environment.add_filter("length", filters::length);
    environment.add_filter("lower", filters::lower);
    environment.add_filter("plural", plural);
    environment.add_filter("selectattr", filters::selectattr);
    environment.add_filter("rejectattr", filters::rejectattr);
    environment.add_filter("sort", filters::sort);
    environment.add_filter("upper", filters::upper);
    environment.add_test("defined", tests::is_defined);
}

/// `{{ 2 | plural("test") }}` gives "2 tests". Unusual words need both forms.
fn plural(number: u32, one: &str, many: Option<&str>) -> String {
    match (number, many) {
        (1, _) => format!("1 {one}"),
        (_, Some(many)) => format!("{number} {many}"),
        (_, None) => format!("{number} {one}s"),
    }
}

fn finish(markdown: &str, marks: &Marks) -> Report {
    let blocks = marks.fill(blocks(markdown));
    let title = blocks
        .iter()
        .find_map(|block| match block {
            Block::Heading { text, .. } => Some(plain(text)),
            _ => None,
        })
        .unwrap_or_else(|| "Report".to_owned());
    Report {
        title,
        secrets: secret::find(&plain_blocks(&blocks)).found,
        blocks,
    }
}

/// Says where the mistake is, and what to do about it.
fn explain(error: &minijinja::Error, data: &ReportData) -> TemplateError {
    let mut text = String::new();
    if let Some(line) = error.line() {
        let _ = write!(text, "Line {line}: ");
    }
    text.push_str(&match error.kind() {
        ErrorKind::UndefinedError if data.assessment.is_none() => {
            "This value doesn't exist here. A report about all findings has no assessment and no \
             tests."
                .to_owned()
        }
        ErrorKind::UndefinedError => {
            "This value doesn't exist. Check its name in the list.".to_owned()
        }
        ErrorKind::OutOfFuel => "This takes too long. Look for a loop inside a loop.".to_owned(),
        ErrorKind::UnknownFilter | ErrorKind::UnknownFunction | ErrorKind::UnknownTest => {
            format!("This isn't known here: {}.", detail(error))
        }
        _ => format!("This can't be read: {}.", detail(error)),
    });
    TemplateError(text)
}

fn detail(error: &minijinja::Error) -> String {
    error
        .detail()
        .map_or_else(|| error.kind().to_string(), str::to_owned)
}
