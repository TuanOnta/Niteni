---
title: Threat-led scenarios
status: draft
animation: scenario
sources:
  - name: "ECB: TIBER-EU"
    url: https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html
  - name: "MITRE ATT&CK: groups"
    url: https://attack.mitre.org/groups/
  - name: "MITRE: adversary emulation library"
    url: https://github.com/center-for-threat-informed-defense/adversary_emulation_library
---

Some tests check a list of systems. A threat-led test plays a story: *this* opponent, with *these* habits, wants *this* from us. It costs more, and it shows how people, processes and technology work together.

## You will be able to

- Derive a scenario from real reports
- Give it aims, limits and a way to continue when it gets stuck
- Say when such a test is worth it, and when it isn't

## Three ingredients

1. **What is important?** The functions without which the company can't go on. The business names them, not the IT.
2. **Who is likely?** Two or three kinds of opponents, taken from reports about your branch. See the lesson on profiling.
3. **How do they work?** Their techniques, from the first mail to the damage.

Together they make a story with acts: *A criminal group buys access from a dealer, looks for the payment system, and wants to be able to change payments.*

## Aims without damage

For each act there is a **flag**: something that proves the step without doing harm. A file on the payment server that you may read. A test payment of one cent to an account of your own. "We could have" is proven, and nothing has happened.

## A small circle

Only a few people know about it: the ones who lead the test on the side of the company. They can stop it at any time, they decide in case of doubt, and they keep the secret. This group is often called the control team. Everybody else, also the security team, works as on any other day.

In Europe, banks know this as **TIBER-EU**. By now there is also a law which demands such tests from important financial companies. The frame is useful for others too: prepare, test, close, with a common talk at the end.

## Stuck? Open a door

A real opponent has a year. You have ten weeks. If an act doesn't work, that is a result, and you write it down. Then the small circle **gives a hand**: an account, a computer inside. Otherwise the money is spent, and nobody knows what would happen behind the first door. This help isn't cheating. It is only honest if it stands in the report.

## When is it worth it?

| Your state | Better |
| --- | --- |
| No second factor, old systems | Repair first, then a normal test |
| No one watches at night | Build detection, together with red |
| Basics are there, team is practised | **Now** such a scenario |

If you know that the door is open, you don't have to pay somebody to walk through it for ten weeks.

## What red does

Follows the habits of the opponent, also when there is an easier way. If the group never uses phones, red doesn't call. The aim is not "in at any price", but "would we see *these* ones?".

## What blue learns

The most valuable day is the last one. Both sides lay their logs side by side, hour by hour. For each step: could it have been seen, was it seen, and what happened then? That becomes the plan for the next year.

## Practice

Write a scenario for a bakery with three shops and a website: what is important, who is likely, three acts, and one flag for each. Then name the point where you would open a door if the test got stuck.

## Check yourself

**The test has been stuck for three weeks. What is right?**

- [ ] Give up, the company is secure
- [x] Write down the result, and let the small circle open the next door
- [ ] Use a way that the opponent would never take

The first act has answered its question. The others still need an answer, and time is limited.

**Who chooses the important functions?**

- [x] The people who run the business
- [ ] The red team
- [ ] The maker of the firewall

They know what the company can't live without. Technicians often choose what is technically exciting.

**A company has no second factor and nobody who watches. What do you advise?**

- [ ] A scenario over ten weeks
- [ ] A secret test at night
- [x] First close the known gaps, and build detection together

An expensive test would only confirm what everybody knows. Later, it will show something new.
