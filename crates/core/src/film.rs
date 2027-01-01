//! Films. A film explains what a lesson is about: people, things and screens play it, and
//! a narrator says what it means.
//!
//! There is no video file. The web app draws a film while someone watches it, from nothing
//! but the text that is described here. So a film is as small as a page of Markdown, and
//! anyone can change it.

use std::collections::{BTreeMap, HashSet};

use serde::{Deserialize, Serialize};
use ts_rs::TS;

/// Longer texts don't fit, or nobody can read them while they are spoken.
const TITLE_MAX: usize = 56;
const LABEL_MAX: usize = 40;
const EVIDENCE_MAX: usize = 68;
const SAY_MAX: usize = 150;
const TALK_MAX: usize = 90;
const NAME_MAX: usize = 26;
/// More than this is too small to see.
const STAGE_MAX: usize = 5;
const SCREENS_MAX: usize = 3;

/// A film as it ships with Niteni.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Film {
    /// The name of its file.
    #[serde(skip_deserializing)]
    pub key: String,
    /// What it shows.
    pub title: String,
    /// The one sentence that someone should still know next week.
    #[serde(default)]
    pub remember: Option<String>,
    /// Everyone and everything that plays in it. The scenes use these short names.
    pub cast: BTreeMap<String, Cast>,
    /// What can be read in it, such as a mail or a list.
    #[serde(default)]
    pub screens: BTreeMap<String, Screen>,
    /// What happens, in order.
    pub scenes: Vec<Scene>,
    /// Where each spoken line is in the sound file. Lines without one are only shown.
    #[serde(skip_deserializing)]
    pub voice: Vec<Spoken>,
}

/// Someone or something in a film.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Cast {
    /// What it is called.
    pub name: String,
    /// How it is drawn.
    pub looks: Looks,
}

/// How someone or something is drawn. The first ones are people.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
#[expect(missing_docs, reason = "the names say what they are")]
pub enum Looks {
    Bun,
    Curls,
    Elder,
    Helmet,
    Hood,
    Long,
    Short,
    Veil,
    Bank,
    Bell,
    Bird,
    Book,
    Box,
    Bucket,
    Bug,
    Button,
    Camera,
    Car,
    Card,
    Chip,
    Clock,
    Cloud,
    Coin,
    Cookie,
    Crowd,
    Database,
    Document,
    Door,
    Factory,
    Gate,
    Gear,
    Key,
    Laptop,
    Lock,
    Magnifier,
    Mail,
    Office,
    Phone,
    Pump,
    Radio,
    Robot,
    Router,
    Safe,
    Scales,
    Server,
    Shield,
    Skull,
    Ticket,
    Usb,
    User,
}

impl Looks {
    /// Whether it has a face, and hands to point with.
    pub fn is_person(self) -> bool {
        matches!(
            self,
            Self::Bun
                | Self::Curls
                | Self::Elder
                | Self::Helmet
                | Self::Hood
                | Self::Long
                | Self::Short
                | Self::Veil
        )
    }

    /// Whether a part of it opens, like the leaf of a door.
    fn opens(self) -> bool {
        matches!(
            self,
            Self::Box | Self::Door | Self::Gate | Self::Lock | Self::Safe
        )
    }
}

/// Something to read.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Screen {
    /// What kind of thing it is.
    pub kind: ScreenKind,
    /// What stands at its top.
    pub title: String,
    /// It is closed until something opens it.
    #[serde(default)]
    pub locked: bool,
    /// What stands on it, from the top.
    #[serde(default)]
    pub lines: Vec<Line>,
}

/// What kind of thing a screen is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum ScreenKind {
    /// A page in a browser. Its title is its address, or its name.
    Page,
    /// A mailbox, or one mail.
    Mail,
    /// A conversation.
    Chat,
    /// A phone.
    Phone,
    /// Something printed, such as a contract.
    Paper,
    /// Numbers and lists of a program.
    Board,
    /// Code, commands or a log, light on dark.
    Code,
}

/// One line on a screen.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Line {
    /// Its name, when something happens to it.
    #[serde(default)]
    pub id: Option<String>,
    /// It isn't there from the beginning.
    #[serde(default)]
    pub later: bool,
    /// What it shows.
    #[serde(flatten)]
    pub shows: Shows,
}

/// What a line of a screen shows.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Shows {
    /// A title.
    Title(String),
    /// Ordinary text.
    Text(String),
    /// Small text.
    Small(String),
    /// One line of a table. The first part is bold.
    Row(Vec<String>),
    /// A name, and a box with what was typed into it.
    Field(String, String),
    /// A name on the left, and its value on the right.
    Pair(String, String),
    /// A button.
    Button(String),
    /// A name, and its value in very large letters.
    Value(String, String),
    /// Code. Spaces at its start stay.
    Code(String),
    /// A folder, and how many things are in it.
    Folder(String, String),
    /// A name, and how full its bar is, from 0 to 100. That means percent, unless something
    /// else follows the number, as in `8 ms`.
    Bar(String, String),
    /// Small boxes in a row, such as letters in memory. A space parts them.
    Cells(String),
    /// Columns next to each other.
    Graph(Vec<u32>),
    /// What someone says: who, and what.
    Said(String, String),
    /// A picture of someone or something, with a few words below it.
    Picture(Looks, String),
}

/// Who acts in one scene of a film.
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

/// A part of a film in which the same things stand on the stage.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Scene {
    /// Who acts.
    pub side: Acting,
    /// The scene in a few words.
    pub label: String,
    /// What can be seen of it afterwards.
    #[serde(default)]
    pub evidence: Option<String>,
    /// What stands on the stage, from left to right: names from the cast and the screens.
    pub stage: Vec<String>,
    /// Who doesn't notice what happens, and looks the other way.
    #[serde(default)]
    pub unaware: Option<String>,
    /// These screens look new again, as if nothing had happened to them before.
    #[serde(default)]
    pub fresh: Vec<String>,
    /// What is said and done, one after the other.
    pub beats: Vec<Beat>,
}

/// One sentence, and what happens while it is spoken.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
#[ts(export_to = "types.ts")]
pub struct Beat {
    /// What the narrator says.
    #[serde(default)]
    pub say: Option<String>,
    /// What is looked at from nearby.
    #[serde(default)]
    pub look: Option<String>,
    /// What happens.
    #[serde(default, rename = "do")]
    pub actions: Vec<Action>,
}

/// Something that happens. A line of a screen is called `screen.line`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case", deny_unknown_fields)]
#[ts(export_to = "types.ts")]
#[expect(missing_docs, reason = "the fields are explained at each action")]
pub enum Action {
    /// Something flies from one to the other: a thing, or a few words.
    Send {
        what: String,
        from: String,
        to: String,
        /// So many of them, one after the other.
        #[serde(default)]
        times: Option<u32>,
        /// It is closed, and nobody on the way can look into it.
        #[serde(default)]
        locked: bool,
        /// It isn't let in, and falls down.
        #[serde(default)]
        refused: bool,
        /// Whoever gets it holds it from then on.
        #[serde(default)]
        keep: bool,
    },
    /// From now on, someone holds this. Without `what`, they put it down.
    Hold {
        who: String,
        #[serde(default)]
        what: Option<String>,
    },
    /// Opens a closed screen, or a door, a gate, a box, a lock or a safe.
    Open(String),
    /// Closes it.
    Close(String),
    /// A line is written, sign after sign.
    Type(String),
    /// Someone clicks on a line.
    Click(String),
    /// A line appears.
    Add(String),
    /// A line falls into another one, such as a folder.
    Drop { at: String, into: String },
    /// A line lights up, or some of its words.
    Mark {
        at: String,
        #[serde(default)]
        words: Option<String>,
    },
    /// A line is crossed out.
    Strike(String),
    /// A line is checked, and right.
    Tick(String),
    /// A line is checked, and wrong.
    Cross(String),
    /// The value of a line becomes another one.
    Change { at: String, to: String },
    /// A stamp comes down on a screen.
    Stamp { on: String, text: String },
    /// A number runs, above something or at the edge of a screen.
    Count {
        on: String,
        text: String,
        from: u32,
        to: u32,
    },
    /// Someone reads a screen, line after line.
    Read(String),
    /// Something shakes.
    Shake(String),
    /// Something rings, or sends out waves.
    Ring(String),
    /// Someone holds their hands in this way until the scene ends. Only a phone stays at the
    /// ear until they do something else.
    Pose {
        who: String,
        #[serde(rename = "as")]
        gesture: Gesture,
    },
    /// What a face shows.
    Feel {
        who: String,
        #[serde(rename = "as")]
        mood: Mood,
    },
    /// Someone speaks, with a voice of their own.
    Talk { who: String, text: String },
    /// Someone or something comes only now.
    Enter(String),
    /// Someone or something goes.
    Leave(String),
    /// Someone or something turns into something else.
    Become {
        who: String,
        looks: Looks,
        #[serde(default)]
        name: Option<String>,
    },
    /// Something falls over, and works no more.
    Fall(String),
    /// It stands again.
    Rise(String),
    /// What time it is, or how much time has passed.
    Time(String),
    /// Nothing happens for so many milliseconds.
    Wait(u32),
    /// This happens together with the action before it.
    With(Box<Self>),
}

/// How someone holds their hands.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
pub enum Gesture {
    /// Down.
    Rest,
    /// Points at something.
    Point,
    /// An open hand, for a question or a gift.
    Give,
    /// Up, for "stop" or "here I am".
    Up,
    /// At the chin, thinking.
    Chin,
    /// A phone at the ear.
    Call,
}

/// What a face shows.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(rename_all = "snake_case")]
#[ts(export_to = "types.ts")]
#[expect(missing_docs, reason = "the names say what they are")]
pub enum Mood {
    Calm,
    Happy,
    Worried,
    Shocked,
    Angry,
}

/// Where a spoken line is in the sound file of its film.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[ts(export_to = "types.ts")]
pub struct Spoken {
    /// Who says it: a name from the cast, or `narrator`.
    pub by: String,
    /// The words.
    pub text: String,
    /// Where it begins, in milliseconds.
    pub from: u32,
    /// Where it ends.
    pub to: u32,
}

/// Who says what nobody on the stage says.
pub const NARRATOR: &str = "narrator";

impl Film {
    /// Everything that is spoken, in order: who says it, and the words.
    pub fn lines(&self) -> Vec<(&str, String)> {
        let mut lines = vec![(NARRATOR, self.title.clone())];
        for (number, scene) in self.scenes.iter().enumerate() {
            for beat in &scene.beats {
                lines.extend(beat.say.iter().map(|text| (NARRATOR, text.clone())));
                lines.extend(
                    beat.actions
                        .iter()
                        .filter_map(|action| match action.alone() {
                            Action::Talk { who, text } => Some((who.as_str(), text.clone())),
                            _ => None,
                        }),
                );
            }
            if let Some(evidence) = &scene.evidence {
                // The question is asked once. After that, the eye is enough.
                let question = if number == 0 {
                    "What can be seen? "
                } else {
                    ""
                };
                lines.push((NARRATOR, format!("{question}{}", sentence(evidence))));
            }
        }
        lines.extend(self.remember.iter().map(|text| (NARRATOR, text.clone())));
        lines
    }

    /// Everything that would look wrong, in words that say where it is.
    pub fn problems(&self) -> Vec<String> {
        let mut check = Check {
            film: self,
            place: "the top".to_owned(),
            problems: Vec::new(),
        };
        check.top();
        for scene in &self.scenes {
            check.scene(scene);
        }
        check.problems
    }

    /// Everything that a line ever shows: what stands there, and what it changes to.
    fn texts(&self, target: &str) -> Vec<String> {
        let beats = self.scenes.iter().flat_map(|scene| &scene.beats);
        let changes =
            beats
                .flat_map(|beat| &beat.actions)
                .filter_map(|action| match action.alone() {
                    Action::Change { at, to } if at == target => Some(to.clone()),
                    _ => None,
                });
        self.line(target)
            .map(Line::text)
            .into_iter()
            .chain(changes)
            .collect()
    }

    fn line(&self, target: &str) -> Option<&Line> {
        let (screen, id) = target.split_once('.')?;
        let lines = &self.screens.get(screen)?.lines;
        lines.iter().find(|line| line.id.as_deref() == Some(id))
    }
}

/// Spoken words need an end, or the voice stays up.
fn sentence(text: &str) -> String {
    if text.ends_with(['.', '?', '!', '"']) {
        text.to_owned()
    } else {
        format!("{text}.")
    }
}

impl Action {
    /// The action itself, when it happens together with the one before it.
    fn alone(&self) -> &Self {
        match self {
            Self::With(action) => action.alone(),
            action => action,
        }
    }
}

/// Goes through a film and writes down what is wrong.
struct Check<'a> {
    film: &'a Film,
    place: String,
    problems: Vec<String>,
}

impl Check<'_> {
    fn problem(&mut self, what: impl AsRef<str>) {
        self.problems
            .push(format!("{}: {}", self.place, what.as_ref()));
    }

    fn short(&mut self, what: &str, text: &str, max: usize) {
        let length = text.chars().count();
        if length == 0 {
            self.problem(format!("{what} is empty"));
        } else if length > max {
            self.problem(format!("{what} has {length} signs, and {max} fit: {text}"));
        }
    }

    fn top(&mut self) {
        let film = self.film;
        self.short("the title", &film.title, TITLE_MAX);
        if let Some(text) = &film.remember {
            self.short("the sentence to remember", text, SAY_MAX);
        }
        if !(2..=8).contains(&film.scenes.len()) {
            self.problem("a film has two to eight scenes");
        }
        for (key, cast) in &film.cast {
            self.short(&format!("the name of {key}"), &cast.name, NAME_MAX);
            if film.screens.contains_key(key) || key == NARRATOR || key.contains('.') {
                self.problem(format!("{key} can't be a name in the cast"));
            }
        }
        for (key, screen) in &film.screens {
            let mut seen = HashSet::new();
            for id in screen.lines.iter().filter_map(|line| line.id.as_ref()) {
                if !seen.insert(id) {
                    self.problem(format!("{key}.{id} is there twice"));
                }
            }
        }
        let beats = film.scenes.iter().flat_map(|scene| &scene.beats);
        let coming: HashSet<_> = beats
            .flat_map(|beat| &beat.actions)
            .filter_map(|action| match action.alone() {
                Action::Add(line) | Action::Type(line) => Some(line.as_str()),
                _ => None,
            })
            .collect();
        for (key, screen) in &film.screens {
            for line in screen.lines.iter().filter(|line| line.later) {
                let name = format!("{key}.{}", line.id.as_deref().unwrap_or("?"));
                if !coming.contains(name.as_str()) {
                    self.problem(format!("{name} comes later, but nothing adds it"));
                }
            }
        }
        let used: HashSet<_> = film.scenes.iter().flat_map(|scene| &scene.stage).collect();
        for key in film.cast.keys().chain(film.screens.keys()) {
            if !used.contains(key) {
                self.problem(format!("{key} never comes on the stage"));
            }
        }
    }

    fn scene(&mut self, scene: &Scene) {
        self.place = format!("\"{}\"", scene.label);
        self.short("the label", &scene.label, LABEL_MAX);
        if let Some(evidence) = &scene.evidence {
            self.short("what can be seen", evidence, EVIDENCE_MAX);
        }
        let film = self.film;
        let screens = scene
            .stage
            .iter()
            .filter(|key| film.screens.contains_key(*key));
        if !(1..=STAGE_MAX).contains(&scene.stage.len()) || screens.count() > SCREENS_MAX {
            self.problem("one to five stand on the stage, and at most three of them are screens");
        }
        let mut seen = HashSet::new();
        for key in &scene.stage {
            if !film.cast.contains_key(key) && !film.screens.contains_key(key) {
                self.problem(format!("there is no {key}"));
            }
            if !seen.insert(key) {
                self.problem(format!("{key} can't stand in two places"));
            }
        }
        for key in scene.fresh.iter().chain(&scene.unaware) {
            self.on_stage(scene, key);
        }
        if scene.beats.is_empty() {
            self.problem("nothing happens");
        }
        for beat in &scene.beats {
            if let Some(text) = &beat.say {
                self.short("a sentence", text, SAY_MAX);
            }
            if let Some(key) = &beat.look {
                self.on_stage(scene, key);
            }
            for action in &beat.actions {
                self.action(scene, action.alone());
            }
        }
    }

    fn on_stage(&mut self, scene: &Scene, target: &str) {
        let key = target.split('.').next().unwrap_or_default();
        if !scene.stage.iter().any(|one| one == key) {
            self.problem(format!("{key} isn't on the stage"));
        } else if target.contains('.') && self.film.line(target).is_none() {
            self.problem(format!("there is no line {target}"));
        }
    }

    /// Something that only people can do.
    fn person(&mut self, scene: &Scene, key: &str) {
        self.on_stage(scene, key);
        if !self
            .film
            .cast
            .get(key)
            .is_some_and(|one| one.looks.is_person())
        {
            self.problem(format!("{key} isn't a person"));
        }
    }

    /// What is sent or held: a thing, or words to read.
    fn carried(&mut self, what: &str) {
        let is_word = what.chars().all(|sign| sign.is_lowercase() || sign == '_');
        if is_word && !is_thing(what) {
            self.problem(format!(
                "nothing looks like \"{what}\". Words to read begin with a capital letter"
            ));
        }
        self.short("what is carried", what, LABEL_MAX);
    }

    fn action(&mut self, scene: &Scene, action: &Action) {
        match action {
            Action::Send { what, from, to, .. } => {
                self.carried(what);
                self.on_stage(scene, from);
                self.on_stage(scene, to);
                if from == to {
                    self.problem(format!("{from} can't send something to itself"));
                }
            }
            Action::Hold { who, what } => {
                self.on_stage(scene, who);
                if let Some(what) = what {
                    self.carried(what);
                }
            }
            Action::Open(key) | Action::Close(key) => {
                self.on_stage(scene, key);
                let opens = self.film.screens.contains_key(key)
                    || self.film.cast.get(key).is_some_and(|one| one.looks.opens());
                if !opens {
                    self.problem(format!("{key} has nothing that opens"));
                }
            }
            Action::Type(line)
            | Action::Click(line)
            | Action::Strike(line)
            | Action::Tick(line)
            | Action::Cross(line)
            | Action::Change { at: line, .. } => self.line(scene, line),
            Action::Add(line) => {
                self.line(scene, line);
                if self.film.line(line).is_some_and(|line| !line.later) {
                    self.problem(format!("{line} is there already. It needs \"later\""));
                }
            }
            Action::Mark { at, words } => {
                self.line(scene, at);
                let texts = self.film.texts(at);
                if let Some(words) = words
                    && !texts.iter().any(|text| text.contains(words))
                {
                    self.problem(format!("\"{words}\" isn't in {at}"));
                }
            }
            Action::Drop { at, into } => {
                self.line(scene, at);
                self.line(scene, into);
            }
            Action::Stamp { on, .. } | Action::Read(on) => {
                self.on_stage(scene, on);
                if !self.film.screens.contains_key(on) {
                    self.problem(format!("{on} isn't a screen"));
                }
            }
            Action::Count { on: key, .. }
            | Action::Shake(key)
            | Action::Ring(key)
            | Action::Enter(key)
            | Action::Leave(key) => self.on_stage(scene, key),
            Action::Become { who: key, .. } | Action::Fall(key) | Action::Rise(key) => {
                self.on_stage(scene, key);
                if !self.film.cast.contains_key(key) {
                    self.problem(format!("{key} isn't in the cast"));
                }
            }
            Action::Pose { who, .. } | Action::Feel { who, .. } => self.person(scene, who),
            Action::Talk { who, text } => {
                self.person(scene, who);
                self.short("what someone says", text, TALK_MAX);
            }
            Action::Time(text) => self.short("a time", text, NAME_MAX),
            Action::Wait(time) => {
                if *time > 5000 {
                    self.problem("nobody waits longer than five seconds");
                }
            }
            Action::With(_) => {}
        }
    }

    fn line(&mut self, scene: &Scene, target: &str) {
        self.on_stage(scene, target);
        if !target.contains('.') {
            self.problem(format!("{target} isn't a line of a screen"));
        }
    }
}

impl Line {
    /// The part of it that changes, or that is typed.
    fn text(&self) -> String {
        match &self.shows {
            Shows::Title(text)
            | Shows::Text(text)
            | Shows::Small(text)
            | Shows::Button(text)
            | Shows::Code(text)
            | Shows::Cells(text)
            | Shows::Field(_, text)
            | Shows::Pair(_, text)
            | Shows::Value(_, text)
            | Shows::Folder(_, text)
            | Shows::Bar(_, text)
            | Shows::Said(_, text)
            | Shows::Picture(_, text) => text.clone(),
            Shows::Row(parts) => parts.last().cloned().unwrap_or_default(),
            Shows::Graph(values) => {
                let values: Vec<_> = values.iter().map(u32::to_string).collect();
                values.join(" ")
            }
        }
    }
}

fn is_thing(name: &str) -> bool {
    use serde::de::{IntoDeserializer, value::Error};
    Looks::deserialize(IntoDeserializer::<Error>::into_deserializer(name))
        .is_ok_and(|looks| !looks.is_person())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn film() -> Film {
        serde_json::from_value(serde_json::json!({
            "title": "An invoice with a new account number",
            "remember": "Call first.",
            "cast": {
                "attacker": { "name": "Attacker", "looks": "hood" },
                "door": { "name": "Side door", "looks": "door" },
            },
            "screens": {
                "mail": {
                    "kind": "mail",
                    "title": "Mailbox",
                    "lines": [
                        { "id": "account", "pair": ["Account", "3301 4471"] },
                        { "id": "new", "later": true, "text": "Please pay today" },
                    ],
                },
            },
            "scenes": [
                {
                    "side": "red",
                    "label": "Read along",
                    "evidence": "A sign-in from a new place",
                    "stage": ["attacker", "mail"],
                    "beats": [{ "say": "Someone reads.", "do": [{ "add": "mail.new" }] }],
                },
                {
                    "side": "blue",
                    "label": "Close the door",
                    "evidence": "\"We never wrote that\"",
                    "stage": ["attacker", "door"],
                    "beats": [
                        { "do": [
                            { "close": "door" },
                            { "with": { "talk": { "who": "attacker", "text": "Oh no." } } },
                        ] },
                    ],
                },
            ],
        }))
        .unwrap()
    }

    fn problems_with(change: impl FnOnce(&mut Film)) -> String {
        let mut film = film();
        change(&mut film);
        film.problems().join("\n")
    }

    fn doing(action: Action) -> String {
        problems_with(|film| film.scenes[0].beats[0].actions.push(action))
    }

    #[test]
    fn a_good_film_has_no_problems() {
        assert_eq!(film().problems(), Vec::<String>::new());
    }

    #[test]
    fn everything_that_is_spoken_is_known_in_order() {
        let film = film();
        let lines = film.lines();
        let lines: Vec<_> = lines
            .iter()
            .map(|(by, text)| (*by, text.as_str()))
            .collect();
        assert_eq!(
            lines,
            [
                (NARRATOR, "An invoice with a new account number"),
                (NARRATOR, "Someone reads."),
                (NARRATOR, "What can be seen? A sign-in from a new place."),
                ("attacker", "Oh no."),
                (NARRATOR, "\"We never wrote that\""),
                (NARRATOR, "Call first."),
            ]
        );
    }

    #[test]
    fn a_problem_says_where_it_is() {
        let problem = problems_with(|film| film.scenes[1].stage.push("window".to_owned()));
        assert_eq!(problem, "\"Close the door\": there is no window");
    }

    #[test]
    fn nothing_happens_to_what_is_not_there() {
        let send = |what: &str, to: &str| Action::Send {
            what: what.to_owned(),
            from: "attacker".to_owned(),
            to: to.to_owned(),
            times: None,
            locked: false,
            refused: false,
            keep: false,
        };
        assert_eq!(doing(send("key", "mail.account")), "");
        assert_eq!(doing(send("Password", "mail")), "");
        assert!(doing(send("sheild", "mail")).contains("nothing looks like"));
        assert!(doing(send("key", "door")).contains("isn't on the stage"));
        assert!(doing(Action::Click("mail.button".to_owned())).contains("no line mail.button"));
        assert!(doing(Action::Click("mail".to_owned())).contains("isn't a line"));
        assert!(doing(Action::Open("attacker".to_owned())).contains("nothing that opens"));
        assert!(doing(Action::Add("mail.account".to_owned())).contains("there already"));
        let mark = Action::Mark {
            at: "mail.account".to_owned(),
            words: Some("9038".to_owned()),
        };
        assert!(doing(mark).contains("\"9038\" isn't in mail.account"));
    }

    #[test]
    fn a_line_that_comes_later_has_to_come() {
        let problem = problems_with(|film| film.scenes[0].beats[0].actions.clear());
        assert!(problem.contains("mail.new comes later, but nothing adds it"));
    }

    #[test]
    fn only_people_speak() {
        let problem = problems_with(|film| {
            film.scenes[1].beats[0].actions = vec![Action::Talk {
                who: "door".to_owned(),
                text: "Creak.".to_owned(),
            }];
        });
        assert!(problem.contains("door isn't a person"));
    }

    #[test]
    fn what_nobody_can_read_in_time_is_too_long() {
        let problem = problems_with(|film| film.scenes[0].label = "a".repeat(LABEL_MAX + 1));
        assert!(problem.contains("41 signs, and 40 fit"));
    }
}
