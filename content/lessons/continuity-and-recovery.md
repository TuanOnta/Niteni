---
title: Continuity and recovery
status: draft
attack:
  - T1490
  - T1485
animation: restore
sources:
  - name: "NIST SP 800-34r1: Contingency planning guide for federal information systems"
    url: https://doi.org/10.6028/NIST.SP.800-34r1
  - name: "NIST SP 800-184: Guide for cybersecurity event recovery"
    url: https://doi.org/10.6028/NIST.SP.800-184
  - name: "MITRE ATT&CK: Inhibit System Recovery"
    url: https://attack.mitre.org/techniques/T1490/
---

Fire, water, extortion, a wrong click: the cause is different each time, the question is always the same. How do we go on working, and how do we get back?

## You will be able to

- Find out what has to run first
- Set two numbers that decide about cost and pain
- Practise the way back before you need it

## What hurts first?

Ask the departments, not the IT: "Your system is gone. What happens after one hour, one day, one week?" You will be surprised. The website can often wait three days, the label printer in the warehouse can't.

For each important activity, note what it needs: people, rooms, programs, data, suppliers. This is called a business impact analysis, and it is mostly listening.

## Two numbers

- **How long may it be gone?** (recovery time objective, RTO)
- **How much work may be lost?** (recovery point objective, RPO)

| Example | RTO | RPO | Needs |
| --- | --- | --- | --- |
| Orders | 4 hours | 15 minutes | A second system that runs along |
| Wages | 3 days | 1 day | A copy every night |
| Old projects | 2 weeks | 1 week | A cheap archive |

Small numbers cost much. That's why the department decides together with those who pay, and not the IT alone.

## Copies that survive

Three copies, on two kinds of storage, one of them somewhere else. Today, add: **one that nobody can change**, not even an administrator. Attackers look for backups first.

A mirror isn't a backup. If you delete a file, the mirror deletes it too, at once and very reliably.

## The order of return

Systems depend on each other. Nobody can sign in if the sign-in service is missing, and nobody finds it without names. So the plan begins on the ground floor: network, names, identity. Then data, then programs. Draw it once. You will find circles, such as the plan for the restart that lies on the server that is gone. **Print it.**

## Until then: by hand

For the first days, people need paper, phone lists and a decision about who may decide. Forms in a drawer sound silly, until they are the only thing that works.

## Practise

1. **At the table:** two hours, one story, everyone says what they would do.
2. **One file:** every month, restored by chance.
3. **One system:** once a year, completely, with a clock.

Measure how long it really takes. The first time, it is usually three times as long as in the plan. That isn't a failure. It is the reason why you practise.

## What red does

Deletes copies and old versions, and turns off the service that makes backups, days before the real blow.

## What blue sees

A backup that has failed for three nights. An administrator who deletes old versions. A backup server that suddenly accepts sign-ins from an office computer. Treat a failed backup like an alert.

## Practice

Choose the system that you would miss the most. Estimate how long it may be gone, and how much work you may lose. Then restore something from its backup with a clock in your hand, and compare.

## Check yourself

**Backups are made every night. How much work can be lost?**

- [ ] None
- [x] Up to one day
- [ ] Up to one hour

Everything since the last copy is gone. If that is too much, the copies have to come more often.

**Why isn't a mirrored disk a backup?**

- [x] It copies mistakes and encryption at once
- [ ] It is too expensive
- [ ] It works only at night

It protects against a broken disk. Against deleting and extortion you need an older state that nobody can change.

**Where does the plan for the restart belong?**

- [ ] On the main server
- [ ] Only in the head of the administrator
- [x] On paper too, and with more than one person

On the day you need it, the server is gone, and the administrator is perhaps on holiday.
