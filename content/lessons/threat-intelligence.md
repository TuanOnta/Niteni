---
title: Threat intelligence
status: draft
attack:
  - T1588
  - T1583
animation: cti
sources:
  - name: "NIST SP 800-150: Guide to cyber threat information sharing"
    url: https://doi.org/10.6028/NIST.SP.800-150
  - name: "FIRST: Traffic Light Protocol"
    url: https://www.first.org/tlp/
  - name: "MITRE ATT&CK: groups"
    url: https://attack.mitre.org/groups/
---

A list of a million bad addresses is data. Intelligence is an answer that lets someone decide better today. The difference is a question that was asked before.

## You will be able to

- Begin with a question and end with an answer
- Judge a source and say how sure you are
- Share what you know without causing harm

## Data, information, intelligence

- **Data:** an address, `198.51.100.7`.
- **Information:** this address was used in an attack last week.
- **Intelligence:** the group behind it is interested in companies like ours, and enters through a device that we have. We should change it by Friday.

Only the third one helps the person who decides.

## Three levels

| Level | For | Example |
| --- | --- | --- |
| Strategic | Management | Which attacks will matter for us next year? |
| Operational | Team leads | How does this group work, step by step? |
| Tactical | Analysts and machines | Which addresses and files belong to it? |

Write differently for each. A manager can't do anything with a hash.

## Judge the source

Ask four things about every report:

1. Did they see it themselves, or do they repeat it?
2. How old is it?
3. Does somebody want to sell something?
4. Does anything speak *against* it?

Five articles about one event are often one source, copied four times.

Then say how sure you are, and mean the same thing each time: *almost certain, likely, possible, unlikely*. "Hackers could attack" is always true and helps nobody.

## Indicators get old

An address changes hands within days. If you never clean up, you will block a harmless shop next year. Give each indicator a source, a date and an **end**. Techniques stay useful much longer than addresses.

## Sharing

Other companies have the same enemies. Many branches have groups that share what they see. The **Traffic Light Protocol** says how far something may go:

| Mark | You may share it |
| --- | --- |
| TLP:RED | With nobody else |
| TLP:AMBER+STRICT | Only inside your organisation |
| TLP:AMBER | Also with clients who need it |
| TLP:GREEN | Within the community |
| TLP:CLEAR | With everyone |

Remove your own secrets first. A log line can contain names of colleagues and servers.

## What red does

Attackers read the reports about themselves. After a publication they change addresses and tools within days. That is why searching backwards, "did we see this in the last 90 days?", is often worth more than blocking for the future.

## Useful or not?

After each report, ask: did anyone do something because of it? If nobody did for three months, ask for better questions, not for more sources.

## Practice

Choose a public report about an attack. Write four sentences for the owner of a small company: what happened, whether it could happen to them, how sure you are, and what to do this week.

## Check yourself

**Which sentence is intelligence?**

- [ ] 4,000 new malicious addresses were published today
- [x] This group enters through a device we use, so we should update it this week
- [ ] Cyber attacks are becoming more dangerous

It fits to you, says how it happens and leads to a decision. The others are data, or only a mood.

**Four websites report the same attack. How many sources do you have?**

- [ ] Four
- [ ] Two
- [x] Perhaps one, if all of them quote the same report

Follow the links back to those who saw it. Copies make a story louder, but not truer.

**You get a file marked TLP:AMBER+STRICT. With whom may you share it?**

- [x] With people in your own organisation who need it
- [ ] With your clients
- [ ] With everyone in your branch

The addition "STRICT" keeps it inside. Without it, clients who need it may know it too.
