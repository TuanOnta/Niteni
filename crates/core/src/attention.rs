//! Why something needs someone, and whether it can wait.

use jiff::{Unit, civil::Date};
use serde::Serialize;
use ts_rs::TS;

use crate::text::count;

/// Something due within this many days gets a warning.
const SOON: i64 = 7;

/// Why something needs someone now.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Attention {
    /// The reason, for example "3 days overdue".
    pub text: String,
    /// True when it can't wait.
    pub urgent: bool,
}

impl Attention {
    pub(crate) fn now(text: impl Into<String>) -> Self {
        Self {
            text: text.into(),
            urgent: true,
        }
    }

    pub(crate) fn soon(text: impl Into<String>) -> Self {
        Self {
            text: text.into(),
            urgent: false,
        }
    }

    /// The reason that a date gives, when it is near or in the past.
    pub(crate) fn due(due: Date, today: Date) -> Option<Self> {
        Some(match days_between(today, due) {
            late if late < 0 => {
                let days = u32::try_from(-late).unwrap_or(u32::MAX);
                Self::now(format!("{} overdue", count(days, "day")))
            }
            0 => Self::now("Due today"),
            1 => Self::soon("Due tomorrow"),
            left if left <= SOON => Self::soon(format!("Due in {left} days")),
            _ => return None,
        })
    }
}

/// How many days lie between two days. Negative when `to` is in the past.
pub(crate) fn days_between(from: Date, to: Date) -> i64 {
    from.until((Unit::Day, to))
        .map_or(0, |span| i64::from(span.get_days()))
}

#[cfg(test)]
mod tests {
    use jiff::civil::date;

    use super::*;

    #[test]
    fn a_date_asks_for_attention_when_it_comes_near() {
        let today = date(2026, 12, 29);
        for (due, text, urgent) in [
            (date(2026, 12, 26), "3 days overdue", true),
            (date(2026, 12, 28), "1 day overdue", true),
            (today, "Due today", true),
            (date(2026, 12, 30), "Due tomorrow", false),
            (date(2027, 1, 5), "Due in 7 days", false),
        ] {
            let attention = Attention::due(due, today).unwrap();
            assert_eq!((&*attention.text, attention.urgent), (text, urgent));
        }
        assert_eq!(Attention::due(date(2027, 1, 6), today), None);
    }
}
