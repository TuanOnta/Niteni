---
title: Active Directory security
status: draft
attack:
  - T1558.003
  - T1484.001
  - T1003.006
  - T1482
animation: kerb
sources:
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "MITRE ATT&CK: Kerberoasting"
    url: https://attack.mitre.org/techniques/T1558/003/
  - name: "MITRE ATT&CK: Group Policy Modification"
    url: https://attack.mitre.org/techniques/T1484/001/
---

In most companies, one system decides who everybody is and what they may do. If it falls, everything falls with it, so attackers head there from the first hour.

## You will be able to

- Explain domains, groups and Kerberos tickets
- Name five weaknesses that exist in most directories
- Start cleaning up without breaking things

## What it is

**Active Directory** (AD) holds accounts, computers, groups and rules for a Windows network. **Domain controllers** keep the database and answer questions. Every account may read most of it. That isn't a mistake, it is how it was built. An attacker with one ordinary account can therefore draw a map of the whole company.

**Group Policy** sends settings to many computers at once. Whoever may change a policy can run something on all of them.

## Tickets instead of passwords

With **Kerberos** you prove yourself once and get a **ticket-granting ticket**. With it you ask for a ticket for each service. A part of that service ticket is locked with the password hash of the service account.

That has a consequence. Any user may ask for a ticket for any service, take it home, and guess the password behind it offline. If the service account has a password from 2014, the guess succeeds. This is called **Kerberoasting**. The defence is simple: long random passwords, best with *group managed service accounts*, which change by themselves.

## Five weaknesses almost everywhere

1. Service accounts with old passwords and too many rights
2. Members of powerful groups, hidden through groups in groups
3. Rights on objects: "may reset the password of", "may change the members of"
4. Computers and accounts that nobody has used for years
5. The same local administrator password on every computer

Attack paths are chains of such small things. Tools such as BloodHound draw them, for both sides. Run one before somebody else does.

## What red does

Reads, draws the map, and takes the shortest path: an old password here, a wrong right there, an administrator who signed in to the wrong machine. At the end stands the copy of the database with all hashes. One way is to pretend to be a domain controller and to ask for them. This is called DCSync.

## What blue sees

- one account that asks for tickets for very many services (event 4769)
- replication requests from something that isn't a domain controller (event 4662)
- changes to powerful groups and policies (4728, 4732, 5136)
- a sign-in to a **honey account** that nobody uses

## Where to begin

Domain controllers do nothing else. Powerful accounts sign in only there. Clean the old accounts. Then draw the map again every month and cut the shortest path.

## Practice

In a virtual lab, set up a small domain with one controller and one client. Create a group in a group in the administrators group, and list all members with `Get-ADGroupMember -Recursive`. How many steps away was your ordinary user from full control?

## Check yourself

**Why can any user try to guess the password of a service account?**

- [x] They may ask for a ticket that is partly locked with it
- [ ] Service passwords are public
- [ ] Service accounts have no password

The request is completely normal. Only the number of requests, and the strength of the password, make the difference.

**What is the best protection against Kerberoasting?**

- [ ] Block Kerberos
- [x] Long random passwords for service accounts, changed by the system
- [ ] Hide the names of the services

A guess against 120 random letters never ends. Hiding names doesn't help, because everyone may read the directory.

**A computer that isn't a domain controller asks for replication. How do you react?**

- [ ] Wait for more events
- [ ] It is normal on Mondays
- [x] Treat it as an attack on every password in the company

Only domain controllers replicate. Someone may be copying all hashes right now.
