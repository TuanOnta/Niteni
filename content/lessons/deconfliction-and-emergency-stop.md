---
title: Deconfliction and emergency stop
status: draft
animation: stop
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "ECB: TIBER-EU"
    url: https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
---

During a test, every alarm raises the same question: is it them, or is it real? If the answer takes a day, a real attacker has a day. So it has to be settled beforehand who answers, and how quickly.

## You will be able to

- Build a way that answers "is that you?" within minutes
- Agree on when and how a test is stopped
- React properly when a real attacker is there at the same time

## The question

The long word is deconfliction. It means: telling the test and reality apart. You need

1. **one contact** who knows about the test and can always be reached,
2. a **diary** with exact times, addresses and accounts of the red team,
3. a promise: red answers **within ten minutes**, and never lies.

Blue asks with facts: time, address, account, computer. "Something strange" can't be answered. "14:12 UTC, from 198.51.100.7, account t.budi" can.

## If blue isn't supposed to know

In a secret test, the question would give it away. Then blue works as always and escalates. At the top of this chain sits someone from the small circle. They check the diary quietly, and decide: let them go on, slow them down, or stop. The important thing is that an **expensive** reaction is prevented in time, such as turning off a data centre or calling the police.

## When do we stop?

Agree on it in advance, with examples:

- Something breaks, or people are in danger.
- There are signs of a **real attacker**.
- Real personal data appears that nobody expected.
- The company has another emergency.
- Somebody from the list says the word.

Choose a **stop word** that never appears in a normal conversation. Whoever hears it stops at once and asks afterwards. Everyone on the list may say it, without giving a reason. A wrong stop costs an hour.

## What "stop" means

Not only "don't begin anything new". Running scans end, connections are closed, programs that were placed fall silent. Red has to know **how to do that within five minutes**. Try it on the first day, with something harmless. A stop that was never practised is a hope.

Then say what is still there: these three files, that account. Blue can then ignore them, or remove them.

## When both are there

It happens more often than one would think that a team finds traces of someone who was there first. Then the test is over, and the roles change:

- Red gives everything to blue: diary, tools, addresses, so that they can be left out of the search.
- Red touches **nothing** more. Every further step destroys evidence.
- The incident process takes over.

## Mistakes

- The contact is on a plane.
- Red's diary is a day behind.
- Someone says "that's surely only the test" and closes a real alarm. **During a test, "surely" is forbidden.** Ask.

## Practice

Write a small card for the next test: whom do I call, what do I have to say, how long may the answer take, what is the stop word? Check with a second person whether they could use it at three in the morning.

## Check yourself

**Blue sees a strange sign-in during an announced test. What do they do?**

- [ ] Close it, it is surely the test
- [x] Ask the contact with time, address and account
- [ ] Turn off the server

Only the diary knows. An attacker would be happy about the word "surely".

**Red finds traces of a real attacker. What now?**

- [ ] Go on quietly, and mention it in the report
- [ ] Follow the attacker
- [x] Stop, hand over everything, and touch nothing more

Now it is an incident. Each further step mixes up the traces and costs time.

**Why is the stop practised on the first day?**

- [x] So that everybody knows that it really works within minutes
- [ ] To make red nervous
- [ ] Because the law demands it

On the day when it is needed, there is no time to find out how to end three scans and a connection.
