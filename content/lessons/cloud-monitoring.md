---
title: Cloud monitoring
status: draft
attack:
  - T1685.002
  - T1580
  - T1538
animation: cloud
sources:
  - name: "MITRE ATT&CK: Disable or Modify Cloud Log"
    url: https://attack.mitre.org/techniques/T1685/002/
  - name: "OWASP: Logging cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Cloud Infrastructure Discovery"
    url: https://attack.mitre.org/techniques/T1580/
---

A cloud writes down everything that anyone changes, if you ask it to. That is better than any data centre ever had. The hard part is to know which ten lines matter.

## You will be able to

- Name the three kinds of cloud logs
- Choose alerts that are rare and serious
- Keep logs out of the reach of an attacker

## Three kinds of logs

| Log | Answers | On by default? |
| --- | --- | --- |
| Control plane (audit) | Who changed what? | Mostly |
| Data plane | Who read or wrote which data? | Mostly not |
| Network flows | Who talked to whom? | No |

The first is the most important. Every call to the API is there: who, when, from where, with which program, and whether it was allowed.

## Alerts worth waking up for

Start with a few that are rare and nearly always serious:

1. The root or owner account signs in
2. Logging is switched off or changed
3. A new key, user or trust for another account
4. Storage or a database becomes public
5. A second factor is removed
6. Something starts in a region you never use
7. A person uses the emergency account

Each needs a sentence that says what to do. An alert without one trains people to ignore alerts.

## Where the logs live

If the logs stand in the same account as the servers, whoever controls the account controls the logs. So send them to a **separate account** that only the security team can open, and forbid deleting for a time.

Do it for *all* accounts and *all* regions, including the ones you don't use. Attackers like the empty ones.

## Money is a signal too

Many incidents were noticed first on the bill. Someone who steals a key often starts large machines to make coins. An alert for unusual costs is quick to set up and catches what others miss.

## What red does

Asks first what is watched. Tries to switch off logs or to narrow them. Works from an address in the same cloud, because that looks normal. Uses many small calls instead of one large one.

## What blue sees

A burst of "access denied" is one of the best signs: programs know what they may do, thieves have to try. Compare each identity with its own past. A build service that suddenly lists users has a new master.

## Practice

In a cloud account of your own, find the audit log and look for your last ten actions. Which fields tell you who it was, from where, and with which program? Then create a user, and find that event as well.

## Check yourself

**Which log shows that someone read 10,000 files from storage?**

- [ ] The control plane log
- [x] The data plane log
- [ ] The bill

It is often switched off, because it is large. Turn it on for sensitive data before you need it.

**Why send logs to another account?**

- [x] Whoever takes over the first one can't delete them
- [ ] It is cheaper
- [ ] The first account has no space

Evidence has to survive the attacker. A copy in the same place doesn't.

**One identity gets 60 "access denied" within a minute. What is likely?**

- [ ] The cloud is broken
- [ ] A normal program at work
- [x] Someone tries out what a stolen key may do

Programs ask for what they need. Trying everything is what people do who don't know the place.
