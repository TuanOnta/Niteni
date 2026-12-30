---
title: Audit and evidence
status: draft
animation: audit
sources:
  - name: "NIST SP 800-53ar5: Assessing security and privacy controls in information systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-53Ar5
  - name: ISO/IEC 27001
    url: https://www.iso.org/standard/27001
  - name: NIST Cybersecurity Framework
    url: https://www.nist.gov/cyberframework
---

An audit asks three questions: What did you promise? Do you do it? Can you show it? It feels like an exam. Seen correctly, it is a free look by somebody who isn't used to your mistakes.

## You will be able to

- Prepare evidence that explains itself
- Take a sample that says something
- Write a finding that helps

## Three questions

1. **Is the rule good?** Does it fit the risk?
2. **Is it lived?** Does what is written really happen?
3. **Does it work?** Does it prevent or notice what it should?

Many audits stop at the second question. The third is the most valuable, and tests by red and blue answer it.

## Good evidence

| Weak | Strong |
| --- | --- |
| "We always do that" | A list from the system, with a date |
| A screenshot without a time | An export, with who made it and when |
| A document from last week | Traces from the whole year |
| A chosen example | A sample that the auditor chose |

The best evidence appears **by itself**, during work: a ticket, a log, an approval. If you have to produce it for the audit, the process isn't really there. And evidence doesn't lie: never add a date later. A gap that is explained is a finding. A forged date is the end of trust.

## Samples

Nobody can check 5,000 accounts. Take some **by chance**, plus some that are risky: administrators, external people, those who left last month. If one of ten is wrong, don't only repair this one. Ask why, and search the rest for the same cause.

## A finding in three parts

> **Demanded:** accounts end on the last day (policy, 4.2).
> **Found:** one of ten accounts of people who left was still active after 40 days.
> **Means:** a former external employee could read customer data. The personnel system doesn't know external people.

No adjectives, no guilt. The third part explains why somebody should care, and it often shows the repair already.

## For those who are audited

- Answer what is asked, truthfully and briefly.
- "I don't know, I'll find out" is a good answer.
- Mention gaps that you know of, together with your plan. Found by yourself is half as bad.
- Show the real way of working, not the one from the manual.

## For those who audit

Be curious, not triumphant. The person across from you knows more about the system than you do. Say what is good, too. And be **independent**: nobody checks their own work well.

## Often found

Accounts of people who left. Exceptions without an end. Backups that nobody ever restored. A list of devices that ends in March. Rules that were copied from the internet and name a department that doesn't exist.

## Practice

Choose a promise of your own, such as "I have a backup". Collect the evidence that a stranger would accept, and write down when it was made. Then try the third question: restore a file.

## Check yourself

**Which evidence is the strongest?**

- [ ] A colleague says that it is done
- [ ] A new document that describes the process
- [x] An export from the system over the whole year

It appeared during work, and it shows more than one good day.

**One of ten accounts was still open. What do you do?**

- [ ] Close it, and say nothing
- [x] Close it, find the cause, and search all others for the same one
- [ ] Take another ten, until all are fine

The sample is a window. One hit in ten means that there are probably many more in 5,000.

**You notice that a record is missing. What do you do?**

- [x] Say so, and explain what changes from now on
- [ ] Create it with an old date
- [ ] Hope that nobody asks

A gap can be repaired. After a forgery, nobody believes the rest of your papers either.
