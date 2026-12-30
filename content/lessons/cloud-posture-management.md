---
title: Cloud posture management
status: draft
attack:
  - T1580
  - T1526
  - T1578.005
animation: posture
sources:
  - name: CIS Benchmarks
    url: https://www.cisecurity.org/cis-benchmarks
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Cloud Infrastructure Discovery"
    url: https://attack.mitre.org/techniques/T1580/
---

Most cloud incidents don't start with a clever attack. They start with a setting. Posture management asks all accounts, all the time: is everything still the way it should be?

## You will be able to

- Explain what a posture tool does and what it misses
- Turn thousands of findings into ten tasks
- Prevent a finding from coming back

## The question that never ends

A cloud has thousands of settings, and people change them every day. A **posture management** tool (CSPM) reads them through the API and compares them with rules, for example the CIS Benchmarks: storage isn't public, logs are on, keys aren't older than 90 days, disks are encrypted.

On the first day it shows thousands of findings. That is normal. It is also the moment when many projects fail, because a list of 4,000 items helps nobody.

## From 4,000 to ten

**Look for combinations.** A server with a known weakness is a task. A server with a known weakness, *reachable from the internet*, *with a role that may read all storage*, is an emergency. Better tools draw this as a path.

**Group by cause.** 600 findings "storage without encryption" are one missing default setting.

**Begin with the crown jewels.** Which accounts hold customers, money or identity?

**Write down exceptions**, with a reason, an owner and an end date. Otherwise the same discussion comes back every month.

## Repair at the source

If someone repairs a setting by hand, the next release brings the mistake back. The change belongs into the template. And after the second time, the setting should become **impossible**: a policy for all accounts that simply refuses it.

The best measure isn't "how many findings are open?" but "how many *new* ones appear each week?".

## What it doesn't see

A posture tool sees settings, not behaviour. It doesn't notice a stolen key that is used correctly, or a mistake in your application. It also only sees the accounts you told it about. The forgotten one from three years ago, paid with somebody's credit card, is missing. Ask the finance department. They know every bill.

## What red does

The same as the tool, with the same open source programs. The only question is who reads the list first.

## Practice

Use an open source tool such as Prowler or ScoutSuite with a read-only role in an account of your own. Choose the three findings that you would repair today, and explain to someone why these and not the first three on the list.

## Check yourself

**A tool shows 4,000 findings. What do you do first?**

- [ ] Repair them from top to bottom
- [ ] Turn off the tool
- [x] Look for combinations and causes

A few combinations are dangerous now, and a few causes explain most of the list.

**A finding was repaired by hand and is back after a week. Why?**

- [x] The template still contains the mistake
- [ ] The tool is broken
- [ ] Someone attacked the account

The next release built it again as described. Repair the description.

**What can't a posture tool see?**

- [ ] Public storage
- [x] A stolen key that is used within its rights
- [ ] Old keys

The settings are fine in this case. You need the audit log and an eye for unusual behaviour.
