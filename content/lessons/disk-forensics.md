---
title: Disk forensics
status: draft
attack:
  - T1070.004
  - T1561
animation: disk
sources:
  - name: "NIST SP 800-86: Guide to integrating forensic techniques into incident response"
    url: https://doi.org/10.6028/NIST.SP.800-86
  - name: "SWGDE: best practices for digital evidence"
    url: https://www.swgde.org/documents/
  - name: "MITRE ATT&CK: File Deletion"
    url: https://attack.mitre.org/techniques/T1070/004/
---

A disk remembers more than its owner believes. Deleting a file mostly means crossing out a line in a table of contents. The pages are still there, for a while.

## You will be able to

- Explain what happens when a file is deleted
- Find out whether a program ran, without the program
- Know what modern disks and encryption change

## How a disk is organised

A disk has **partitions**, a partition has a **file system**, and that has two parts: a table of contents, and the content itself. On Windows disks the table is called MFT. It knows the name, the size, the times and the place of each file.

When you delete a file, its entry is marked as free. The content stays until something else is written over it. So there are two ways back: read the marked entry, or search the free space for the beginning of a known kind of file. The second is called **carving**. It brings back the content without its name.

## What modern disks change

- An **SSD** gets a message about free space and empties it soon. Deleted files are often gone within minutes.
- With **encryption**, the image is noise without the key. A computer that is switched on and unlocked is worth more than ten that are off.
- With **cloud folders**, a file may exist only as a name on the disk.

## Did this program run?

Often the program is gone, but the system still talks about it. On Windows:

| Trace | Says |
| --- | --- |
| Prefetch | This program started, how often, and when last. Mostly on workstations |
| Registry | What starts by itself, which sticks were connected |
| Link files | Which document was opened, and from which drive |
| Browser history and downloads | Where it came from |
| Event logs | Who was signed in |

One trace can mislead. **Three that agree** make a finding. On Linux, look at the logs, the shell history and the tasks in cron.

## Order of work

1. Make the image and its hash.
2. Write down your **question**. "Was the customer list copied to a stick on Friday?"
3. Look for the traces that could answer it, and also for those that would speak against it.
4. Build the timeline.
5. Write what you found, what you didn't find, and what couldn't be seen.

Without a question, you will read a whole life. That is neither useful nor allowed.

## What red does

Deletes tools after use, fills free space with zeros, or uses programs that only live in memory. But a tool for wiping is a trace itself, and it rarely knows every place where the system writes.

## What blue sees

A list of recent documents that is empty on a computer used for years. A cleaning program that ran at 23:50 on the day before the talk. What is missing tells a story too.

## Practice

Delete a harmless picture from an old USB stick, then try to bring it back with a free recovery program. Try the same with an SSD, and compare. Then write down one thing you would do differently when you give away an old disk.

## Check yourself

**A file was deleted from an old hard disk yesterday. Is its content gone?**

- [ ] Yes, deleting overwrites it
- [x] Probably not, as long as nothing was written over it
- [ ] Only if the bin was emptied

Only the entry in the table was crossed out. On an SSD, the answer would often be different.

**The suspicious program was deleted. How can you still show that it ran?**

- [ ] That's impossible
- [ ] By asking the user
- [x] With traces that the system made, such as Prefetch and the event log

The system writes about programs in many places. Few attackers know all of them.

**Why do you write down a question before you begin?**

- [x] It keeps you on track, and out of the private life of the person
- [ ] The tools need it to start
- [ ] The report has a field for it

A disk holds everything about someone. The question limits what you may look at, and tells you when you are finished.
