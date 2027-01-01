# What Niteni does

## For whom

One security practitioner working alone, who may take the red side, the blue side
or both.

## The idea

Red teams test, blue teams watch, and what lies between them gets lost in chats and
spreadsheets. Niteni keeps both sides of every test together, and turns a missed
test into the next thing to fix and to learn.

It follows *niteni, nirokke, nambahi*, a Javanese learning idea
[attributed to Ki Hadjar Dewantara](https://english.uny.ac.id/node/1741):

| Step | Meaning | Here |
| --- | --- | --- |
| Niteni | Observe | Study how attackers behave and the traces they leave |
| Nirokke | Imitate | Red safely repeats that behaviour in an approved test |
| Nambahi | Develop | Blue adds a detection or a fix, and the lesson is kept |

## What it is not

It doesn't scan, exploit or bypass anything. It has no team accounts, no cloud and
no findings written by AI.

## The rules

### Assessments

An assessment is one question, tested from both sides. It goes through eight stages:

1. **Plan**
2. **Approve scope**
3. **Execute**
4. **Detect**
5. **Report**
6. **Remediate**
7. **Retest**
8. **Learn**

- A stage is finished when its whole checklist is done. Stages are worked through in
  order.
- No test can be logged before the scope is approved.
- What can be proven must be true. "Blue has looked for every test" can't be ticked
  while a test is not checked, and a new unchecked test opens that stage again.
- A blocked step always says what is missing.
- An assessment keeps the ATT&CK version it was started with.

The checklists are in [`stage.rs`](../crates/core/src/stage.rs).

### Tests

- Every test has a technique, a goal (ATT&CK tactic), a place and a time.
- A place is only a name: a host, a website or an application. The same name is the same
  place, whether it is written in capitals or not. Names that are in use are suggested.
- Blue's result is one of five: **prevented**, **detected**, **logged only**, **not
  checked** or **missed**. "Not checked" is never treated as safe.
- Notes say where a secret is kept, never the secret itself.

### The ATT&CK matrix

- Every assessment has its own matrix. A new one starts empty, and older ones never
  change.
- In one place, only the newest test counts. A retest replaces the result before it.
- Tested in several places, a cell shows the worst result.
- Only the goal that was chosen for a test is coloured, even when its technique
  belongs to several goals.
- A technique also shows the results of its sub-techniques.

### Findings

- A finding closes only after a passed retest, or as an accepted risk with a name and a
  date for the next look.
- Its status is worked out from its history. A step can't be changed later, only
  followed by another one.
- Text that looks like a password, a key or an ID number gives a warning, and one click
  hides it.

### Scans

- An import that fails changes nothing, and the original file is kept.
- A host or port that is missing from the second scan is "not scanned", unless that scan
  really looked at it. It is never "fixed" by silence.

### Reports

- Reports use saved records only. The same data always gives the same report.

### Detections

- A detection can go live only when the newest test of its technique was detected or
  prevented. When a later test is missed, it needs work again.

### Learning

- A lesson is learned when every answer is right at the first choice. It comes back after
  3, 7, 21, 60 and 180 days.
- A lesson says whether it is planned, a draft or ready.
- What a lesson leaves out, it says.
- A film explains the lesson. It never starts by itself, everything that is spoken in it can
  also be read, and its voice can be turned off for good.
- A missed or only logged test suggests the lessons about its technique, also after a
  retest went well. A test that is not checked suggests nothing yet, and the page says
  so.
- When no lesson explains a technique, that is said too.

### Incident mode

- It is shown as coming soon, and does nothing yet.

### Notes

- Everything can be saved as notes: a Markdown file for each record, linked with the others.
- The files are not encrypted. The app says so before it saves them, and so does the first
  note. Text that looks like a secret gives a warning.
- Nothing is left out in silence. The first note says what isn't there.
