//! What a rule answers when something isn't allowed yet.

/// Something isn't allowed yet. The text says what is missing, for people to read.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Blocked(pub String);
