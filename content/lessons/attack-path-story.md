---
title: Attack path story
status: draft
animation: story
sources:
  - name: "MITRE ATT&CK"
    url: https://attack.mitre.org/
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: OWASP Threat Dragon
    url: https://owasp.org/www-project-threat-dragon/
---

A list of weaknesses is like a list of words. Only a sentence makes sense of them. An attack path shows how several small things together lead to a large one, and where a single step would have been enough to stop it.

## You will be able to

- Connect findings to a chain
- Tell it so that people without a technical background understand it
- Find the link that is worth repairing first

## Why a chain?

Reports sort by severity. "Medium" stands on page nine, and nobody reads page nine. But two "mediums" and a "low" in the right order can be worse than any "critical". An attacker doesn't think in severities. They think: *what do I have now, and what does it get me next?*

## Building it

Write each step as one sentence with three parts:

> **With** a password from an old leak, **we signed in** to the mail of an employee, **and found there** the access to the file server.

What you had, what you did, what you had then. If the end of one sentence is the beginning of the next, the chain holds. Mark honestly where you got help, for example a test account, and where something is only assumed.

Three to six steps are enough. Leave out detours, even if they were hard work.

## A picture

One line from left to right, one box for each step, below it the time, and whether it was seen. Use three signs: seen, only logged, not seen. This one page is copied more often than the rest of the report together.

## Tell it to people

- Begin with the end: "After four days, we could have changed the payroll."
- Name things as they are called in the house: "the server of accounting", not `SRV-FS-02`.
- No heroes. Not "we cleverly managed", but "this was possible".
- Tell also **what held**. "At this point we failed twice, because the second factor was on."

The last one is fair, and it shows which money was well spent.

## Where does it break?

Go through the chain and ask at each link: what would have ended it here? Then look for the links that **appear in several chains**. A repair there helps more than ten others.

| Link | Repair | Breaks |
| --- | --- | --- |
| Old password works | Second factor for mail | This chain and two others |
| Access in a mail | Secrets into the password manager | This one |
| Server with too many rights | Reduce the rights | This one and one more |

So the first line comes first, although its finding was only "medium".

And ask the second question: where could it have been **noticed**? A chain with six steps gives blue six chances. One is enough.

## Be careful with the story

A good story convinces even when it is wrong. Every step needs its proof, with a time. And a story isn't the whole truth: there are other ways that you didn't find. Say so.

## Practice

Take three findings from an old report, or invent them. Write a chain with three sentences in the form "with, we did, and then had". Mark the link that you would repair first, and explain why in one sentence.

## Check yourself

**Two "medium" findings together lead to the payroll. How do you report them?**

- [ ] As two lines on page nine
- [x] As a chain, with the damage at its end
- [ ] As "critical", both of them

Alone, they are medium, and that remains right. The chain shows why they come first all the same.

**Which link do you repair first?**

- [ ] The last one
- [ ] The one that sounds the most technical
- [x] The one that appears in several chains and is easy to change

Every other way that leads through it ends as well. That is the best use of a day of work.

**Why do you also write down what held?**

- [x] It is fair, and it shows which protection is worth its money
- [ ] To make the report longer
- [ ] So that nobody is sad

Otherwise a good measure may be saved away next year, because nobody knew that it had stopped someone.
