---
title: Building a timeline
status: draft
attack:
  - T1070.006
animation: timeline
sources:
  - name: "NIST SP 800-86: Guide to integrating forensic techniques into incident response"
    url: https://doi.org/10.6028/NIST.SP.800-86
  - name: "MITRE ATT&CK: Timestomp"
    url: https://attack.mitre.org/techniques/T1070/006/
  - name: "RFC 3339: Date and Time on the Internet: Timestamps"
    url: https://www.rfc-editor.org/info/rfc3339
---

Every incident is a story, and a story needs an order. A timeline brings the traces of many systems into one line. The gaps in it are as interesting as the entries.

## You will be able to

- Bring times from different systems together
- Recognise a time that was changed
- Read the story and mark the gaps

## One clock

The same moment can stand in five logs as 09:14, 02:14, 04:14, `1798510440` and "2 hours ago". Before you compare anything:

1. Find out which **zone** each source uses. Don't trust the label, check it with an event that you know.
2. Find out whether its **clock** was right. Compare it with a good one and note the difference.
3. Write everything in **UTC**, in the form `2026-12-29T02:14:00Z`. It can be sorted like text.

Most wrong stories come from a mistake in these three steps.

## Where times come from

- **Files:** created, changed, opened, and when the entry itself changed
- **Logs:** sign-ins, programs, connections
- **Programs:** browser history, recent documents, sent mails
- **The system:** when a USB stick was connected, when a program first ran

Tools can collect them all into a single list. That list has a million lines. So don't start at the top. Start at **one point that you are sure of**, such as the alert, and work outwards in both directions.

## What times really mean

A copy gets a new time of creation, but keeps the time of its last change. So a file can be "changed" before it was "created", and that is normal. The time of the last opening is often not updated at all, to save work. Check on a test machine what your system does before you build a story on it.

## What red does

Attackers change times so that their file looks old and boring. This is called **timestomping**. On Windows disks (NTFS), a file has its times in two places. Common tools change only one of them. If the two contradict each other, or if the fractions of a second are exactly zero, look closer.

## What blue sees

Compare the file with everything around it. A program from "2019" that was never seen in any log until today, in a folder that was made yesterday, tells its true age.

Look for the **gaps** too. A log that writes every minute and is silent for forty may have been cleared.

## Write it for people

In the report, twelve lines are enough:

| Time (UTC) | What happened | Source | Sure? |
| --- | --- | --- | --- |
| 02:13 | Mail with a document arrives | Mail log | Yes |
| 02:14 | Document is opened | Computer | Yes |
| 02:16 | Connection to a new address | Firewall | Yes |
| 02:16 to 02:31 | No logs from the computer | Log store | Unknown why |

## Practice

Build a timeline of your own morning from three sources: the history of your browser, the pictures on your phone, and your messages. Bring them all to UTC. Where do they contradict each other, and which gap surprises you?

## Check yourself

**Two logs show the same sign-in exactly seven hours apart. What is the most likely reason?**

- [ ] There were two sign-ins
- [x] They use different time zones
- [ ] One log was changed by an attacker

A difference of full hours is nearly always a zone. Check it with another event that stands in both.

**A file was "changed" in 2024 and "created" today. What does that mean?**

- [x] It was probably copied here today
- [ ] The times were forged
- [ ] The disk is broken

A copy keeps the time of the change and gets a new time of creation. It is a normal pattern.

**Why does a gap belong into the timeline?**

- [ ] To make the table longer
- [ ] Because the law demands it
- [x] It shows where you know nothing, and perhaps where someone cleaned up

If it is missing, readers believe that nothing happened. An open question must look like one.
