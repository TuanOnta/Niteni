---
title: "Red: working with blue"
order: 22
side: both
about: Turning a test into something that gets better.
lessons:
  - adversary-emulation
  - running-purple-team-exercises
  - attack-path-story
  - executive-debrief
  - fix-workshop-and-retest
sources:
  - name: "CISA: what a red team assessment showed"
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-059a
  - name: "MITRE ATT&CK"
    url: https://attack.mitre.org/
  - name: "MITRE: adversary emulation library"
    url: https://github.com/center-for-threat-informed-defense/adversary_emulation_library
---

## Cheat sheet

| Result | Means | Next |
| --- | --- | --- |
| Prevented | It was stopped | Write down by what |
| Detected | Someone was alerted | Did they know what to do? |
| Logged only | It can be found, and nobody was alerted | Build a rule |
| Missed | Nothing shows it | Find out where the trace ended |
| Not checked | Nobody has looked | **Never read this as safe** |

**Where did the trace end?** It wasn't written. It was written, but not collected. It was collected, but nobody looked for it. An alert came, and nobody understood it.

**One round takes 45 minutes:** explain, do, look, talk, build, repeat, write down.

**A step in a story:** *with* what we had, *we did* something, *and then had* something new.

**Twenty minutes with the management:** what could have happened, how, what worked, three choices with a price, then their questions.

**A retest uses** the same steps, two or three variations, a look at normal use, and the question whether blue would notice it now.

## Words

- **Purple team:** red and blue at one table
- **Emulation:** acting like a certain opponent
- **Technique:** how something is done, with a number in ATT&CK
- **Tactic:** what it is done for
- **Coverage:** which techniques were tested, and how it went
- **Expectation:** what blue should see, written before the test
- **Attack path:** several small things that lead to a large one
- **Root cause:** why it could happen, and not only where
- **Debrief:** the talk in which people learn and decide
- **Virtual patch:** a protection in front, until the repair is there

## What really happened

In 2022, a large American organisation with important infrastructure asked the authority CISA to attack it for three months. It was well prepared. Two of seven people answered a prepared mail, and that was enough. Step by step, the testers reached the centre of the network.

**During the whole time, nobody noticed them.** Even when they were loud on purpose, most of it stayed without an answer. But something held as well: one of the most sensitive systems asked for a second factor, and there it ended.

CISA published the report, so that others can learn from it. Its first advice: know what is normal in your network, or you won't recognise what isn't.

**What stays:** a good team without practice doesn't know what it can't see. That is no shame. It is the reason for practising together.
