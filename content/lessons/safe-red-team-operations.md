---
title: Safe red team operations
status: draft
animation: saferun
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: Atomic Red Team
    url: https://github.com/redcanaryco/atomic-red-team
  - name: "MITRE ATT&CK: Ingress Tool Transfer"
    url: https://attack.mitre.org/techniques/T1105/
---

The best red team is remarkable for something that nobody sees: nothing breaks, nothing stays behind, and for every minute they can say what they did. This is craft, and you can learn it.

## You will be able to

- Keep a diary that answers every question
- Choose the smallest step that proves something
- Clean up so that somebody else can check it

## The diary

Before each step, one line: time in UTC, from where, to where, what, why. **Before**, because afterwards you are busy with what happened. Most tools can write their own log. Turn that on, and still write by hand *why*.

It has three readers: blue, who compare it with their logs. The owner, who wants to know at 15:40 whether that was you. And you, in three weeks, when you write the report.

## The smallest step

Ask before each action: *what do I want to prove, and what is the most harmless way?*

| Instead of | Better |
| --- | --- |
| Copying the database | Count the rows and note the number |
| Real malware | A harmless program that only writes a file |
| Changing a payment | Show that the button is there |
| Trying on 5,000 computers | On two that were agreed on |

Use clear names: `red-team-test-0417`, not `svchost2`. If blue finds it, they should know after one phone call that it is yours. An exception is a test in which exactly this is to be hidden. Then the small circle knows.

## Your own house

Your computers now contain the weaknesses of the customer. That makes **you** a target.

- Encrypt disks, and keep separate machines for separate customers.
- Protect your servers on the internet: only your addresses may reach them, and they need a password.
- Know your tools. A program from the internet that you run at a customer is a program from a stranger. Read it, build it yourself, test it in a lab.
- Never let anything run that you can't stop.

## When something goes wrong

A server is slow, a user can't sign in. It may be you, or not. **Stop and call**, at once. Then look into the diary. Nobody minds a wrong alarm. An hour of silence costs trust for years.

For risky steps, two people look: one does it, one reads along. And don't do them on a Friday afternoon.

## Clean up

Write down every file, account, key, rule and task **when you create it**, not at the end. Then remove them one by one, and let somebody else check. What can't be removed goes into the report, with its exact place. Passwords that you saw are changed by the owner.

A forgotten test account with a simple password is a gift for the next visitor. This has really led to break-ins.

## Practice

Plan a harmless test on your own computer, for example creating a task that writes the time into a file. Write the diary before each step, and the cleaning list. Then clean up, and let someone else check with the list.

## Check yourself

**When do you write into the diary?**

- [x] Before each step
- [ ] At the end of the day
- [ ] Only when something was found

If something breaks, one look has to be enough. In the evening, half of it is forgotten.

**How do you prove that you could read the customer database?**

- [ ] With a full copy
- [x] With the number of rows and the names of the columns
- [ ] With ten pictures of real customers

It proves the access without taking data. What you never had, nobody can steal from you.

**During your scan, a server gets slow. What do you do?**

- [ ] Finish quickly
- [ ] Wait and see whether anyone complains
- [x] Stop and call the contact, even if you aren't sure

They need to know at once whether to look for a fault or for you. A wrong alarm costs one minute.
