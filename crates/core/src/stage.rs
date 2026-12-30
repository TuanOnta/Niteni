//! The eight stages of an assessment, and what has to be done in each.
//!
//! A stage is finished when its whole checklist is done. Some checks can also be
//! proven from what was written down, and those can't be ticked while the facts
//! say otherwise.

use std::collections::HashSet;

use serde::Serialize;
use ts_rs::TS;

use crate::{Blocked, text::count};

/// One stage, in the order it is worked through.
#[derive(Debug)]
struct Stage {
    name: &'static str,
    checks: &'static [Check],
}

#[derive(Debug)]
struct Check {
    key: &'static str,
    text: &'static str,
    needs: Need,
}

/// What must be true before a check can count as done.
#[derive(Debug, Clone, Copy)]
enum Need {
    /// Only the user can know this.
    Nothing,
    /// The scope is written down.
    Scope,
    /// At least one test is logged.
    Test,
    /// Blue has looked for every test.
    EveryOutcome,
    /// Every missed test has a finding, or a note that explains it.
    Explained,
    /// Every finding that needs work has an owner and a date.
    Planned,
    /// Every finding is closed, or its risk is accepted.
    Fixed,
}

const fn check(key: &'static str, text: &'static str, needs: Need) -> Check {
    Check { key, text, needs }
}

/// How many stages there are.
pub const STAGE_COUNT: usize = 8;

/// Tests can be logged once this many stages are finished: the plan and the scope.
const BEFORE_TESTS: usize = 2;

/// The keys are saved in the database, so never change or reuse one.
const STAGES: [Stage; STAGE_COUNT] = [
    Stage {
        name: "Plan",
        checks: &[
            check(
                "plan.goal",
                "The goal is a question that tests can answer",
                Need::Nothing,
            ),
            check(
                "plan.techniques",
                "The techniques to test are chosen",
                Need::Nothing,
            ),
            check(
                "plan.contact",
                "Everyone knows whom to call if something breaks",
                Need::Nothing,
            ),
        ],
    },
    Stage {
        name: "Approve scope",
        checks: &[
            check(
                "scope.written",
                "What may be tested, and what may not, is written down",
                Need::Scope,
            ),
            check(
                "scope.approved",
                "The owner approved it, and you know where that is recorded",
                Need::Nothing,
            ),
            check(
                "scope.stop",
                "There is a way to stop at any moment",
                Need::Nothing,
            ),
        ],
    },
    Stage {
        name: "Execute",
        checks: &[
            check(
                "execute.logged",
                "Everything that was done is in the test log",
                Need::Test,
            ),
            check(
                "execute.inside",
                "Nothing outside the scope was touched",
                Need::Nothing,
            ),
            check(
                "execute.cleaned",
                "Everything created for the tests is removed",
                Need::Nothing,
            ),
        ],
    },
    Stage {
        name: "Detect",
        checks: &[
            check(
                "detect.checked",
                "Blue has looked for every test",
                Need::EveryOutcome,
            ),
            check(
                "detect.logs",
                "Logs that should exist but don't are noted",
                Need::Nothing,
            ),
        ],
    },
    Stage {
        name: "Report",
        checks: &[
            check(
                "report.missed",
                "Every missed test is explained",
                Need::Explained,
            ),
            check(
                "report.read",
                "Someone else has read the report",
                Need::Nothing,
            ),
        ],
    },
    Stage {
        name: "Remediate",
        checks: &[check(
            "remediate.owner",
            "Every finding has an owner and a date",
            Need::Planned,
        )],
    },
    Stage {
        name: "Retest",
        checks: &[check(
            "retest.same",
            "Every fix was tested again in the same way",
            Need::Fixed,
        )],
    },
    Stage {
        name: "Learn",
        checks: &[
            check(
                "learn.next",
                "What changes next time is written down",
                Need::Nothing,
            ),
            check(
                "learn.shared",
                "Everyone involved knows what was learned",
                Need::Nothing,
            ),
        ],
    },
];

/// What is known about an assessment without asking the user.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Facts {
    /// Something is written in the scope.
    pub has_scope: bool,
    /// How many tests are logged.
    pub tests: u32,
    /// How many of them blue hasn't looked for yet.
    pub unchecked: u32,
    /// How many missed tests have neither a finding nor a note.
    pub unexplained: u32,
    /// How many findings need work, but have no owner or no date.
    pub unplanned: u32,
    /// How many findings need work.
    pub unfixed: u32,
}

/// One stage of one assessment.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct StageStatus {
    /// The name people see.
    pub name: &'static str,
    /// True when its whole checklist is done.
    pub finished: bool,
    /// What has to be done.
    pub checks: Vec<CheckStatus>,
}

/// One line of a checklist.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct CheckStatus {
    /// Identifies the check.
    pub key: &'static str,
    /// What must be true.
    pub text: &'static str,
    /// True when it was ticked and nothing contradicts it.
    pub done: bool,
    /// Why it can't be ticked yet, if it can't.
    pub blocked: Option<String>,
}

/// How far an assessment is.
#[derive(Debug, Clone)]
pub struct Progress {
    ticked: HashSet<String>,
    facts: Facts,
}

impl Progress {
    /// Combines what the user ticked with what is known.
    pub fn new(ticked: impl IntoIterator<Item = String>, facts: Facts) -> Self {
        Self {
            ticked: ticked.into_iter().collect(),
            facts,
        }
    }

    /// How many stages are finished, counted from the first. The next one is the
    /// current stage.
    pub fn finished(&self) -> usize {
        STAGES
            .iter()
            .take_while(|stage| self.is_finished(stage))
            .count()
    }

    /// Every stage with its checklist.
    pub fn stages(&self) -> Vec<StageStatus> {
        STAGES
            .iter()
            .map(|stage| StageStatus {
                name: stage.name,
                finished: self.is_finished(stage),
                checks: stage
                    .checks
                    .iter()
                    .map(|check| CheckStatus {
                        key: check.key,
                        text: check.text,
                        done: self.is_done(check),
                        blocked: self.may_tick(check.key).err().map(|blocked| blocked.0),
                    })
                    .collect(),
            })
            .collect()
    }

    /// Decides whether a check may be ticked. Earlier stages come first, and
    /// nothing can be ticked that is known to be untrue.
    pub fn may_tick(&self, key: &str) -> Result<(), Blocked> {
        let Some((index, check)) = STAGES.iter().enumerate().find_map(|(index, stage)| {
            let check = stage.checks.iter().find(|check| check.key == key)?;
            Some((index, check))
        }) else {
            return Err(Blocked("This check doesn't exist.".to_owned()));
        };
        self.stages_done(index)?;
        self.contradiction(check).map_or(Ok(()), Err)
    }

    /// Decides whether tests may be logged. Never before the scope is approved.
    pub fn may_log_tests(&self) -> Result<(), Blocked> {
        self.stages_done(BEFORE_TESTS)
    }

    /// Checks that the first `count` stages are finished.
    fn stages_done(&self, count: usize) -> Result<(), Blocked> {
        match STAGES.get(self.finished()) {
            Some(current) if self.finished() < count => {
                Err(Blocked(format!("Finish \"{}\" first.", current.name)))
            }
            _ => Ok(()),
        }
    }

    fn is_finished(&self, stage: &Stage) -> bool {
        stage.checks.iter().all(|check| self.is_done(check))
    }

    fn is_done(&self, check: &Check) -> bool {
        self.ticked.contains(check.key) && self.contradiction(check).is_none()
    }

    fn contradiction(&self, check: &Check) -> Option<Blocked> {
        let Facts {
            has_scope,
            tests,
            unchecked,
            unexplained,
            unplanned,
            unfixed,
        } = self.facts;
        let reason = match check.needs {
            Need::Scope if !has_scope => "The scope is still empty.".to_owned(),
            Need::Test | Need::EveryOutcome if tests == 0 => "No test is logged yet.".to_owned(),
            Need::EveryOutcome if unchecked > 0 => {
                format!("{} not checked yet.", count_is(unchecked, "test"))
            }
            Need::Explained if unexplained > 0 => format!(
                "{} no finding and no note yet.",
                count_has(unexplained, "missed test")
            ),
            Need::Planned if unplanned > 0 => format!(
                "{} no owner or no date yet.",
                count_has(unplanned, "finding")
            ),
            Need::Fixed if unfixed > 0 => {
                format!("{} not closed yet.", count_is(unfixed, "finding"))
            }
            _ => return None,
        };
        Some(Blocked(reason))
    }
}

/// "1 test is", "2 tests are".
fn count_is(number: u32, one: &str) -> String {
    let verb = if number == 1 { "is" } else { "are" };
    format!("{} {verb}", count(number, one))
}

/// "1 test has", "2 tests have".
fn count_has(number: u32, one: &str) -> String {
    let verb = if number == 1 { "has" } else { "have" };
    format!("{} {verb}", count(number, one))
}

#[cfg(test)]
mod tests {
    use super::*;

    const READY: Facts = Facts {
        has_scope: true,
        tests: 3,
        unchecked: 0,
        unexplained: 0,
        unplanned: 0,
        unfixed: 0,
    };

    /// Ticks every check of the first `count` stages.
    fn first_stages(count: usize) -> Vec<String> {
        STAGES[..count]
            .iter()
            .flat_map(|stage| stage.checks)
            .map(|check| check.key.to_owned())
            .collect()
    }

    fn reason(result: Result<(), Blocked>) -> String {
        result.unwrap_err().0
    }

    #[test]
    fn check_keys_are_unique() {
        let keys = first_stages(STAGE_COUNT);
        let unique: HashSet<_> = keys.iter().collect();
        assert_eq!(unique.len(), keys.len());
    }

    #[test]
    fn a_stage_is_finished_when_its_whole_checklist_is_done() {
        let mut ticked = first_stages(1);
        assert_eq!(Progress::new(ticked.clone(), READY).finished(), 1);
        ticked.pop();
        assert_eq!(Progress::new(ticked, READY).finished(), 0);
        assert_eq!(Progress::new(first_stages(8), READY).finished(), 8);
    }

    #[test]
    fn a_later_stage_never_counts_before_an_earlier_one() {
        let ticked = first_stages(3).into_iter().filter(|key| key != "plan.goal");
        assert_eq!(Progress::new(ticked, READY).finished(), 0);
    }

    #[test]
    fn stages_are_worked_through_in_order() {
        let progress = Progress::new(first_stages(1), READY);
        assert_eq!(progress.may_tick("plan.goal"), Ok(()));
        assert_eq!(progress.may_tick("scope.approved"), Ok(()));
        assert_eq!(
            reason(progress.may_tick("execute.inside")),
            "Finish \"Approve scope\" first."
        );
        assert!(progress.may_tick("made.up").is_err());
    }

    #[test]
    fn no_test_is_logged_before_the_scope_is_approved() {
        assert!(
            Progress::new(first_stages(1), READY)
                .may_log_tests()
                .is_err()
        );
        assert_eq!(
            Progress::new(first_stages(2), READY).may_log_tests(),
            Ok(())
        );
    }

    #[test]
    fn a_check_that_is_known_to_be_untrue_does_not_count() {
        let empty_scope = Facts {
            has_scope: false,
            ..READY
        };
        let progress = Progress::new(first_stages(2), empty_scope);
        assert_eq!(progress.finished(), 1);
        assert_eq!(
            reason(progress.may_tick("scope.written")),
            "The scope is still empty."
        );

        let no_tests = Facts { tests: 0, ..READY };
        assert_eq!(Progress::new(first_stages(8), no_tests).finished(), 2);
    }

    #[test]
    fn a_new_unchecked_test_opens_the_detect_stage_again() {
        let one_open = Facts {
            unchecked: 1,
            ..READY
        };
        let progress = Progress::new(first_stages(8), one_open);
        assert_eq!(progress.finished(), 3);
        assert_eq!(
            reason(progress.may_tick("detect.checked")),
            "1 test is not checked yet."
        );
    }

    #[test]
    fn findings_decide_whether_the_last_stages_are_done() {
        let done = |facts| Progress::new(first_stages(8), facts).finished();
        let silent = Facts {
            unexplained: 1,
            ..READY
        };
        let homeless = Facts {
            unplanned: 1,
            unfixed: 1,
            ..READY
        };
        let open = Facts {
            unfixed: 2,
            ..READY
        };
        assert_eq!(done(silent), 4, "report");
        assert_eq!(done(homeless), 5, "remediate");
        assert_eq!(done(open), 6, "retest");
        assert_eq!(
            reason(Progress::new(first_stages(8), open).may_tick("retest.same")),
            "2 findings are not closed yet."
        );
    }

    #[test]
    fn the_checklist_explains_what_is_missing() {
        let stages = Progress::new([], Facts::default()).stages();
        assert_eq!(stages.len(), STAGE_COUNT);
        assert!(stages[0].checks.iter().all(|check| check.blocked.is_none()));
        assert_eq!(
            stages[1].checks[0].blocked.as_deref(),
            Some("Finish \"Plan\" first.")
        );
    }
}
