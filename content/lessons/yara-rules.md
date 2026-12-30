---
title: YARA rules
status: draft
attack:
  - T1027
animation: yara
sources:
  - name: "YARA: writing rules"
    url: https://yara.readthedocs.io/en/stable/writingrules.html
  - name: "MITRE ATT&CK: Obfuscated Files or Information"
    url: https://attack.mitre.org/techniques/T1027/
  - name: "MITRE ATT&CK: Masquerading"
    url: https://attack.mitre.org/techniques/T1036/
---

A hash recognises one file. Change a single letter, and it is blind. A YARA rule describes what a whole family has in common, like a good description of a person.

## You will be able to

- Write a rule with texts and a condition
- Choose signs that nobody else has
- Test it, before it wakes everyone up

## A rule

```
rule Invented_Updater
{
  meta:
    reason = "Invented example from a lesson"
    date   = "2026-12-29"
  strings:
    $name = "niteni-lesson-updater" ascii wide
    $path = "C:\\Users\\Public\\upd.tmp"
    $code = { 4E 49 54 ?? 4E 49 }
  condition:
    uint16(0) == 0x5A4D and filesize < 2MB and 2 of them
}
```

Three parts:

- **meta:** notes for people. Who, when, why, and where the file came from.
- **strings:** texts, or bytes in curly brackets. `??` stands for any byte, and `wide` for the way Windows often stores text.
- **condition:** when it is a hit. Here: a Windows program (it begins with `MZ`), smaller than 2 MB, and at least two of the three signs.

## Good and bad signs

| Good | Bad |
| --- | --- |
| A typing mistake in a message | "Error" |
| An odd path of its own | `C:\Windows\System32` |
| A name the author invented | The name of a common library |
| A piece of their own code | The code of a well known tool |

Ask of each sign: *who else could have this?* If the answer is "many", leave it out, or demand it only together with others.

## Three tests

1. **Known files:** does it find all copies that you have?
2. **Clean files:** does it stay silent on thousands of normal programs? Take the files of a fresh system.
3. **Speed:** a search for two letters in every file stops the whole server. Use longer signs, and check the size and the first bytes first.

A rule that hits a file of the system on 3,000 computers is remembered for years.

## Where you can use it

On files, in the memory of running programs, in mail and in archives. Many products for endpoints and mail accept YARA rules. Searching **backwards** is especially valuable: did we have this file last month?

## What red does

Reads published rules and changes exactly that text. So a good rule stands on more than one leg, and some rules aren't published. Packed files hide their words, but they show them in memory.

## What blue does

Keeps rules in a repository with their test files, writes down the source, and marks how far a rule may be shared. Removes rules that haven't helped for years.

YARA says "this looks like that". It doesn't say what the file did, or whether it was ever started. For that you need the endpoint.

## Practice

Write a rule that finds a text file of your own by two odd words. Test it on your documents folder. Then change one word in the file and see what happens. How would you write the rule so that it still hits?

## Check yourself

**Which text makes a good sign?**

- [ ] "http"
- [x] A message with a typing mistake that only this author makes
- [ ] "Microsoft Corporation"

It is rare, and it belongs to this family. The others stand in thousands of harmless files.

**Your rule finds all the copies you know. What is missing?**

- [x] The test on clean files
- [ ] A better name
- [ ] A second hash

Finding is only half of it. The rule also has to stay silent where there is nothing.

**A YARA rule hits a file on one laptop. What do you know?**

- [ ] The laptop was attacked
- [ ] The program was started
- [x] A file lies there that looks like this family

It may be a copy in an archive that was never opened. Whether it ran is told by the traces of the system.
