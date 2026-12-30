---
title: Planning an assessment
status: draft
animation: plan
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "MITRE ATT&CK"
    url: https://attack.mitre.org/
  - name: "MITRE: adversary emulation library"
    url: https://github.com/center-for-threat-informed-defense/adversary_emulation_library
---

A bad test begins with a tool, a good one with a question. If you know which answer would change something, the rest of the plan nearly writes itself.

## You will be able to

- Turn a vague wish into a question that tests can answer
- Choose techniques that fit the question
- Agree on what counts as a result

## From a wish to a question

"Please test our security" can't be finished. Ask the owner: *What are you afraid of? What would you do differently if the answer was bad?* Then a question appears:

> Would anyone notice within an hour if a stolen account copied customer data?

It names a **damage**, a **way** and a **measure**. If no answer would change anything, save everyone the time.

## Choose the steps

Look for the few techniques that this story needs, and give them their ATT&CK numbers. Three to six are enough. For each, write down:

| Technique | How we do it harmlessly | What blue should see |
| --- | --- | --- |
| Valid account | Test account, from a new address | Alert about a new place |
| Data from a collection | 200 planted customer records | Unusual amount |
| Upload to a web service | Our own storage, invented data | New service in the proxy |

The third column is the most important, and it is written **before** the test. Otherwise everybody says afterwards: "Of course we saw that."

## How much does blue know?

- **Everything**, at the same table: best for learning. You repeat until it is seen.
- **That it happens, not when:** a good middle.
- **Nothing**, only the management knows: shows the truth of an ordinary day. It needs more care, and a way to stop.

Begin with the first. A secret test of something that nobody ever practised only shows what you knew already.

## Before you begin

1. Is the scope written, and approved by somebody who may approve it?
2. Do accounts, planted data and addresses exist?
3. Who is called if something breaks, and who can stop everything?
4. How do we clean up, and who checks that?
5. When don't we test? The end of the month in accounting is a bad time.

In Niteni, these are the first two stages. No test can be logged before both are finished.

## Plan the end first

Reserve a third of the time for writing and talking. A brilliant test with a report that nobody understands was a hobby. Fix the date for the common talk now, while everybody still has time.

## What usually goes wrong

Too many techniques. A scope that says "all systems". Test data that nobody can tell from real data. And a team that wants to win. The aim isn't to get in. The aim is an answer.

## Practice

Think of a question that you would like to have answered about your company or your home network. Write it with a damage, a way and a measure. Then choose three techniques, and write for each what somebody should notice.

## Check yourself

**Which question can a test answer?**

- [ ] Are we secure?
- [x] Does somebody notice within an hour if a test account copies 200 customer records?
- [ ] Is our team good?

It has an end and a measure. Afterwards you can say yes or no, and what has to change.

**When do you write down what blue should see?**

- [ ] After the test, when all logs are there
- [ ] In the final report
- [x] Before the test

Afterwards, everyone knows what to look for. Only an expectation written before shows whether something was really noticed.

**The team never practised this case. How do you begin?**

- [x] Together, with everything open, and repeat it until it is seen
- [ ] With a secret test at night
- [ ] With a report

First build it, then test whether it holds on a normal day. The other order only brings frustration.
