---
title: Safe OT testing
status: draft
film: ottest
sources:
  - name: "NIST SP 800-82r3: Guide to operational technology (OT) security"
    url: https://doi.org/10.6028/NIST.SP.800-82r3
  - name: "MITRE ATT&CK for industrial systems"
    url: https://attack.mitre.org/matrices/ics/
---

In a plant, a test can move something. So the first question isn't "What can I find?" but "What can happen, and to whom?". Most answers can be had without sending a single packet.

## You will be able to

- Choose a way of testing that fits a running plant
- Agree on limits with the people who run it
- Know when to stop, before something happens

## It has happened

The guide of NIST for industrial systems tells of tests that went wrong:

- Someone only asked "Who is there?" in a network with robot arms, each almost three metres long. One arm was in standby. It swung around by half a turn.
- The same simple question stopped a machine in a chip factory. Wafers worth 50,000 dollars were lost.
- Testers had an order for the **office** network of a gas utility. They went on into a part that was connected to the control system. For four hours, no gas could be sent through the pipelines.

Nobody wanted to do harm. They used methods that are harmless in an office.

## A ladder, from harmless to risky

1. **Read.** Drawings, lists of devices, rules of the firewalls, settings. Most weaknesses can already be found here.
2. **Walk through the plant** with somebody who works there. Look for open cabinets, forgotten modems and passwords on paper.
3. **Listen.** A copy of the traffic shows who talks to whom, and adds nothing to the network. It takes days, and it doesn't show devices that are silent.
4. **Test on a copy.** A spare controller on a table, a simulation, or a new plant before it starts.
5. **Touch the real one,** only if the first four steps leave an important question open. Then in a planned standstill, with the people who run it and with the maker, one device at a time.

The **safety system** isn't part of a test. Its owner tests it, by their own rules.

## Agree on this before you start

- **Who may say stop,** and how they reach you. A stop counts at once and needs no reason.
- What is normal: which pressure, which speed, and who is watching it.
- How the old state comes back. There is a copy of each controller's program, and somebody has tried to load it.
- **Where the border is.** Whoever tests the office stops at the first sign of the plant, also when the door is open.
- Nobody stands near a machine that could move.

## Writing it down

Begin with people, then production, then data. A repair has to fit a plant as well. "Install the update tonight" isn't a repair. "Close the remote access now, and install the update in the standstill in May" is one.

## What red does

Real attackers have time. They read the same drawings, and learn how the process works before they touch anything. So the drawings are worth protecting. As a tester, stop at "I could have reached this". A picture of the sign-in page proves it.

This lesson leaves out commands for controllers, because a wrong one can injure somebody.

## What blue sees

Use the test as an exercise. Does anybody notice a new device in the network of the plant? A connection from the office that didn't exist yesterday? A changed program in a controller? If not, that is the most important finding of the week.

## Practice

Choose a machine near you, such as a lift or a heating system. Plan a test on paper: what would you read, where would you listen, who may say stop, what do you never touch? Show it to somebody who knows the machine, and ask what you forgot.

## Check yourself

**You test an office network and find an open way into the plant. What do you do?**

- [ ] Look around carefully, because it is a big finding
- [ ] Close the way yourself
- [x] Stop there, write it down, and call your contact

The way itself is the finding. What lies behind it may react to a harmless question.

**Why isn't listening always enough?**

- [x] Devices that say nothing don't appear
- [ ] It can stop old devices
- [ ] It is only allowed at night

Listening is safe, but it only shows what speaks. Lists and a walk through the plant fill the gap.

**When do you touch a real controller?**

- [ ] As soon as the contract is signed
- [x] In a planned standstill, together with the people who run it
- [ ] Never, under no circumstances

Sometimes only the real device can answer a question. Then the plant stands still, somebody can restore it, and nobody is in danger.
