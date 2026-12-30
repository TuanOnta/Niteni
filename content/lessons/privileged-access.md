---
title: Privileged access
status: draft
attack:
  - T1078.002
  - T1003
  - T1098.007
animation: jit
sources:
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "NIST SP 800-53r5: Security and privacy controls for information systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-53r5
  - name: "MITRE ATT&CK: Domain Accounts"
    url: https://attack.mitre.org/techniques/T1078/002/
---

Some accounts can change everything. Protect those few very well, and most attacks end as small incidents.

## You will be able to

- Divide systems into tiers and explain why
- Describe just-in-time access
- Name three habits that give administrators away

## Why few accounts decide everything

After the first computer, attackers look for one thing: an account with more power. On Windows, the passwords and tickets of people who signed in can stay in memory. If a domain administrator once repaired a laptop, whoever controls that laptop later may become a domain administrator.

So the rule isn't only "strong passwords". It is: **powerful accounts never touch weak machines.**

## Tiers

| Tier | Holds | Its administrators sign in to |
| --- | --- | --- |
| 0 | Identity: domain controllers, identity provider, PKI, backups | Only tier 0 |
| 1 | Servers and applications | Only tier 1 |
| 2 | Laptops and people | Only tier 2 |

An account of a higher tier never signs in below. The other way around is no problem.

## Four habits

**Two accounts.** One for mail and web, another for administration.

**A clean machine.** Administration from a special workstation without mail and without browsing.

**Just in time.** Nobody holds the powerful role all day. You ask, give a reason, and get it for an hour. A stolen account is then usually an ordinary one.

**Passwords nobody knows.** A vault holds them, hands them out for one session, and changes them afterwards. The local administrator password should be different on every computer. Windows LAPS does this for free.

## What red does

Asks the directory which groups are powerful, and who is in them. Looks where these people sign in. Waits there. Groups inside groups hide members that nobody remembers.

## What blue sees

- a powerful account on an ordinary laptop
- a new member in an administrator group
- the powerful role used without a request
- a program that reads the memory where Windows keeps passwords (LSASS)

Each of these is rare enough to look at every single one.

## Practice

List the accounts in your home or lab that can change everything: router, computers, mail, cloud, password manager. For each one: who has it, from where is it used, and is there a second factor? The mail account that can reset all others belongs to tier 0.

## Check yourself

**A domain administrator signs in to a laptop to fix a printer. What is the danger?**

- [x] Their credentials can stay there, and whoever controls the laptop can take them
- [ ] The printer gets too many rights
- [ ] None, if the password is long

The length of the password doesn't matter when it is taken from memory. The sign-in itself was the mistake.

**What does just-in-time access change?**

- [ ] Administrators work faster
- [x] A stolen account is ordinary most of the time
- [ ] Nobody needs a password

Power that exists for one hour can only be stolen in that hour. The request also leaves a trace.

**Which system belongs to tier 0?**

- [ ] A file server for marketing
- [ ] A meeting room computer
- [x] The server that backs up the domain controllers

Whoever controls the backup of a domain controller has every password hash. Tier 0 is everything that can take over identity.
