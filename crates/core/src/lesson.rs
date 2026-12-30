//! Lessons, role paths, and when to repeat what was learned.
//!
//! The texts are in the `content` folder. Here are their shape and the rules around them.

use jiff::{ToSpan, civil::Date};
use serde::{Deserialize, Serialize};
use ts_rs::TS;

use crate::{
    Checked, FieldError, attack,
    field::{Form, named},
    prose::{Block, Inline, Prose},
};

const NOTE_MAX: usize = 20_000;

/// How many days to wait after each time that someone still knew a lesson. Waiting
/// longer and longer is what keeps it in memory.
const WAIT_DAYS: [i64; 5] = [3, 7, 21, 60, 180];

/// How far a lesson is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum LessonStatus {
    /// Only its title is known.
    Planned,
    /// It is written, and nobody has checked everything in it yet.
    Draft,
    /// Its facts were compared with its sources, and its practice was tried.
    Ready,
}

/// Who a lesson or a role path is for.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Side {
    /// Everyone.
    Shared,
    /// People who defend.
    Blue,
    /// People who attack with permission.
    Red,
    /// People who do both.
    Both,
    /// People who build systems.
    Build,
    /// People who lead, decide and check.
    Govern,
}

/// A place to read more.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Source {
    /// What it is called.
    pub name: String,
    /// Its address.
    pub url: String,
}

/// A part of a lesson with its own title.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Section {
    /// The title.
    pub title: String,
    /// What stands below it.
    pub blocks: Vec<Block>,
}

/// A question with answers to choose from.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Question {
    /// What is asked.
    pub text: Vec<Inline>,
    /// The answers. Exactly one is right.
    pub choices: Vec<Choice>,
    /// Why it is right.
    pub why: Vec<Block>,
}

/// One possible answer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Choice {
    /// The answer.
    pub text: Vec<Inline>,
    /// Whether it is the right one.
    pub right: bool,
}

/// What stands on the stage of an animation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
#[expect(missing_docs, reason = "the names say what they are")]
pub enum Icon {
    Camera,
    Car,
    Chip,
    Cloud,
    Coin,
    Database,
    Document,
    Factory,
    Gear,
    Key,
    Laptop,
    Mail,
    Phone,
    Radio,
    Robot,
    Server,
    Shield,
    Skull,
    User,
}

/// Someone or something in an animation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Actor {
    /// How it is drawn.
    pub icon: Icon,
    /// What it is called.
    pub name: String,
}

/// Who acts in one step of an animation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Acting {
    /// The attacker.
    Red,
    /// The defender.
    Blue,
    /// Nobody in particular. This is how it works on any day.
    Neutral,
}

/// One step of an animation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Scene {
    /// Where it starts: the place of an actor, counted from 0.
    pub from: usize,
    /// Where it goes. The same place means that the actor does it alone.
    pub to: usize,
    /// Who acts.
    pub side: Acting,
    /// The step in a few words.
    pub label: String,
    /// What happens, in a sentence or two.
    pub text: String,
    /// What can be seen of it afterwards.
    pub evidence: String,
}

/// Something that happens step by step.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Animation {
    /// What it shows.
    pub title: String,
    /// Everyone on the stage, from left to right.
    pub actors: Vec<Actor>,
    /// The steps, in order.
    pub steps: Vec<Scene>,
}

/// A lesson as it ships with Niteni.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct LessonText {
    /// Identifies the lesson. It never changes, because progress is saved with it.
    pub key: String,
    /// What it is about.
    pub title: String,
    /// How far it is.
    pub status: LessonStatus,
    /// The ATT&CK techniques that it explains.
    pub attack: Vec<String>,
    /// How long reading takes, in minutes.
    pub minutes: u32,
    /// Why it matters.
    pub intro: Vec<Block>,
    /// What someone can do afterwards.
    pub goals: Vec<Block>,
    /// The explanation.
    pub sections: Vec<Section>,
    /// What happens step by step.
    pub animation: Option<Animation>,
    /// Something safe to try.
    pub practice: Vec<Block>,
    /// Questions to answer from memory.
    pub questions: Vec<Question>,
    /// Where to read more.
    pub sources: Vec<Source>,
}

impl LessonText {
    /// A lesson of which only the title is known.
    pub fn planned(key: &str, title: &str) -> Self {
        Self {
            key: key.to_owned(),
            title: title.to_owned(),
            status: LessonStatus::Planned,
            attack: Vec::new(),
            minutes: 0,
            intro: Vec::new(),
            goals: Vec::new(),
            sections: Vec::new(),
            animation: None,
            practice: Vec::new(),
            questions: Vec::new(),
            sources: Vec::new(),
        }
    }

    /// How well it explains a technique: the smaller, the better. Nothing when it doesn't.
    ///
    /// Exactly this technique is better than the one above it or one below it. After
    /// that, the place counts, because a lesson names what it is mostly about first.
    pub fn distance_to(&self, technique: &str) -> Option<(bool, usize)> {
        self.attack
            .iter()
            .enumerate()
            .filter(|(_, id)| attack::same_family(id, technique))
            .map(|(place, id)| (id != technique, place))
            .min()
    }
}

/// An area of knowledge as it ships with Niteni: some lessons, and what belongs to all of
/// them.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AreaText {
    /// Identifies the area.
    pub key: String,
    /// What it is called.
    pub title: String,
    /// Who it is for.
    pub side: Side,
    /// What it is about, in one line.
    pub about: String,
    /// Its lessons, in the order in which they are best read.
    pub lessons: Vec<String>,
    /// What to look up quickly.
    pub cheat_sheet: Vec<Block>,
    /// What the words mean.
    pub words: Vec<Block>,
    /// Something that really happened.
    pub case: Vec<Block>,
    /// Where the case can be read.
    pub sources: Vec<Source>,
}

/// A role path as it ships with Niteni.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PathText {
    /// Identifies the path.
    pub key: String,
    /// The role.
    pub title: String,
    /// Which side it is on.
    pub side: Side,
    /// What someone in this role does, in one line.
    pub about: String,
    /// What to learn first.
    pub core: Vec<String>,
    /// What to learn then.
    pub advanced: Vec<String>,
    /// What someone in this role can do.
    pub skills: Vec<String>,
    /// Something to build at the end.
    pub project: String,
    /// What to show to others.
    pub portfolio: String,
}

/// Where someone is with a lesson.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum LearnState {
    /// Nothing happened yet.
    New,
    /// Someone began, and doesn't know everything yet.
    Started,
    /// Every question was answered right at least once.
    Learned,
}

/// One time that someone answered every question of a lesson.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Attempt {
    /// The day.
    pub day: Date,
    /// Whether every answer was right.
    pub passed: bool,
}

/// What follows from everything that someone did with a lesson.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Progress {
    /// Where someone is.
    pub state: LearnState,
    /// The day to repeat it, for example `2027-01-05`.
    pub due: Option<String>,
    /// True when that day has come.
    pub is_due: bool,
}

impl Progress {
    /// Works out where someone is. `has_begun` says that there are notes, or that the
    /// practice was done.
    pub fn of(attempts: &[Attempt], has_begun: bool, today: Date) -> Self {
        let mut known = 0;
        let mut due: Option<Date> = None;
        for attempt in attempts {
            if !attempt.passed {
                known = 0;
                due = Some(attempt.day.saturating_add(1.day()));
            } else if due.is_none_or(|due| attempt.day >= due) {
                // Repeating it too early doesn't show that it is still known.
                let days = WAIT_DAYS[known.min(WAIT_DAYS.len() - 1)];
                due = Some(attempt.day.saturating_add(days.days()));
                known += 1;
            }
        }
        let state = if attempts.iter().any(|attempt| attempt.passed) {
            LearnState::Learned
        } else if has_begun || !attempts.is_empty() {
            LearnState::Started
        } else {
            LearnState::New
        };
        // One that was never known isn't repeated. It is still to be learned.
        let due = due.filter(|_| state == LearnState::Learned);
        Self {
            state,
            is_due: due.is_some_and(|due| due <= today),
            due: due.map(|due| due.to_string()),
        }
    }
}

/// The answers to the questions of a lesson.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AttemptInput {
    /// How many answers were right the first time.
    pub right: u32,
    /// How many questions there were.
    pub asked: u32,
}

impl AttemptInput {
    /// Checks that the numbers make sense for a lesson with this many questions.
    pub fn check(self, questions: usize) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        if self.asked == 0 || self.right > self.asked || self.asked as usize != questions {
            form.problem("asked", "Answer every question first.");
        }
        form.done(self)
    }
}

/// Your own words about a lesson.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct LessonNoteInput {
    /// The note. Empty removes it.
    pub note: String,
}

impl LessonNoteInput {
    /// Cleans the text, or reports what needs fixing.
    pub fn check(&self) -> Result<Checked<Self>, Vec<FieldError>> {
        let mut form = Form::default();
        let note = form.text("note", &self.note, NOTE_MAX);
        form.done(Self { note })
    }
}

/// A lesson in a list.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct LessonSummary {
    /// Identifies the lesson.
    pub key: String,
    /// What it is about.
    pub title: String,
    /// How far it is.
    pub status: LessonStatus,
    /// The ATT&CK techniques that it explains.
    pub attack: Vec<String>,
    /// How long reading takes, in minutes.
    pub minutes: u32,
    /// Where someone is with it.
    pub progress: Progress,
}

/// One lesson with everything that someone did with it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Lesson {
    /// The lesson itself.
    pub text: LessonText,
    /// Where someone is with it.
    pub progress: Progress,
    /// Your own words about it.
    pub note: Prose,
    /// When the practice was done, in UTC.
    pub practised_at: Option<String>,
    /// The area it belongs to.
    pub area: Named,
    /// The lesson that comes after it in its area.
    pub next: Option<Named>,
    /// The role paths that need it.
    pub paths: Vec<Named>,
}

/// Another part of the learning map, by its key.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Named {
    /// Identifies it.
    pub key: String,
    /// What it is called.
    pub title: String,
}

/// An area of knowledge in the map.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct AreaSummary {
    /// Identifies the area.
    pub key: String,
    /// What it is called.
    pub title: String,
    /// Who it is for.
    pub side: Side,
    /// What it is about, in one line.
    pub about: String,
    /// Its lessons, in the order in which they are best read.
    pub lessons: Vec<LessonSummary>,
}

/// An area of knowledge with everything in it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Area {
    /// The area as it is in the map.
    pub summary: AreaSummary,
    /// What to look up quickly.
    pub cheat_sheet: Vec<Block>,
    /// What the words mean.
    pub words: Vec<Block>,
    /// Something that really happened.
    pub case: Vec<Block>,
    /// Where the case can be read.
    pub sources: Vec<Source>,
}

/// A role path in the map.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct PathSummary {
    /// Identifies the path.
    pub key: String,
    /// The role.
    pub title: String,
    /// Which side it is on.
    pub side: Side,
    /// What someone in this role does, in one line.
    pub about: String,
    /// How many lessons it has, without the shared basics.
    pub lessons: u32,
    /// How many of them were learned.
    pub learned: u32,
}

/// Something to tick in a role path.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Tick {
    /// What it says.
    pub text: String,
    /// Whether it was ticked.
    pub done: bool,
}

/// A role path with everything in it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct RolePath {
    /// The path as it is in the map.
    pub summary: PathSummary,
    /// True when this is the path that someone follows.
    pub is_mine: bool,
    /// What every role needs first.
    pub basics: Vec<LessonSummary>,
    /// What to learn then.
    pub core: Vec<LessonSummary>,
    /// What to learn after that.
    pub advanced: Vec<LessonSummary>,
    /// The first lesson that wasn't learned yet.
    pub next: Option<Named>,
    /// What someone in this role can do.
    pub skills: Vec<Tick>,
    /// Something to build at the end.
    pub project: Tick,
    /// What to show to others.
    pub portfolio: Tick,
}

/// Everything there is to learn.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct LearnMap {
    /// Every area with its lessons.
    pub areas: Vec<AreaSummary>,
    /// Every role path.
    pub paths: Vec<PathSummary>,
    /// The role path that someone chose, with the lesson to go on with.
    pub mine: Option<MyPath>,
}

/// The role path that someone follows.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, TS)]
#[ts(export_to = "types.ts")]
pub struct MyPath {
    /// The path.
    pub path: PathSummary,
    /// The first lesson that wasn't learned yet.
    pub next: Option<Named>,
}

/// What can be ticked in a role path.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum TickKind {
    /// Something that someone in this role can do.
    Skill,
    /// The project.
    Project,
    /// The piece for others to see.
    Portfolio,
}

named!(TickKind {
    Skill = "skill",
    Project = "project",
    Portfolio = "portfolio",
});

#[cfg(test)]
mod tests {
    use jiff::civil::date;

    use super::*;
    use crate::field::{assert_names_match, problems};

    const START: Date = date(2026, 12, 1);

    /// One attempt for each number of days after the start. Negative means that it failed.
    fn after(days: &[(i64, bool)], today: i64) -> Progress {
        let attempts: Vec<_> = days
            .iter()
            .map(|(day, passed)| Attempt {
                day: START.saturating_add(day.days()),
                passed: *passed,
            })
            .collect();
        Progress::of(&attempts, false, START.saturating_add(today.days()))
    }

    #[test]
    fn a_lesson_is_learned_when_every_answer_was_right() {
        assert_eq!(after(&[], 0).state, LearnState::New);
        let failed = after(&[(0, false)], 5);
        assert_eq!((failed.state, failed.is_due), (LearnState::Started, false));
        assert_eq!(
            after(&[(0, false), (0, true)], 0).state,
            LearnState::Learned
        );
        assert_eq!(Progress::of(&[], true, START).state, LearnState::Started);
    }

    #[test]
    fn it_is_repeated_later_and_later() {
        assert_eq!(after(&[(0, true)], 0).due.unwrap(), "2026-12-04");
        assert!(!after(&[(0, true)], 2).is_due);
        assert!(after(&[(0, true)], 3).is_due);
        // Known again after 3 days, so the next time is a week later.
        assert_eq!(after(&[(0, true), (3, true)], 3).due.unwrap(), "2026-12-11");
        let known_for_long = [(0, true), (3, true), (10, true), (31, true), (91, true)];
        assert_eq!(after(&known_for_long, 91).due.unwrap(), "2027-08-29");
    }

    #[test]
    fn repeating_too_early_changes_nothing() {
        let once = after(&[(0, true)], 1);
        let twice = after(&[(0, true), (1, true)], 1);
        assert_eq!(once, twice);
    }

    #[test]
    fn a_lesson_that_was_forgotten_comes_back_tomorrow() {
        let forgotten = after(&[(0, true), (3, true), (10, false)], 10);
        assert_eq!(forgotten.state, LearnState::Learned);
        assert_eq!(forgotten.due.unwrap(), "2026-12-12");
        let again = after(&[(0, true), (3, true), (10, false), (11, true)], 11);
        assert_eq!(again.due.unwrap(), "2026-12-15");
    }

    #[test]
    fn a_lesson_explains_the_whole_family_of_a_technique() {
        let mut lesson = LessonText::planned("secrets", "Secrets");
        lesson.attack = vec!["T1552.001".to_owned()];
        assert!(lesson.distance_to("T1552.001").is_some());
        assert!(lesson.distance_to("T1552").is_some());
        assert_eq!(lesson.distance_to("T1552.004"), None);
        lesson.attack = vec!["T1552".to_owned()];
        assert!(lesson.distance_to("T1552.004").is_some());
        assert_eq!(lesson.distance_to("T155"), None);
    }

    #[test]
    fn a_lesson_fits_best_when_it_is_mostly_about_the_technique() {
        let about = |attack: &[&str]| {
            let mut lesson = LessonText::planned("some", "Some lesson");
            lesson.attack = attack.iter().map(|id| (*id).to_owned()).collect();
            lesson.distance_to("T1552.001").unwrap()
        };
        let mostly = about(&["T1552.001", "T1078"]);
        let also = about(&["T1213", "T1552.001"]);
        let in_general = about(&["T1552"]);
        assert!(mostly < also);
        assert!(also < in_general);
    }

    #[test]
    fn half_an_attempt_does_not_count() {
        let check = |right, asked| AttemptInput { right, asked }.check(3);
        assert!(check(3, 3).is_ok());
        assert_eq!(problems(check(2, 2)), ["asked"]);
        assert_eq!(problems(check(4, 3)), ["asked"]);
    }

    #[test]
    fn saved_names_match_the_api_names() {
        assert_names_match(TickKind::ALL, TickKind::as_str);
    }
}
