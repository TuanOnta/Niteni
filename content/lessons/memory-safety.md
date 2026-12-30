---
title: Memory safety
status: draft
attack:
  - T1203
  - T1068
  - T1211
animation: overflow
sources:
  - name: "CISA: secure by design"
    url: https://www.cisa.gov/securebydesign
  - name: "CWE-787: Out-of-bounds Write"
    url: https://cwe.mitre.org/data/definitions/787.html
  - name: "The Rustonomicon: safe and unsafe"
    url: https://doc.rust-lang.org/nomicon/meet-safe-and-unsafe.html
---

Many of the most dangerous weaknesses in browsers and operating systems have one root: a program reads or writes memory that isn't its own.

## You will be able to

- Explain the most common memory mistakes in plain words
- Say why some languages don't have them
- Judge how serious a memory finding is

## Memory is a long shelf

A program reserves a space on the shelf, writes into it and gives it back. In languages such as **C** and **C++**, the programmer does this by hand. Nobody stops them from:

- writing past the end (**buffer overflow**)
- reading past the end, and so giving away what lies there
- using a space after giving it back (**use after free**), when someone else already lives there
- giving it back twice

Usually the program crashes. Sometimes an attacker chooses what lands in the wrong place, and the program does something that nobody wrote.

Heartbleed, in 2014, was a *read* past the end: servers sent back up to 64 KB of their memory, with keys and passwords in it.

## Languages that check

Java, C#, Go, Python and JavaScript manage memory themselves. **Rust** checks at build time, without being slower. Large companies reported that around 70 percent of their serious weaknesses in C and C++ code were of this kind. So CISA and others ask makers for a plan to move to safe languages, starting with new code and with the parts that read foreign data.

Safe languages don't prevent wrong logic or injection. And at the edges they still call old libraries.

## How serious is it?

"Memory corruption" in a report can mean everything from a crash to full control. Ask:

1. Can a stranger reach this code, for example with a file or a network message?
2. Does the attacker control what is written, and where?
3. Which protections are on? The lesson on exploit protections explains them.
4. In which program is it, and with which rights?

A crash in a tool that only reads your own files is a bug. The same one in a program that reads mails from the internet is a weekend without sleep.

## What blue sees

Programs that suddenly crash many times. One crash is nothing. The same service on several servers within an hour is a trace of someone who is trying. Collect crash reports in one place.

## Practice

Write a small C program with an array of 8 numbers, and write to place 12. Build it with `-fsanitize=address` and run it. Read the report. Then do the same in Rust or Python, and compare what happens.

## Check yourself

**What did Heartbleed do?**

- [ ] It deleted the memory of servers
- [x] It let strangers read parts of the memory of servers
- [ ] It guessed passwords

Nothing was written and nothing crashed, so for a long time nobody noticed.

**Why does rewriting in a safe language start with code that reads foreign data?**

- [x] There, a stranger can reach the mistake
- [ ] That code is the shortest
- [ ] Only there are mistakes possible

A mistake that nobody from outside can reach is far less urgent.

**A service crashed on four servers within an hour. What do you think of?**

- [ ] Old hardware
- [ ] Too little memory, so ignore it
- [x] Someone may be trying to use a memory mistake

Failed attempts often end in a crash. Save the crash reports and the traffic before anyone restarts everything.
