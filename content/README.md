# Content

Everything people can read in Niteni, as plain text. You need no tools beyond an editor.

| Folder | Holds |
| --- | --- |
| `lessons/` | One Markdown file for each lesson |
| `animations/` | What happens step by step, drawn by the player in the app |
| `areas/` | 22 areas: their lessons, a cheat sheet, important words and a real case |
| `paths/` | Which lessons belong to which role, and in which order |
| `write-ups/` | Ready texts for findings |
| `reports/` | Templates for reports |

The map has 200 lessons. 169 are written, one is a short draft that needs a new version,
and 30 are missing. All of them are marked as drafts, because nobody has checked them yet.

## The rules

- **Explain every technique in full:** how it works, why it works, the traces it leaves
  and how to stop it. No topic is hidden because it belongs to the red side.
- **Explain, don't arm.** No ready-to-use exploits, no malware, no real targets. When
  something is left out, say so and why.
- **Teach both sides together.** A lesson about an attack also shows what blue can see.
- **Practice is safe.** Use your own machines or apps that are made for it, such as
  [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/).
- **Only invented data**, as everywhere in Niteni.
- **Simple English.** Short sentences, no jargon without an explanation.

## A lesson

```md
---
title: Networks and ports
status: draft
attack:
  - T1046
animation: tcp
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
- `attack` and `animation` may be left out.
- `attack` starts with the technique that the lesson is mostly about. Niteni suggests
  lessons for a missed test, and this order decides which one comes first.
- `status` is `planned`, `draft` or `ready`. A lesson is `ready` when a person has checked
  its facts against its sources, opened every link, tried its practice and watched its
  animation.

## An animation

```yaml
title: Guessing one password for many people
actors:
  - icon: skull
    name: Attacker
  - icon: server
    name: Sign-in page
steps:
  - from: 0
    to: 1
    side: red
    label: Try one password
    text: What happens in this step.
    evidence: What this step leaves behind.
```

Two to six actors, counted from 0. `side` is `red`, `blue` or `neutral`. The icons are
camera, car, chip, cloud, coin, database, document, factory, gear, key, laptop, mail,
phone, radio, robot, server, shield, skull and user.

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

This finds techniques, animations and lessons that don't exist, questions without exactly
one right answer, and sections that are missing.
