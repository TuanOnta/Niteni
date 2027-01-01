//! The names of what is tested: hosts, websites and applications.
//!
//! They are only names. Written the same way, they stand for the same thing, so a retest
//! replaces the result of the test before it.

use std::collections::HashSet;

use crate::field::Form;

/// The longest name DNS allows.
const NAME_MAX: usize = 253;
/// One record never has more names.
const NAMES_MAX: usize = 2_000;

/// Cleans a name that can't be left out.
pub(crate) fn name(form: &mut Form, field: &'static str, name: &str, missing: &str) -> String {
    let name = form.line(field, name, NAME_MAX);
    form.needed(field, name, missing)
}

/// Cleans a list of names. The ones that are there twice count once.
pub(crate) fn names(form: &mut Form, names: &[String]) -> Vec<String> {
    let mut known = HashSet::new();
    let names: Vec<_> = names
        .iter()
        .map(|name| form.line("assets", name, NAME_MAX))
        .filter(|name| !name.is_empty() && known.insert(name.to_lowercase()))
        .collect();
    if names.len() > NAMES_MAX {
        form.problem("assets", format!("Use at most {NAMES_MAX} names."));
    }
    names
}
