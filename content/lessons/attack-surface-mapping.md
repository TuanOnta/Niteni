---
title: Attack surface mapping
status: draft
attack:
  - T1595
  - T1594
  - T1190
animation: surface
sources:
  - name: "OWASP: Attack Surface Analysis cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Attack_Surface_Analysis_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Search Victim-Owned Websites"
    url: https://attack.mitre.org/techniques/T1594/
  - name: "MITRE ATT&CK: Active Scanning"
    url: https://attack.mitre.org/techniques/T1595/
---

The list of servers says where the houses are. Now it is about doors and windows: every place where something from outside gets in. The fewer there are, the less you have to watch.

## You will be able to

- List the entries of an application
- Put them in an order by value and effort
- Make the surface smaller instead of guarding it better

## What is an entry?

Everything at which a stranger can have an effect:

- Pages and forms, also the ones for a forgotten password
- Interfaces (APIs), also **old versions** that an app from 2019 still uses
- Uploads, imports, links with parameters
- Sign-in pages for administrators
- Messages from other systems: mail, payments, webhooks
- Things that run on the side: a monitoring page, a database with a web interface

People remember the first line. Attackers like the last three.

## Four questions for each

1. **Who can reach it?** Everyone, customers, employees?
2. **What does it accept?** A number, a text, a file?
3. **What does it reach?** Only a list, or the database with all customers?
4. **Who needs it?** With a name.

If the fourth has no answer, you have already found your first measure.

## Which one first?

| | Easy to reach | Hard to reach |
| --- | --- | --- |
| **Much behind it** | Look at it today | Next |
| **Little behind it** | Next | Later |

"Easy" means: without an account, from the internet, with free input. "Much" means: customer data, money, rights. An upload without a sign-in that writes to the main server stands at the top left.

## Smaller is better than safer

Every entry that you remove needs no updates, no tests and no alerts. So ask in this order:

1. Can it go?
2. Can it move inside, behind the sign-in or the VPN?
3. Can it take less: only numbers, only small pictures?
4. Only then: how do we protect it?

Old interfaces are the classic. The new version checks every right, the old one still runs next to it, "for a while". Give each a date on which it ends.

## It changes every week

A drawing from January is history in March. Best is a list that comes from the program itself: the definition of the interface, the list of its routes. Compare it with each new version. **A new entry should be noticed before the internet notices it.**

## What red does

Reads the program for the browser, because it contains the addresses of all interfaces. Tries older versions, by turning `v3` into `v1`. Looks at pages that no menu shows. Compares with the last test.

## What blue sees

Many requests for addresses that don't exist, in alphabetical order. Then few, very precise ones. A call to an interface that nobody has used for months is worth an alert.

## Practice

Choose a website that belongs to you, or an app that you know well. List ten entries with the four questions. Which one would you remove first, and who would notice?

## Check yourself

**What is the best measure for an old interface without users?**

- [ ] A stronger password
- [ ] An additional alert
- [x] Turn it off

What doesn't exist needs no protection. Everything else costs time each month.

**Which entry do you look at first?**

- [ ] A page with opening hours
- [x] An upload without a sign-in that writes to the main server
- [ ] The area for administrators in the internal network

Easy to reach, free input, and much behind it. These three together decide.

**Why does the list have to come from the program itself?**

- [x] Because new entries appear with every version, and nobody remembers to write them down
- [ ] Because it is prettier
- [ ] Because the law demands it

A list by hand is old after a few weeks. The gap between it and reality is where the forgotten doors are.
