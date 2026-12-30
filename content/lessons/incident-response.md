---
title: Incident response
status: draft
animation: ir
sources:
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "Google SRE book: managing incidents"
    url: https://sre.google/sre-book/managing-incidents/
  - name: "RFC 3227: Guidelines for Evidence Collection and Archiving"
    url: https://www.rfc-editor.org/info/rfc3227
---

In an incident, nobody rises to the occasion. People fall back to what they practised. Clear roles and a fixed order save more time than speed.

## You will be able to

- Name the roles of the first hour
- Explain why scope comes before cleaning
- Lead a review that finds causes and not culprits

## The first hour

1. **One person leads.** They decide, and don't touch a keyboard.
2. **One person writes.** Time, action, reason. Memory is useless after ten hours.
3. **Others investigate.** Each has one question.
4. **One person speaks** to everyone who asks, so that the rest can work.

In a small company, one person has several roles. Say them out loud anyway: "I lead, you write."

Meet on a channel that the attacker can't read. If mail may be compromised, use phones.

## Scope before cleaning

You find one infected laptop. Cleaning it feels good. But if the attacker sits on four more computers, you have only told them that you woke up. They change their tools, and you begin again with less knowledge.

So first ask: how did they get in, where else are they, which accounts do they have? Then close **everything at once**.

There is an exception. If damage is happening right now, for example files are being encrypted, stop it immediately and accept that you know too little.

## Contain, remove, restore

- **Contain:** isolate computers, lock accounts, block addresses. Reversible and fast.
- **Remove:** build affected computers new from a clean image. Finding every hidden change by hand rarely works. Change every password that was seen there.
- **Restore:** bring systems back in order of importance, and watch them closely. Many attackers try again within weeks.

## Evidence

Before you change something, save what will be lost: memory first, then connections, then disks, then logs that will be overwritten. Note who has which copy. Even if you don't plan to go to court, the insurer or the authority may ask.

## Words that help

Say what you know, what you don't know, and when you will speak again. Never guess a cause aloud. The first guess stays in people's heads, even when it is wrong.

## The review

Within two weeks, one hour, everybody who was there. Three questions:

1. What did we see, and when could we have seen it?
2. What slowed us down?
3. Which **three** things do we change, who does it, and by when?

No blame. The question isn't "who clicked?" but "why was one click enough?". People who fear punishment report the next one later.

## Practice

Play the first hour alone, on paper. An employee calls: "My files have strange names, and I can't open them." Write your first ten steps with a time for each. Then ask someone to read them and to find what is missing.

## Check yourself

**You found one infected computer. What comes first?**

- [ ] Clean it quickly and close the case
- [x] Look for the same signs on the other computers
- [ ] Write the final report

One is what you know, not what there is. Cleaning one warns the attacker on the others.

**When do you stop something at once, although you know too little?**

- [x] When damage is happening right now
- [ ] Never
- [ ] When the manager is nervous

Each minute costs files. In all other cases, an hour of looking makes the cut much cleaner.

**What is the review for?**

- [ ] To find the person who made the mistake
- [ ] To fill the archive
- [x] To change a few things, with a name and a date

People make mistakes every day. A system where one mistake is enough can be changed.
