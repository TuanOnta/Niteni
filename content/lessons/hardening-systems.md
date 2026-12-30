---
title: Hardening systems
status: draft
attack:
  - T1068
  - T1078.001
  - T1190
animation: harden
sources:
  - name: CIS Benchmarks
    url: https://www.cisecurity.org/cis-benchmarks
  - name: "NIST SP 800-123: Guide to general server security"
    url: https://doi.org/10.6028/NIST.SP.800-123
  - name: "MITRE ATT&CK: Default Accounts"
    url: https://attack.mitre.org/techniques/T1078/001/
---

Systems are delivered to work everywhere, not to be safe in your place. Hardening removes what you don't need, so that nobody else can use it.

## You will be able to

- Work through a benchmark without breaking a system
- Name the changes that help the most
- Keep a system the way you left it

## Less is safer

Every service, account and program is something to patch, watch and misuse. So the first step is always the same: **take away**. A web server needs no printer service, no games and no compiler.

Then change what comes by default: passwords, sample pages, open shares, old protocols that are on "for compatibility".

## Benchmarks

You don't have to invent the list. The **CIS Benchmarks** describe hundreds of settings for each common system, with the reason and the way to check. Two levels help to choose: level 1 is reasonable for nearly everyone, level 2 may break things and is for sensitive systems.

Don't apply all of it at once. Take a test system, change a group of settings, try the application, go on.

## The ten that matter most

1. Install security updates automatically, or within days
2. Remove software and services that nobody uses
3. No default accounts, and no shared ones
4. A second factor for every administrator
5. People work without administrator rights
6. The host's own firewall is on, and denies by default
7. Encrypt disks
8. Allow only known programs on servers
9. Send logs to another place
10. Set the clock correctly, or no log makes sense

## Keeping it that way

Systems drift. Someone opens a port "for a moment", an update turns a setting back on. So write the wanted state down as code or as a template, build new machines from it, and compare all others with it every week. The difference is your work list.

## What red does

Looks for what everybody forgets: the default password on the backup server, the test page of the web server, the program that runs as administrator from a folder where users may write.

## What blue sees

On a hardened system, normal is small. Then strange things stand out: a new service, a new listening port, a program from the temp folder. Hardening doesn't only stop attacks. It makes the rest visible.

## Practice

Choose one device of your own and download the matching CIS Benchmark. Check ten settings of level 1. Write down which three you would change, and what might stop working.

## Check yourself

**What is the best first step of hardening?**

- [ ] Install an extra security program
- [x] Remove what nobody needs
- [ ] Change the name of the server

What isn't there can't be attacked and needs no patch. Every added program does the opposite.

**A benchmark setting breaks the application. What now?**

- [ ] Give up on hardening
- [ ] Leave it broken
- [x] Turn that setting off, write down why, and protect it in another way

An exception with a reason and an owner is part of good hardening. A silent one is a hole.

**Why compare systems with the wanted state again and again?**

- [x] Settings change over time, by people and by updates
- [ ] Benchmarks change every hour
- [ ] It makes the systems faster

Drift is normal. The comparison finds it before an attacker does.
