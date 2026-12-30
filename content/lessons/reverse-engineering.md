---
title: Reverse engineering
status: draft
attack:
  - T1027
  - T1140
  - T1027.007
animation: reverse
sources:
  - name: Ghidra
    url: https://github.com/NationalSecurityAgency/ghidra
  - name: "Intel: software developer manuals"
    url: https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html
  - name: "MITRE ATT&CK: Deobfuscate/Decode Files or Information"
    url: https://attack.mitre.org/techniques/T1140/
---

Reverse engineering means finding out how something works without its plans. It sounds like magic, and is mostly patience: ask one question, follow one trail, write down each name.

## You will be able to

- Begin with a question that has an end
- Follow a text or a call to the right place
- Say how sure a result is

## What it is good for

- What does this malware do, and how do we notice it?
- Is there a weakness in this device that we use?
- What did the update really change?
- How can we open our own old files when the maker is gone?

All of it is legal somewhere and forbidden elsewhere. Contracts often exclude it, and the law allows it for some purposes, for example to make programs work together or to look for security problems. **Ask before you begin**, especially if you want to publish something.

## Two ways, together

**Without running** you see everything the program *could* do, also what rarely happens. **While running** you see what it really does, with real values, but only on the way it took. Change between them: an idea from one, a test in the other.

A tool such as **Ghidra**, which is free, shows machine code and next to it a translation back into something like C. The translation is a guess. Names are gone, types are often wrong. If something looks impossible, look at the machine code.

## The way of working

1. **Write down the question.** Without it, you read for weeks.
2. **Look for handles:** texts, addresses, calls into the system, unusual numbers.
3. **Ask who uses it.** Tools call this cross references. From one text, you come to one function.
4. **Name everything** as soon as you understand it, even roughly: `maybe_decrypt`. After thirty names, the rest begins to speak.
5. **Go up:** who calls this function, with which values?
6. **Stop** when the question is answered.

## A small example

You find the text "%s\report.txt". Only one function uses it. This one is called by another, which walks through folders. Before that call stands a comparison with the number 7. Seven what? You see that it is compared with the day of the week plus one. So: *on Saturdays, it writes a list of files.* Five handles, and nothing read that wasn't needed.

## What red does

Packs the program, scrambles texts, looks up functions only at the last moment, and checks whether a debugger is attached. Each of these costs you time. But at some point, the program must unpack itself. Stop it exactly there, and the real code lies in memory.

## What comes out

Three sentences for the person who asked, and a page for colleagues: how sure you are, what you didn't look at, and signs for detections.

## Practice

Install Ghidra in a virtual machine. Write a very small program that prints a sentence, compile it, and open it. Find the sentence, and go from there to the function that uses it. Give the function a name.

## Check yourself

**Where do you begin with 1,400 unknown functions?**

- [ ] With the first one
- [ ] With the longest one
- [x] With a text or a call that fits to your question

It takes you to the one function that matters. Whoever reads from the front will never arrive.

**The tool shows source code that makes no sense. What do you do?**

- [x] Look at the machine code, because the translation is only a guess
- [ ] Believe it, the tool is right
- [ ] Give up, the file is broken

The way back into source code loses information. The machine code is what really runs.

**When is an analysis finished?**

- [ ] When every function has a name
- [x] When the question is answered, and it is clear what stayed open
- [ ] After 40 pages

A complete understanding is rarely needed and never affordable. The gaps belong into the report.
