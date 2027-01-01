//! Turns saved records into reports and notes.
//!
//! A template is Markdown with values in it. It can only show what is in
//! [`ReportData`](niteni_core::report::ReportData): it can't read files, reach the
//! network or run code, so a template from a stranger can't do any harm. The same
//! records always give the same report.

mod excel;
mod marks;
mod names;
mod notes;
mod page;
mod template;
mod values;

pub use excel::workbook;
pub use names::{NAMES, Name};
pub use notes::Notes;
pub use page::web_page;
pub use template::{TemplateError, render};
