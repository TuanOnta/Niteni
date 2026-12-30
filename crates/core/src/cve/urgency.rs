//! Suggests how quickly someone should act on a vulnerability.
//!
//! This is a suggestion with its reasons, not a verdict. The rules are simple on
//! purpose, so that anyone can check them.

use serde::Serialize;
use ts_rs::TS;

use super::Exploitation;
use crate::text::count;

/// An attack counts as likely from this chance on, in percent.
const LIKELY: f64 = 10.0;

/// How quickly someone should act, from the first to the last.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Urgency {
    /// Before anything else.
    Now,
    /// Within days.
    Soon,
    /// With the next ordinary update.
    Later,
    /// No asset is linked, so nobody knows whether it matters here.
    Unknown,
    /// Every asset was checked, and none is affected any more.
    Nothing,
}

/// A suggestion with its reasons.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Advice {
    /// How quickly someone should act.
    pub urgency: Urgency,
    /// Why, one sentence for each reason.
    pub reasons: Vec<String>,
}

/// What the suggestion depends on.
#[derive(Debug, Clone, Copy, Default)]
pub struct Facts {
    /// The CVSS score.
    pub score: Option<f64>,
    /// How likely an attack is within 30 days, in percent.
    pub epss: Option<f64>,
    /// What is known about attacks.
    pub exploitation: Option<Exploitation>,
    /// All assets that are linked to it.
    pub assets: u32,
    /// The ones that have it.
    pub affected: u32,
    /// The ones that nobody has checked.
    pub unchecked: u32,
    /// Affected or unchecked ones that can be reached from the internet.
    pub exposed: u32,
}

impl Advice {
    /// Works out a suggestion.
    pub fn of(facts: Facts) -> Self {
        let Facts {
            score,
            epss,
            exploitation,
            assets,
            affected,
            unchecked,
            exposed,
        } = facts;
        let used = exploitation == Some(Exploitation::Active);
        let likely = epss.is_some_and(|epss| epss >= LIKELY);
        let score = score.unwrap_or_default();

        let mut reasons = Vec::new();
        let mut because = |applies: bool, reason: String| {
            if applies {
                reasons.push(reason);
            }
        };
        because(used, "Attackers use it.".to_owned());
        because(
            exploitation == Some(Exploitation::Proof),
            "It is public how an attack works.".to_owned(),
        );
        because(
            exposed > 0,
            format!(
                "{} can be reached from the internet.",
                count(exposed, "asset")
            ),
        );
        because(affected > 0, format!("{} affected.", count_is(affected)));
        because(
            unchecked > 0,
            format!("{} not checked yet.", count_is(unchecked)),
        );
        because(
            likely,
            format!(
                "EPSS expects attacks within 30 days with a chance of {:.0}%.",
                epss.unwrap_or_default()
            ),
        );
        because(score > 0.0, format!("Its score is {score:.1} of 10."));

        let urgency = if assets == 0 {
            reasons.insert(0, "No asset is linked to it yet.".to_owned());
            Urgency::Unknown
        } else if affected + unchecked == 0 {
            return Self {
                urgency: Urgency::Nothing,
                reasons: vec!["Every linked asset was checked, and none is affected.".to_owned()],
            };
        } else if used || (exposed > 0 && score >= 9.0) {
            Urgency::Now
        } else if exposed > 0 || likely || score >= 7.0 {
            Urgency::Soon
        } else {
            Urgency::Later
        };
        Self { urgency, reasons }
    }
}

fn count_is(assets: u32) -> String {
    let verb = if assets == 1 { "is" } else { "are" };
    format!("{} {verb}", count(assets, "asset"))
}

#[cfg(test)]
mod tests {
    use super::*;

    const ONE: Facts = Facts {
        score: Some(5.0),
        epss: Some(0.1),
        exploitation: Some(Exploitation::NoSign),
        assets: 1,
        affected: 1,
        unchecked: 0,
        exposed: 0,
    };

    fn urgency(facts: Facts) -> Urgency {
        Advice::of(facts).urgency
    }

    #[test]
    fn what_attackers_use_comes_first() {
        let used = Facts {
            exploitation: Some(Exploitation::Active),
            ..ONE
        };
        assert_eq!(urgency(used), Urgency::Now);
        let unchecked = Facts {
            affected: 0,
            unchecked: 1,
            ..used
        };
        assert_eq!(urgency(unchecked), Urgency::Now, "not checked is not safe");
    }

    #[test]
    fn exposure_and_score_decide_the_rest() {
        assert_eq!(urgency(ONE), Urgency::Later);
        for facts in [
            Facts { exposed: 1, ..ONE },
            Facts {
                epss: Some(10.0),
                ..ONE
            },
            Facts {
                score: Some(7.0),
                ..ONE
            },
        ] {
            assert_eq!(urgency(facts), Urgency::Soon);
        }
        let worst = Facts {
            exposed: 1,
            score: Some(9.0),
            ..ONE
        };
        assert_eq!(urgency(worst), Urgency::Now);
    }

    #[test]
    fn without_assets_nobody_knows() {
        let advice = Advice::of(Facts {
            assets: 0,
            affected: 0,
            exploitation: Some(Exploitation::Active),
            ..ONE
        });
        assert_eq!(advice.urgency, Urgency::Unknown);
        assert_eq!(advice.reasons[0], "No asset is linked to it yet.");
    }

    #[test]
    fn nothing_is_left_when_everything_is_checked() {
        let done = Facts {
            affected: 0,
            exploitation: Some(Exploitation::Active),
            ..ONE
        };
        assert_eq!(urgency(done), Urgency::Nothing);
    }

    #[test]
    fn every_reason_is_a_sentence() {
        let advice = Advice::of(Facts {
            score: Some(9.8),
            epss: Some(94.3),
            exploitation: Some(Exploitation::Active),
            assets: 3,
            affected: 1,
            unchecked: 2,
            exposed: 1,
        });
        assert_eq!(
            advice.reasons,
            [
                "Attackers use it.",
                "1 asset can be reached from the internet.",
                "1 asset is affected.",
                "2 assets are not checked yet.",
                "EPSS expects attacks within 30 days with a chance of 94%.",
                "Its score is 9.8 of 10.",
            ]
        );
    }
}
