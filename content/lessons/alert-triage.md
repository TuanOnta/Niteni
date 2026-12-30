---
title: Alert triage
status: draft
animation: triage
sources:
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "MITRE ATT&CK"
    url: https://attack.mitre.org/
  - name: "Sigma: rules for log events"
    url: https://sigmahq.io/docs/
---

An alert is a question and not an answer. Triage decides within minutes which questions deserve an hour.

## You will be able to

- Read the rule behind an alert
- Add context in a fixed order
- Write a verdict that others can trust

## Read the rule first

The title is written by someone who couldn't know your company. Open the rule: what exactly did it see? "Suspicious PowerShell" may mean that Word started it, or only that the command was long. Those are two different mornings.

Also ask what the rule *didn't* see. It may know that a program started, but not whether it did anything.

## Five questions, always in this order

1. **What happened?** Look at the raw event.
2. **Who and what is it about?** A test server, or the computer of the payroll team?
3. **Is it normal here?** Search the last months for the same thing.
4. **What came before and after?** Ten minutes on each side.
5. **Did it work?** A blocked connection and an open one need different speed.

A fixed order keeps you fair. It stops you from looking only for what you already believe.

## Four honest verdicts

| Verdict | Means | Next |
| --- | --- | --- |
| Real | Someone does harm, or tries to | Escalate |
| Allowed | The rule was right, and the person may do this | Write down who confirmed it |
| Wrong | The rule fired on something else | Repair the rule |
| Can't tell | Data is missing | Say which, and ask for it |

The last one takes courage. "Can't tell" isn't the same as "harmless", and it must not look the same in the list.

## Write it for the next person

> 02:16 UTC. Word started PowerShell on laptop-14. The document came by mail at 02:14 from an unknown sender. One connection to a new address was blocked. Verdict: real, stopped. Open: who else got this mail?

Five sentences. Someone at the next shift can go on at once.

## Which one first?

Not the oldest, and not simply the reddest. Take the ones that **worked**, on things that **matter**. A successful sign-in to an administrator account beats a hundred blocked scans.

## Traps

- Closing an alert because the last nine like it were harmless. The tenth is why the rule exists.
- Counting closed alerts as success. People will close them.
- Digging for three hours alone. Set a limit, such as 20 minutes, then ask for help.

## Practice

Write a verdict for each of these invented alerts, with one reason and one open question. A: an administrator added a user at 03:00 on a Sunday. B: a laptop asked for 300 names that don't exist, within a minute. C: a scanner in your own network touched every port of a printer.

## Check yourself

**Nine similar alerts were harmless. The tenth arrives. What do you do?**

- [ ] Close it with the same text
- [x] Ask the five questions again
- [ ] Turn off the rule

Attackers like to hide behind things that are usually harmless. If the rule is wrong that often, repair it after this alert.

**The log you need was already deleted. Which verdict is right?**

- [ ] Allowed
- [ ] Wrong
- [x] Can't tell

You know that you don't know. Write down what was missing, because that is also something to repair.

**Which alert comes first?**

- [x] A sign-in to an administrator account from a new country that worked
- [ ] Two thousand blocked scans from the internet
- [ ] A virus that was removed on a test computer

It worked, and it can do great harm. The others were stopped before anything happened.
