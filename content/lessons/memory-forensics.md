---
title: Memory forensics
status: draft
attack:
  - T1055
  - T1620
  - T1003.001
animation: memory
sources:
  - name: Volatility 3 documentation
    url: https://volatility3.readthedocs.io/en/latest/
  - name: "MITRE ATT&CK: Process Injection"
    url: https://attack.mitre.org/techniques/T1055/
  - name: "NIST SP 800-86: Guide to integrating forensic techniques into incident response"
    url: https://doi.org/10.6028/NIST.SP.800-86
---

Whatever a computer does has to be in its memory at that moment. Some attacks never touch the disk. None can do without memory.

## You will be able to

- Say what memory shows that a disk doesn't
- Find code that hides in another program
- Save memory without destroying it

## What lies in memory

- all running programs, also hidden ones
- open connections, and some that were closed just now
- commands that were typed
- text and files in their readable form, before they are encrypted
- keys, passwords and sessions

The last two make memory valuable for you, and dangerous. An image of it is one of the most sensitive files you will ever hold. Encrypt it, and delete it when the case is closed.

## Saving it

The computer must be on. Use one small tool from a stick or your endpoint agent, and write the image to another disk. Your tool also uses memory, so it overwrites a little. Accept it, and note the name and the time.

A virtual machine makes it easy: pause it and copy the file with its memory. Some computers also have a file for sleep mode with the memory of an earlier day.

## Reading it

Volatility is the best known free tool. Its modules answer one question each. Their names change a little between versions:

| Module | Question |
| --- | --- |
| `windows.pstree` | Which programs ran, and who started whom? |
| `windows.cmdline` | With which command? |
| `windows.netscan` | Whom did they talk to? |
| `windows.malfind` | Where is code that doesn't belong there? |

**Compare two views.** `pslist` walks through the list that the system keeps. `psscan` searches the whole memory for the shape of a process. A program that stands only in the second one has taken itself off the list, or it has just ended.

## Code in a foreign house

With **process injection**, an attacker writes code into another program and lets it run there. A look at the names shows nothing strange. The memory gives it away: areas that can be written *and* executed, and that belong to no file on the disk.

Some honest programs do that too, for example browsers that translate scripts. So ask next: does this program have a reason? Does it talk to someone it shouldn't?

## What red does

Injects into programs that are always there, reads passwords from the memory of the sign-in service (LSASS), and keeps files off the disk. A restart then cleans everything, unless something was left behind to start it again.

## What blue sees

A text editor with a connection to the internet. A program that opens the memory of LSASS. Two processes with the same name, of which one has the wrong parent. Modern systems can protect LSASS from being read, so check whether that is turned on.

## Practice

Take a public practice image from the Volatility project, never one from a real computer. List the programs as a tree. Mark one with a strange parent or path, and find its connections. Write down what you would check next.

## Check yourself

**Why does an investigator want the memory, if there is an image of the disk?**

- [ ] It is smaller and faster to read
- [x] Some code, keys and connections were never on the disk
- [ ] The law prefers it

After a shutdown, that part is lost forever. The disk can still be copied tomorrow.

**A process appears in `psscan` but not in `pslist`. What could that mean?**

- [x] It has ended just now, or it hides from the list
- [ ] The image is broken
- [ ] It belongs to the system, so it's fine

Both are possible. Look at its end time, its parent and its connections.

**An area of memory can be written and executed. Is that an attack?**

- [ ] Always
- [ ] Never
- [x] Not always, browsers do it too, so look at the program and its reason

It is a good place to look and not a verdict. Context decides, as always.
