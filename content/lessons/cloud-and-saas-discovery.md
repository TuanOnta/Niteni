---
title: Cloud and SaaS discovery
status: draft
attack:
  - T1526
  - T1580
  - T1619
  - T1538
  - T1087.004
animation: clouddisc
sources:
  - name: "MITRE ATT&CK: Cloud Service Discovery"
    url: https://attack.mitre.org/techniques/T1526/
  - name: "MITRE ATT&CK: Cloud Infrastructure Discovery"
    url: https://attack.mitre.org/techniques/T1580/
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
---

In a building you see the doors. In the cloud, half of the company consists of services that somebody ordered with a credit card. Finding them is the first task for both sides.

## You will be able to

- Find cloud services from outside and from inside
- Recognise the traces of somebody who is looking around
- Bring unknown services back into the light

## From outside

Even without an account, a lot can be seen: DNS shows which services confirm a domain. Sign-in pages often have the name of the company in their address. Storage has public names that can be tried. And for some platforms, everyone can ask whether a domain is known there.

This tells an attacker *which* sign-in page to copy, and where a stolen password might work.

## From inside

Someone with even a small key goes further. The order is nearly always the same:

1. **Who am I?**
2. **What may I do?** By trying, or by reading the own policy.
3. **What is there?** Machines, storage, databases, functions, users, roles.
4. **What of it is worth something?**

A test does the same, with a **read-only role** made for it. Agree on the accounts before, and stay in them. In the cloud, the next account may belong to another company.

## Services that nobody told you about

People solve problems. They take a tool for surveys, one for translations, one for pictures. This is called shadow IT, and it isn't malice. You find it

- in invoices and expense reports,
- in the list of apps that use the company's sign-in,
- in DNS and at the proxy,
- by **asking kindly**. This one is the best, if honest answers have no bad consequences.

Then sort: keep it and do it properly, replace it, or end it. If you only forbid, it moves to private phones.

## Apps with permission

Look at the list of apps that were allowed by users to read mail or files. Each of them is a small supplier with a key. An app that nobody has used for a year should lose its permission.

## What red does

Asks for everything at once, because it is quick. Careful ones ask slowly, use the same program as the administrators, and begin with what the stolen key usually does.

## What blue sees

Programs are creatures of habit. A key for backups lists storage, every night, always the same. If it suddenly **lists users and roles**, it is in other hands. Good alerts are:

- one identity calls many different "list" functions within minutes
- many refused calls in a row
- the first call of a key from a new country
- calls in regions without machines

For most clouds, these calls are in the audit log. Check whether that is true for reading as well, because it is sometimes left out.

## Practice

Open the security settings of your most important account, private or at work, and look at the list of connected apps. For each one: do you know it, when did you last use it, what may it read? Remove at least one.

## Check yourself

**A key for backups suddenly lists users and roles. What do you think?**

- [ ] An update of the backup program
- [x] Someone else is probably using it, so look at once
- [ ] Nothing, reading isn't dangerous

Programs do the same every day. A new interest is one of the clearest signs in the cloud.

**How do you find unknown cloud services best?**

- [ ] By forbidding everything
- [ ] By searching desks
- [x] By looking at invoices, sign-ins and DNS, and by asking kindly

Each source shows another part. Whoever has to fear trouble will say nothing.

**What do many refused calls from one identity mean?**

- [x] Someone is trying out what they may do
- [ ] The cloud is broken
- [ ] The password is too short

A program knows its rights. Only somebody who doesn't know them has to try.
