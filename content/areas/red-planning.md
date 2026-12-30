---
title: "Red: rules and planning"
order: 13
side: red
about: "Permission, limits and plans, before anything is touched."
lessons:
  - planning-an-assessment
  - rules-of-engagement
  - threat-led-scenarios
  - safe-red-team-operations
  - deconfliction-and-emergency-stop
  - handling-evidence
  - responsible-disclosure
sources:
  - name: "Iowa Judicial Branch: report about the courthouse test"
    url: https://www.iowacourts.gov/collections/445/files/919/embedDocument
  - name: "Infosecurity Magazine: the charges are dropped"
    url: https://www.infosecurity-magazine.com/news/coalfire-pen-testers-not-burglars/
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
---

## Cheat sheet

**Before the first step**

- A question that a test can answer
- A signature from the person who may really give it
- Everyone else who has a say: provider, landlord, supplier, works council
- What is allowed, one by one, and what is forbidden
- Times, with their time zone
- Two contacts on each side, **and each number was called once**
- A stop word, and a stop that was tried
- Test accounts and planted data
- A cleaning list

| To prove | Enough is |
| --- | --- |
| Access to data | The number of rows, one covered example |
| A found password | Where it lies, and what it opens |
| Administrator rights | The answer to "who am I?" |
| Access to a building | A photo without people |

**Stop at once if** something breaks, someone is in danger, a real attacker was here, or it isn't on the list.

**When you find a weakness elsewhere:** look for `security.txt`, write what, where and how, give the maker time, and never ask for money as a condition.

## Words

- **Scope:** what may be tested
- **Rules of engagement:** how it may be tested
- **Authorisation letter:** the paper you carry with you
- **Control team:** the few on the owner's side who know about it
- **Deconfliction:** telling a test from a real attack
- **Flag:** a harmless aim that proves a step
- **Leg-up:** help when a test gets stuck, written down
- **Planted data:** invented, so that nobody is harmed
- **Coordinated disclosure:** maker and finder publish together
- **Retest:** the same way again, after the repair

## What really happened

In the night of 11 September 2019, two testers stood in a courthouse in the American state of Iowa. The administration of the courts had hired their company. The police arrested them for burglary all the same. The building belonged to the county, and the county knew nothing about it.

An investigation found several causes. One paper allowed tests only between six and six, another one "during the day and evening". In the office, two people had seen the problem and hadn't mentioned it. One of the contacts couldn't be reached that night, because his number on the letter was wrong. Months later, the charges were dropped.

**What stays:** ask who *owns* the door. Read the papers aloud together. And call every number before you begin.
