---
title: Adversary emulation
status: draft
animation: emulate
sources:
  - name: "MITRE: adversary emulation library"
    url: https://github.com/center-for-threat-informed-defense/adversary_emulation_library
  - name: "MITRE ATT&CK: groups"
    url: https://attack.mitre.org/groups/
  - name: Atomic Red Team
    url: https://github.com/redcanaryco/atomic-red-team
---

Any test can ask "can somebody get in?". Emulation asks something more useful: "would we notice *this* opponent, who works in *this* way?". Red then plays a role, with a script that comes from real reports.

## You will be able to

- Tell emulation from a normal penetration test
- Turn a report into a plan with expectations
- Say honestly what the result shows, and what it doesn't

## A role, not a race

| Penetration test | Emulation |
| --- | --- |
| Finds as many weaknesses as possible | Follows the habits of one opponent |
| Any way is right | Only ways that this group uses |
| Result: list of weaknesses | Result: which steps were noticed? |

Both are useful. Emulation makes sense when the basics are in place and somebody watches. Otherwise, everything will be missed, and you knew that before.

## From a report to a plan

1. **Choose the opponent** that fits to you. See the lesson on profiling.
2. **Take the steps** from two or three reports, and give them their ATT&CK numbers. Leave out what is only guessed.
3. **Find a harmless form** for each step. A planted file instead of real data, a test account instead of a real one. If there is no harmless form, talk about it at the table instead.
4. **Write down the expectation** before the test: which log, which alert, who reacts?
5. **Agree on limits**, as in every test.

MITRE publishes complete plans for some groups. They save a lot of work. Read them critically all the same: they describe the past, and your environment is different.

## Doing it

Red writes down the time of each step. Blue works as on any other day, or sits at the same table, depending on what was agreed. After each step, there is one of five results: **prevented, detected, logged only, missed, not checked**.

"Not checked" isn't a success. It means that somebody still has to look.

## What the result says

It says how your defence did against *these* steps, on *this* day. It doesn't say that the group couldn't get in. Real opponents change, have more time, and don't stop at your limits.

So don't write "we are protected against group X". Write "of nine steps this group is known for, we noticed six. The three missing ones are these, and this is what we do about them."

## Typical mistakes

- Choosing the most famous group and not the most likely one.
- Leaving the role, because another way would be easier.
- Many steps, and no time to talk about them. Five steps with a good conversation are worth more than thirty.
- Doing it once. The second round, after the repair, shows whether it was worth it.

## Practice

Choose a group from the ATT&CK website that fits to a company you know. Pick three of its techniques. For each, write a harmless form, and one sentence about what blue should see.

## Check yourself

**Red finds an easier way that the group never uses. What do they do?**

- [ ] Take it, winning counts
- [x] Write it down, and stay in the role
- [ ] Stop the test

The question is whether you would notice this opponent. The other way is a good finding for the report.

**Six of nine steps were noticed. What do you write?**

- [ ] We are protected against this group
- [ ] The test has failed
- [x] We noticed six of nine known steps, and these three are missing

It is exact and leads to work. "Protected" promises more than anyone can know.

**A step has no harmless form. What now?**

- [x] Talk it through at the table, and look for the logs that would show it
- [ ] Do it anyway, but quickly
- [ ] Leave it out silently

A test may never do the damage it wants to prevent. A conversation often finds the gap too.
