---
title: Deception
status: draft
attack:
  - T1083
  - T1135
  - T1087
  - T1552.001
animation: canary
sources:
  - name: MITRE D3FEND
    url: https://d3fend.mitre.org/
  - name: "MITRE ATT&CK: File and Directory Discovery"
    url: https://attack.mitre.org/techniques/T1083/
  - name: "MITRE ATT&CK: Account Discovery"
    url: https://attack.mitre.org/techniques/T1087/
---

An attacker has to look around in a house they don't know. Put a few things there that nobody else would ever touch. When one of them moves, you know that you have a visitor.

## You will be able to

- Explain why decoys give almost no false alarms
- Choose decoys for the places where attackers look
- Set them up without creating a new weakness

## The advantage of the owner

Normal detections search for a bad thing among millions of good ones. A decoy turns this around. **Nobody has a reason to touch it**, so every touch matters. One alert in a year, and it is real.

It also changes the feeling of the game. Usually the defender must do everything right and the attacker needs one hole. In a house with decoys, the attacker must not make a single wrong step.

## What you can plant

| Decoy | Catches |
| --- | --- |
| A file with an attractive name | Someone who reads through shares |
| A user name and password in that file | Someone who uses what they find |
| An account with a tempting name that nobody uses | Someone who lists or attacks accounts |
| A cloud key without rights | Someone who searches code and laptops |
| A small fake server | Someone who scans the network |
| A row in a database with an invented customer | Data that was stolen and turns up elsewhere |

Files, accounts and keys that exist only to raise an alarm are often called **canaries** or honeytokens. A fake server is a **honeypot**.

## Make it believable

It should look boring and a little forgotten. `passwords.txt` on the desktop smells like a trap. `vpn-access-2024.txt` in an old project folder doesn't. The name follows your own habits, and the dates fit.

## Keep it harmless

- The password in the file must not open anything. The account exists, has no rights, and may sign in nowhere.
- A fake server stands alone, so that nobody can use it as a stepping stone.
- Never collect real data in it.
- Don't strike back. Attacking the visitor's computer is a crime in most countries, and it often belongs to another victim.

## Who should know?

Few people, but not nobody. Backup and search programs read every file, so leave them out of the alert. The person on duty must know what the alert means: *this is not a test, someone is inside*.

## What red does

Careful attackers expect traps. They look at when an account last signed in, and avoid things that seem too good. That costs them time, and it stops them from trying everything. Both help you.

## What blue sees

The first touch usually comes early, while the attacker still looks around. That is hours or days before the damage. Read the source of the alert first. The computer that touched the decoy is the one to isolate.

## Practice

Plan three decoys for a small company: one file, one account, one key. For each, write its name, its place, who might touch it by accident, and what the person on duty should do first.

## Check yourself

**Why does a decoy give so few false alarms?**

- [ ] It is checked by hand
- [x] No honest work ever needs it
- [ ] It is turned off at night

Other rules have to separate good from bad. Here, every use is wrong by definition.

**Which password belongs into a planted file?**

- [ ] An old one that still works in one place
- [ ] The one of the administrator
- [x] One of an account that exists and may do nothing

The try has to be visible and useless. A working password would turn the trap into a door.

**The decoy account was used at 03:00. What do you look at first?**

- [x] The computer from which it was used
- [ ] The length of its password
- [ ] The other decoys

The attacker is there now, or came through there. Isolate it and follow its connections back.
