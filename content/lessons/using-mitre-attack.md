---
title: "Using MITRE ATT&CK"
status: draft
animation: purple
sources:
  - name: "MITRE ATT&CK"
    url: https://attack.mitre.org/
  - name: "MITRE ATT&CK: groups"
    url: https://attack.mitre.org/groups/
  - name: MITRE D3FEND
    url: https://d3fend.mitre.org/
---

MITRE ATT&CK is a shared dictionary of what real attackers do. It lets red, blue, vendors and reports talk about the same thing with the same words.

## You will be able to

- Explain tactics, techniques and sub-techniques
- Map something you observed, and know when not to
- Use the matrix to plan tests without fooling yourself

## The dictionary

A **tactic** is a goal, the *why*: getting in, staying, stealing passwords. A **technique** is a way to reach it, the *how*, for example T1110, Brute Force. A **sub-technique** is more exact: T1110.003 is Password Spraying, a few common passwords tried on many accounts. A **procedure** is what one attacker really did, in detail.

One technique can serve several goals. Using a valid account helps to get in, to stay and to gain more rights. So always note the tactic together with the technique.

Everything in ATT&CK comes from public reports about real attacks. That is its strength and its limit: what nobody published isn't in it.

## Mapping what you saw

1. Describe the behaviour in plain words first: "an account read 4,000 files on the deployment server in two minutes".
2. Ask for the goal. Was it looking around, or collecting?
3. Find the technique that describes the behaviour, not the tool.
4. If two fit, note both and say why. If none fits, write that down too.

A tool name isn't a technique, and an alert that carries a technique number is only a claim by the person who wrote the rule.

## One matrix for each case

A coloured matrix is easy to misread. "Covered" often means that a rule exists, not that it works, and one green cell can hide ten ways of doing the same thing. Three habits help:

- Give every assessment its own matrix, with one question behind it.
- Colour a cell only for something you tested, and say on which system.
- Remember that no company needs every cell. Start with techniques used against organisations like yours.

## What else is in there

ATT&CK also lists **groups** and **software** with the techniques they used, and **mitigations** and **detection** ideas for each technique. There are separate matrices for mobile devices and for industrial systems. **D3FEND** is a sister project that describes defences in the same style. Versions change, so note which one you used. Niteni does this for every assessment.

## Practice

Read one public report about an attack. Write down five behaviours in plain words, then find the technique and the tactic for each. Mark the one you are least sure about, and say why.

## Check yourself

**A report says "the attackers used Mimikatz". What is missing before you can map it?**

- [x] What they did with it
- [ ] The version of the tool
- [ ] The name of the group

Tools do many things. Reading passwords from memory, copying tickets and forging tickets are different techniques.

**Your matrix shows a green cell for T1059.001. What does it prove?**

- [ ] PowerShell attacks are always detected
- [x] Only what was tested, on the system where it was tested
- [ ] Nothing needs to be done for this technique

There are many ways to use PowerShell. A test shows one of them on one machine, which is still far better than a rule nobody tried.

**What is the difference between a tactic and a technique?**

- [ ] A tactic is more exact
- [x] A tactic is the goal, a technique is the way
- [ ] They are the same in different matrices

Why, and how. The same technique can serve several goals.
