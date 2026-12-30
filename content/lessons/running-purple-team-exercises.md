---
title: Running purple team exercises
status: draft
animation: purpleday
sources:
  - name: "MITRE ATT&CK"
    url: https://attack.mitre.org/
  - name: Atomic Red Team
    url: https://github.com/redcanaryco/atomic-red-team
  - name: "Sigma: rules for log events"
    url: https://sigmahq.io/docs/
---

In many companies, red writes a report and blue gets it weeks later. In a purple team exercise, both sit at one table. A gap is found at ten, closed at eleven, and tested again before lunch.

## You will be able to

- Prepare a day that fits both sides
- Lead a round from step to alert
- Keep the results after the day

## Why together?

Red knows what is typical for a technique. Blue knows what is normal here. A good detection needs both, and nobody has both alone. "Purple" isn't a third team. It is the way in which the two work for a day.

## Preparing

1. **A theme:** one story with five to eight techniques. Not more.
2. **An environment** that is like the real one, with the same logs. An exercise in a system without logs teaches nothing.
3. **Harmless steps**, tried out by red before. Nobody wants to watch an installation for an hour.
4. **The right people:** those who look at alerts every day, and somebody who may change rules.
5. **One person who leads** and watches the time. They belong to neither side.

## One round

| Minute | What |
| --- | --- |
| 0 | Red explains the step: what, and why an attacker does it |
| 5 | Red does it, and says the time |
| 6 | Blue looks: prevented, detected, logged only, or missed? |
| 15 | Together: what would have shown it? |
| 25 | Blue builds or changes a rule |
| 40 | Red repeats the step |
| 45 | Write down the result, next round |

If the repair takes longer, note it and go on. Six rounds with four repairs are a very good day.

## The most valuable question

When something isn't seen, don't ask "why did you miss it?", but "**where did the trace end?**" Was nothing written? Was it written, but not collected? Collected, but nobody searched for it? Did an alert come, and nobody understood it? Each answer leads to another repair, and to another person.

## After the day

The results fade within a week if they stay on a whiteboard. So on the same evening:

- Every step goes into the test log, also the ones that were missed at first
- Every open gap becomes a task with a name and a date
- New rules get an owner and an explanation
- In three months, the same steps are repeated. Updates break rules more often than you think

In Niteni, you log both results. The matrix shows the newer one, and the missed test stays in the history, with its lessons.

## Mood

It goes wrong as soon as one side wants to win. Red shows how it works and doesn't show off. Blue says "we don't see that" without being ashamed. The leader says at the beginning: *Every gap that we find today is a success.*

## Practice

Plan a round for one technique that was missed in a test. Write the seven lines of the table with real names. What do you have to prepare so that minute 5 really takes only one minute?

## Check yourself

**A step isn't seen. What do you ask first?**

- [ ] Who was on duty?
- [x] Where did the trace end?
- [ ] Which product should we buy?

Between event and human lie four places where it can get lost. You repair the one where it happened.

**How many techniques fit into a day?**

- [ ] As many as possible
- [ ] One
- [x] Five to eight, so that there is time to repair and repeat

The repetition is the best part. A list of 40 missed steps is only a second report.

**The gap was closed on the same day. What goes into the log?**

- [x] Both results: missed first, detected afterwards
- [ ] Only the good one
- [ ] Nothing, it is repaired

The first result shows what was learned, and the second that it works. Together they tell the story.
