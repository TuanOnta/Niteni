---
title: Policies and controls
status: draft
animation: control
sources:
  - name: "NIST SP 800-53r5: Security and privacy controls for information systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-53r5
  - name: CIS Critical Security Controls
    url: https://www.cisecurity.org/controls
  - name: ISO/IEC 27001
    url: https://www.iso.org/standard/27001
---

A policy is a promise on paper. A control is what really happens. Between the two lies most of the work, and most of the disappointment.

## You will be able to

- Tell policy, standard, instruction and control apart
- Write a rule that people can follow
- Check whether a control works

## Four kinds of paper

| What | Answers | Example |
| --- | --- | --- |
| Policy | What do we want, and why? | Only people who work here have access |
| Standard | How much exactly? | Accounts end on the last day |
| Instruction | How do I do it? | Six steps for the help desk |
| **Control** | Does it happen? | The personnel system ends the account by itself |

The first three are read. The fourth is **checked**. An auditor, and an attacker, are only interested in the fourth.

## Three kinds of controls

- **Prevent:** the door is locked.
- **Detect:** the camera sees someone at the door.
- **Correct:** the lock is changed.

You need all three. If you only prevent, you don't notice when it fails. Ask for each important risk: what prevents it, how do we notice it, and what do we do then?

## A sentence that works

Bad: "Passwords should be handled with appropriate care."
Good: "Never give your password to anyone, not even to the help desk. If someone asks for it, call 4711."

A good rule

1. says **who** does **what**,
2. gives the reason in half a sentence,
3. can be checked,
4. says where you get help,
5. can be followed on a stressful Monday.

The last one is the hardest. If a rule is broken every day, it is wrong, and not the people.

Use "must" only where you mean it. Whoever writes "must" 200 times has written "please".

## Exceptions belong to it

There will be exceptions. If there is no official way, they happen in secret. So make it simple: who asks, who agrees, what protects us in the meantime, and **when does it end?** An exception without an end is a new rule that nobody decided.

## Does it work?

"We have a rule for that" is no answer. Three questions show the truth:

- **Does it exist?** Show me the setting.
- **Does it reach everyone?** Also external people, the test system, the branch office?
- **Does it work?** Try it. Take ten cases by chance, or let someone attempt what should be impossible.

A test of the kind that you log in Niteni answers the third. A technique that was *prevented* is the best proof for a control that there is.

## Less is more

Every rule costs time, every day, for everyone. Once a year, ask of each: what happens if we delete it? If nobody has an answer, delete it.

## Practice

Take a rule from your work or your school that nobody follows. Rewrite it with the five points. Then decide how you would check it with ten cases, and what you would do if only six fit.

## Check yourself

**What is the control in "all laptops are encrypted"?**

- [ ] The sentence in the policy
- [x] The setting on each laptop, and the list that shows it
- [ ] The training about it

The sentence describes the wish. Only the setting protects the data when a laptop is stolen.

**A rule is broken by nearly everyone. What do you do first?**

- [ ] Announce a punishment
- [ ] Write it in bold
- [x] Find out why it can't be followed, and change it

People want to get their work done. If the rule stands in the way, they go around it, and you know nothing.

**What must every exception have?**

- [x] An end date
- [ ] A nice name
- [ ] The signature of all employees

Otherwise it stays forever, although its reason disappeared long ago. The date forces somebody to look again.
