---
title: Digital evidence
status: draft
animation: evidence
sources:
  - name: "RFC 3227: Guidelines for Evidence Collection and Archiving"
    url: https://www.rfc-editor.org/info/rfc3227
  - name: "NIST SP 800-86: Guide to integrating forensic techniques into incident response"
    url: https://doi.org/10.6028/NIST.SP.800-86
  - name: "SWGDE: best practices for digital evidence"
    url: https://www.swgde.org/documents/
---

Evidence is fragile. Starting a computer changes hundreds of files, and a kind colleague who "just has a look" can ruin a case. Good habits protect both the truth and you.

## You will be able to

- Collect in the right order
- Prove that a copy is unchanged
- Know when to stop and ask someone

## What fades first?

RFC 3227 names the order. Take first what disappears first:

1. Memory, running programs, open connections
2. Temporary files
3. Disks
4. Logs on other systems
5. Backups and paper

So a computer that is on stays on, until the first line is done. There is another reason: the disk may be encrypted, and right now it is open. After a restart, you stand in front of a locked door.

## Three rules

- **Never work on the original.** Make a copy of every byte, called an image, and work on a copy of that.
- **Change as little as possible.** What you must change, you write down. Every tool leaves traces, also yours.
- **Prove it.** Calculate a hash of the original and of the copy, with SHA-256. If one bit changes later, the hash is different.

## The list of hands

The **chain of custody** says who had a thing, from when to when, where it lay, and why it moved. It is boring until someone asks: "Could this file have been put there afterwards?" Without the list, the honest answer is "perhaps".

For each thing, note a number, a description, a time with its time zone, the place, the person and the hash. Photos of cables and screens help too.

## Facts and opinions

Write them in two columns.

| Fact | Opinion |
| --- | --- |
| The file was created at 09:14 UTC | The user saved it |
| The account "rina" signed in | Rina sat at the computer |

An account isn't a person, and a time stamp isn't a clock on the wall. Say how sure you are, and which other explanation would also fit.

## Are you allowed to?

A company laptop is one thing, a private phone another. Data of employees is protected, and searching without a legal reason can be a crime of its own. Ask the lawyer **before** the first copy. If it might become a case for the police, call them early, and touch as little as you can.

## What red does

Clears logs, deletes files, changes times, and works only in memory. That's why the order counts: what lies in memory was often the only copy.

## Practice

Choose a harmless USB stick. Write a small list of hands for it. Calculate the SHA-256 hash of one file on it, change a single letter, and calculate it again. Then describe in two sentences what the difference proves, and what it doesn't.

## Check yourself

**The suspicious computer is still running. What do you do first?**

- [ ] Turn it off, so that nothing changes
- [x] Save the memory, and note the time
- [ ] Copy the documents to a stick

Memory fades first, and the disk may be locked after a restart. Turning it off destroys both.

**The hash of the copy is the same as that of the original. What does that prove?**

- [ ] That nobody ever changed the original
- [ ] That the user is guilty
- [x] That the copy is identical

It says nothing about the time before. For that you need the list of hands, from the first minute on.

**Which sentence is a fact?**

- [x] The account "rina" opened the file at 09:14 UTC
- [ ] Rina stole the file
- [ ] Rina wanted to hurt the company

The log knows accounts and times. Everything about people and their reasons needs more than one log.
