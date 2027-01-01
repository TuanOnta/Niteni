//! Everything in the `content` folder, which is a part of the program.
//!
//! People write these files by hand, so a test reads every one of them and says what
//! is wrong. A development build reads them from the disk each time it starts.

mod file;
mod films;
mod lessons;
mod reports;
mod write_ups;

pub use films::{film, sound};
pub use lessons::{Curriculum, curriculum};
pub use reports::templates;
pub use write_ups::write_ups;
