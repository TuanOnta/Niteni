---
title: Detection engineering
status: draft
attack:
  - T1059
  - T1204.002
  - T1059.001
animation: detect
sources:
  - name: "Sigma: rules for log events"
    url: https://sigmahq.io/docs/
  - name: "MITRE ATT&CK: Command and Scripting Interpreter"
    url: https://attack.mitre.org/techniques/T1059/
  - name: MITRE D3FEND
    url: https://d3fend.mitre.org/
---

A detection is a small piece of software. It has a purpose, a test, an owner and an end. Written on a Friday and forgotten, it is only a hope.

## You will be able to

- Turn a technique into something you can search for
- Choose signs that attackers can't change quickly
- Prove that a rule works, and keep proving it

## What to look for

An attacker changes some things in seconds, and others hardly at all:

| Sign | Effort to change |
| --- | --- |
| Hash of a file, address | Seconds |
| Domain, name of a file | Minutes |
| Tool | Days |
| Behaviour | Months, because they must learn a new way |

This idea is known as the pyramid of pain. Lists of addresses are cheap and age fast. "A document starts a shell" is a behaviour. It stays true for years.

## From idea to rule

1. **Idea:** one sentence, one technique.
2. **Data:** is the event in your logs, with the fields that you need?
3. **Rule:** as simple as possible.
4. **Backwards:** run it over the last month and look at every hit.
5. **Forwards:** let someone do the thing safely, and see the alert appear.
6. **Hand over:** what to do first, who owns it, when to look at it again.

## What a rule looks like

Sigma is an open format that can be translated for many products:

```yaml
title: Office program starts a shell
logsource:
  category: process_creation
  product: windows
detection:
  parent:
    ParentImage|endswith: ['\winword.exe', '\excel.exe']
  child:
    Image|endswith: ['\cmd.exe', '\powershell.exe']
  condition: parent and child
```

## Exceptions are holes

Each exception is a place to hide. Make it narrow: not "everything from this server", but this program, from this path, signed by this maker. Write down why it exists and who asked for it.

## Two kinds of mistakes

A rule that is too wide fires all day, until people stop looking. A rule that is too narrow stays silent and looks perfect. The second is more dangerous, because nobody complains. Only a test finds it.

## What red does

Renames the tool, splits the command, or uses a different program that can do the same. So ask of each rule: what is the smallest change that gets around it? If the answer is "another file name", look for something deeper.

## What blue does

Keeps rules like code: in a repository, with a history and a second pair of eyes. Counts how many techniques were *tested*, not how many rules exist. A rule that never fired and was never tried is unknown, not good.

## Practice

Choose a test that was missed or only logged. Write one sentence about what you want to see, name the log that has it, and describe how you would try the rule safely. If you use Niteni, plan it as a detection.

## Check yourself

**Which sign holds the longest?**

- [ ] The hash of a file
- [ ] The address of a server
- [x] The behaviour of a program

A hash changes with one byte. To change a behaviour, attackers have to give up a method that works for them.

**A new rule had no hits in 30 days. What do you know?**

- [ ] There was no attack
- [x] Nothing yet, until someone triggers it on purpose
- [ ] The rule is perfect

It may work, or a field may be misspelled. Silence looks the same in both cases.

**Your backup program sets off the rule every night. What is the best answer?**

- [x] Leave out this program, by path and signer, and write down why
- [ ] Leave out the whole server
- [ ] Turn the rule off at night

The hole should be as small as possible. Attackers also work at night, and on that server.
