---
title: Third-party risk
status: draft
attack:
  - T1199
  - T1195.002
  - T1078
film: vendor
sources:
  - name: "NIST SP 800-161r1: Cybersecurity supply chain risk management for systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-161r1
  - name: "MITRE ATT&CK: Trusted Relationship"
    url: https://attack.mitre.org/techniques/T1199/
  - name: "CISA: software bill of materials"
    url: https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom
---

Your company is as open as the weakest company that has a key to it. You can hand over work. You can't hand over the responsibility.

## You will be able to

- Sort suppliers by what they could cause
- Ask questions that bring answers
- Limit what a supplier can reach

## Not all are equal

You may have 300 suppliers. Sort them with three questions:

1. Do they have **access** to our network or our accounts?
2. Do they have our **data**?
3. Do we **stand still** without them?

Three times "no", as for the flowers in the lobby: nothing to do. One "yes": look at it. Two or three: look closely, and again every year.

## Better questions

Long questionnaires bring long answers and little knowledge. Ask a few things that can be *shown*:

- When was your last test by outsiders, and what did you change because of it?
- How do your people sign in to us? With a second factor, and each with their own account?
- When did you last restore a backup?
- Who else gets our data from you?
- What was your last incident, and how did you tell your customers?

A company that says "we have never had one" either isn't looking, or isn't telling you.

## What belongs in the contract

- **Report** incidents within a fixed time, such as 24 hours.
- Which protection is the minimum.
- You may check, or see a report by somebody who did.
- Which other companies take part.
- **The end:** data back, data deleted, access closed. Negotiate this at the beginning. Later, nobody is interested.

## Trust less, and it hurts less

The contract helps after the damage. Technology helps before:

- Access **only for a job**, for a named person, with a second factor, and closed afterwards
- Only to the systems that they maintain
- Recorded, for sensitive things
- Software from suppliers with few rights, and with a list of its parts

## The chain goes on

Your supplier has suppliers too. Sometimes you find out that five of your "independent" services run in the same data centre. For each important function, ask what happens if this one place is gone for a week.

## What red does

Looks for the small company with many customers. One break-in there opens fifty doors. Or puts something into an update that everybody installs, because it comes from a trusted source.

## What blue sees

The account of the supplier at an unusual hour, from a new address, or on a system that isn't its job. For that, you must know which accounts belong to suppliers. Mark them. An alert "supplier signs in without a ticket" is simple, and very good.

## Practice

List ten companies or services that have access to your accounts or your data, private or at work. Ask the three questions for each. For the most important one, find out how you would end it, and what would happen with the data.

## Check yourself

**Which supplier needs the closest look?**

- [ ] The one with the highest bill
- [ ] The one that is farthest away
- [x] The one with permanent access to your network

The harm it could cause counts, and not its price. A small company for heating can be the most dangerous one.

**What protects you on the day the supplier is attacked?**

- [ ] The good contract
- [x] That its access is closed as long as there is no job
- [ ] That it is certified

The contract helps with the bill. A closed door helps in the night.

**A supplier says that it has never had an incident. What do you think?**

- [x] Perhaps it doesn't look, so I ask how it would notice one
- [ ] Perfect, the best choice
- [ ] It must be lying

Every company has incidents, mostly small ones. How openly someone talks about them says a lot.
