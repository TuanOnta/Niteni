---
title: Threat hunting
status: draft
attack:
  - T1053.005
  - T1547.001
  - T1071.001
animation: hunt
sources:
  - name: "MITRE ATT&CK: Scheduled Task"
    url: https://attack.mitre.org/techniques/T1053/005/
  - name: "Sigma: rules for log events"
    url: https://sigmahq.io/docs/
  - name: Zeek documentation
    url: https://docs.zeek.org/en/current/
---

Alerts find what somebody expected. A hunt looks for what nobody wrote a rule for yet. It begins with an idea and not with a tool.

## You will be able to

- Write an idea that can be proven wrong
- Find rare things by counting
- End each hunt with a result, even if you found nothing

## Start with an idea

A good idea has a technique, a place and a sign:

> *If* someone wanted to come back after a restart, *then* there would be a scheduled task on a few computers that the others don't have.

You can check that, and it can turn out to be wrong. "Let's look for something suspicious" can't, so it never ends.

Ideas come from tests that blue missed, from reports about attackers who are interested in your branch, and from your own question: how would *I* do it here?

## Count, and look at the short end

Computers in one company resemble each other. What an attacker adds is rare. So collect one thing from everywhere, count how often each value appears, and begin with those that appear **once or twice**.

This works for scheduled tasks, services, programs that start at sign-in, names in DNS and parents of processes. Most rare things are harmless: a graphics tool, a forgotten test. After three hunts you know them by name.

## Look for rhythm

A program that calls home does it regularly. Take the connections to one address and look at the pauses between them. People are irregular. A connection every 60 seconds, all night, is a machine. That may be an update service, or something that waits for orders.

## Keep to the clock

Give each hunt a frame, for example two days. Write down while you work: what you asked, which data you used, what you ruled out and why. If something is real, stop hunting and start the incident process.

## No result is a result

Every hunt ends in one of four ways:

1. **You found something.** Now it is an incident.
2. **You found nothing, and the data was good.** Write it down with the date.
3. **You couldn't see enough.** Then you found a gap in the logs, and that is worth a lot.
4. **The search was useful.** Make it a detection, so that nobody has to do it by hand again.

The last one is the real aim. A team that hunts for the same thing every month has forgotten to build the rule.

## What red does

Gives tasks and services boring names, such as "Update Helper", and copies the rhythm of real programs with random pauses. Hunting works anyway, because the *place* and the *number* are wrong, even if the name is right.

## Practice

Hunt on your own computer. List everything that starts by itself: tasks, services, programs at sign-in. Mark what you know. For each of the others, find out who made it and when it arrived.

## Check yourself

**Which one is a good idea for a hunt?**

- [ ] "Are we secure?"
- [ ] "Is there malware anywhere?"
- [x] "Is there a service that exists on fewer than three computers?"

It names one thing, one place and what would be strange. After a day, you have an answer.

**You found nothing. What do you write down?**

- [x] What you looked at, with which data, and what you couldn't see
- [ ] Nothing, to save time
- [ ] That there is no attacker

Someone can build on it, and the gaps are visible. "No attacker" is more than you know.

**A program connects every 60 seconds, day and night. What do you know?**

- [ ] It is malware
- [x] A machine does it, and you should find out which program
- [ ] Someone types very regularly

Many honest programs have a rhythm too. The program, its path and the address tell them apart.
