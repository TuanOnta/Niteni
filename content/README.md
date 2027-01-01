# Content

Everything people can read and watch in Niteni, as plain text. You need no tools beyond an
editor.

| Folder | Holds |
| --- | --- |
| `lessons/` | One Markdown file for each lesson |
| `films/` | The storyboard of each film, drawn by the app while someone watches it |
| `voices/` | What is spoken in the films. A program writes these files |
| `areas/` | 22 areas: their lessons, a cheat sheet, important words and a real case |
| `paths/` | Which lessons belong to which role, and in which order |
| `write-ups/` | Ready texts for findings |
| `reports/` | Templates for reports |

All 200 lessons are written. They share 192 films across 22 areas.
Each lesson stays a draft until a person has checked it.

166 films were written by hand. 26 are simple ones, made by a program from a few steps. They
begin with a comment that says so, and wait for somebody who writes a better one.

## The rules

- **Explain every technique in full:** how it works, why it works, the traces it leaves
  and how to stop it. No topic is hidden because it belongs to the red side.
- **Explain, don't arm.** No ready-to-use exploits, no malware, no real targets. When
  something is left out, say so and why.
- **Teach both sides together.** A lesson about an attack also shows what blue can see.
- **Practice is safe.** Use your own machines or apps that are made for it, such as
  [OWASP Juice Shop](https://owasp.org/projects/juice-shop).
- **Only invented data**, as everywhere in Niteni.
- **Simple English.** Short sentences, no jargon without an explanation.

## A lesson

```md
---
title: Networks and ports
status: draft
attack:
  - T1046
film: tcp
sources:
  - name: Nmap reference guide
    url: https://nmap.org/book/man.html
---

Why this matters, in one or two sentences.

## You will be able to

- Explain open, closed and filtered ports

## A title of your own

As many of these sections as you need.

## Practice

Something safe to do, on your own computer or in a lab.

## Check yourself

**A question?**

- [ ] A wrong answer
- [x] The right answer, exactly one
- [ ] Another wrong answer

Why it is right.
```

- The file name is the lesson's key. Paths, progress and notes use it, so it never
  changes.
- `attack` and `film` may be left out.
- `attack` starts with the technique that the lesson is mostly about. Niteni suggests
  lessons for a missed test, and this order decides which one comes first.
- `status` is `planned`, `draft` or `ready`. A lesson is `ready` when a person has checked
  its facts against its sources, opened every link, tried its practice and watched its
  film.

## A film

A film explains what the lesson is about, in about a minute and a half. People, things and
screens play it, and a narrator says what it means. There is no video file: the app draws
every picture from this text. [`films/bec.yaml`](films/bec.yaml) is a good one to read first.

```yaml
title: An invoice with a new account number
remember: A new account number always gets a phone call, to a number you already had.

cast:
  attacker: { name: Attacker, looks: hood }
  supplier: { name: Supplier, looks: short }

screens:
  inbox:
    kind: mail
    title: Mailbox of the supplier
    locked: true
    lines:
      - { id: a, row: [Rina, "We pay invoice 2041 on 30 March"] }

scenes:
  - side: red
    label: Read along for weeks
    evidence: A sign-in from a new place
    stage: [attacker, inbox, supplier]
    unaware: supplier
    beats:
      - say: The attacker has a stolen password. It opens the mailbox of a supplier.
        do:
          - send: { what: key, from: attacker, to: inbox }
          - open: inbox
      - say: When do they pay?
        look: inbox
        do:
          - mark: { at: inbox.a, words: 30 March }
```

- `cast` gives everyone and everything a short name. `looks` is a person or a thing. The
  style guide in the app shows all of them.
- `screens` are what can be read. `kind` is `page`, `mail`, `chat`, `phone`, `paper`, `board`
  or `code`. A line is one of `title`, `text`, `small`, `row`, `field`, `pair`, `button`,
  `value`, `code`, `folder`, `bar`, `cells`, `graph`, `said` or `picture`. It needs an `id`
  when something happens to it, and `later: true` when it isn't there from the beginning.
- A scene has a `side`: `red`, `blue` or `neutral`. `stage` names who and what stands there,
  from left to right, at most five. `evidence` is what can be seen of it afterwards.
- A beat is one sentence, and what happens while it is spoken. Without `say`, only the people
  on the stage speak. `look` brings the camera closer.
- Everything under `do` happens one after the other. `with` makes something happen together
  with the thing before it: `- with: { feel: { who: supplier, as: shocked } }`.

| What can happen | |
| --- | --- |
| `send`, `hold` | Something flies from one to the other, or is held. `refused`, `locked`, `keep` and `times` say how |
| `enter`, `leave`, `fall`, `rise`, `become` | Someone or something comes, goes, breaks, stands again, or turns into something else |
| `talk`, `feel`, `pose` | What people say, what their face shows, and what their hands do |
| `open`, `close`, `ring`, `shake` | Doors, gates, safes, boxes, locks and closed screens, and everything that makes itself noticed |
| `type`, `click`, `add`, `change`, `drop` | What happens to a line |
| `mark`, `strike`, `tick`, `cross`, `read`, `stamp` | What someone notices about it |
| `count`, `time`, `wait` | A number runs, time has passed, or nothing happens |

Every one of them is explained in [`film.rs`](../crates/core/src/film.rs).

What makes a good film:

- **One story with names and numbers**, and not a list of facts. Show the trick on a real
  screen, and then what gives it away.
- **Short sentences for the ear.** Read them aloud. Up to 150 signs fit.
- **Never show something wrong.** A key that flies is a key that somebody else has now. With a
  passkey or a signature, the secret stays at home.
- **Nobody is stupid in it.** People who make a mistake are tired or in a hurry.

After you changed what is said, the voice has to speak it once more. Until then, the app shows
the new words and says nothing. `python scripts/speak.py` explains what it needs.

## An area

The front matter has `title`, `order`, `side`, `about`, `lessons`, `sources`, and
`planned` with the titles of lessons that don't exist yet. Then come three sections:
`## Cheat sheet`, `## Words` and `## What really happened`, a real public case with its
source.

## A role path

`title`, `side` (`shared`, `blue`, `red`, `both`, `build` or `govern`), `about`, `core`,
`advanced`, `skills`, `project` and `portfolio`.

## A write-up

`title`, `severity`, `technique` and `sources`, then `## What is wrong`,
`## What can happen` and `## How to fix it`.

## Check your change

```sh
cargo test -p niteni-content
```

This finds techniques, films and lessons that don't exist, questions without exactly one right
answer, and sections that are missing. In a film, it finds everything that isn't on the stage,
lines that don't exist, texts that don't fit, and sentences that nobody has spoken yet.
