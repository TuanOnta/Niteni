---
title: Behaviour analytics
status: draft
attack:
  - T1078
  - T1213
  - T1087
animation: ueba
sources:
  - name: "MITRE ATT&CK: Valid Accounts"
    url: https://attack.mitre.org/techniques/T1078/
  - name: "Microsoft Entra: concept risky user report"
    url: https://learn.microsoft.com/en-us/entra/id-protection/concept-risky-user-report
  - name: NIST Cybersecurity Framework
    url: https://www.nist.gov/cyberframework
---

A stolen password looks like a real sign-in. No rule for bad things can see it. What gives the attacker away is that they behave unlike the person whose key they use.

## You will be able to

- Explain what a baseline is and how it is learned
- Say why most unusual things are harmless
- Use scores without giving up your own judgement

## Comparing with yesterday

The system learns for each account and each computer what is usual: hours, places, programs, amounts. This is the **baseline**. It then reports what doesn't fit. Often it also compares with **colleagues**. An accountant who opens payroll is normal, a gardener who does is not.

The usual name for this is UEBA, user and entity behaviour analytics.

## Good at, bad at

It can notice stolen accounts, people who collect data before they leave, and service accounts that suddenly behave like humans. It is bad at everything that was already strange when it began to learn. An attacker who was there first is part of "normal".

## The arithmetic of rare things

Take 10,000 accounts and a system that is wrong only once in a thousand account days. That sounds excellent. It means **ten false alarms every day**. If one account is really stolen each month, there are 300 false alarms for one true one.

This isn't a fault of the product. It is always so when you look for something rare. Three things help:

- **Combine signs.** A new country, a new device *and* a new rule in the mailbox.
- **Weigh by harm.** The same oddity counts more for an administrator.
- **Look at the order.** Strange sign-in, then strange download.

## A number isn't a reason

"Risk: 87" tells nobody what to do. Ask for the signs behind it. If a tool can't show them, you can't check it, and you can't explain it to the person concerned.

## People are watched here

These systems judge how people work. In many countries, the law and the works council have a say. Collect only what you need for security, say openly that you do it, and never use it to measure how hard somebody works. If people don't trust it, they will also stop reporting things.

## What red does

Signs in at normal hours, from a server in the right country, with the same kind of browser. Then goes slowly, so that each day looks a little like the one before.

## What blue sees

One sign disappears, others stay: files this person never opened, a list of all groups, a sign-in to a computer that isn't theirs. Limits that nobody can see, such as a planted account that nobody uses, catch the patient ones.

## Practice

Write down your own baseline: hours, places, devices, five programs, how much you download on a normal day. Then name two harmless events that would break it, and one sign that would make you suspicious.

## Check yourself

**A tool is wrong once in 1,000 account days, and you have 10,000 accounts. What do you expect?**

- [x] About ten false alarms each day
- [ ] About ten each year
- [ ] Almost none

10,000 divided by 1,000 is ten. Rare events need several signs together, or people drown in alarms.

**What is the weak point of a baseline?**

- [ ] It needs too much paper
- [x] What was already bad when it was learned counts as normal
- [ ] It works only for administrators

The system knows only "different from before". Check important accounts by hand when you begin.

**The tool reports "risk 92" and no reason. What do you do?**

- [ ] Lock the account
- [ ] Ignore it
- [x] Look up which signs led to it, before you judge

The score says where to look. The decision needs facts that you can name.
