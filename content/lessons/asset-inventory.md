---
title: Asset inventory
status: draft
attack:
  - T1590.005
  - T1018
animation: inventory
sources:
  - name: CIS Critical Security Controls
    url: https://www.cisecurity.org/controls
  - name: "NIST SP 800-53r5: Security and privacy controls for information systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-53r5
  - name: "CyBOK: the Cyber Security Body of Knowledge"
    url: https://www.cybok.org/
---

Every incident begins with the same silence on the phone: "What is this server? Whose is it? What does it do?" A good inventory answers in a minute.

## You will be able to

- Combine several sources into one list
- Decide which facts are worth keeping
- Find what nobody told you about

## Four lists that disagree

Every company already has lists. The directory knows computers that joined. The cloud knows its machines. The scanner knows what answers. The security agent knows where it is installed. None is complete, and **the differences are the most valuable part**:

- answers the scanner, but has no agent: who looks after it?
- stands in the directory, but hasn't been seen for a year: gone or hidden?
- is in the cloud, but in no list: who pays for it?

## The facts worth keeping

A list with sixty columns is wrong after a week. These six stay useful:

1. **Name** and address
2. **What it does**, in one sentence
3. **Owner**: a person or a team who may decide
4. **How important** it is, and what data is on it
5. **Who can reach it**: everyone, or only from inside
6. **When it was last seen**, and by which source

The owner is the most important one. A finding without an owner stays open.

## More than servers

Also list domains, certificates, cloud accounts, online services, code repositories, phones, cameras, building systems and suppliers with access. Attackers don't care whether something counts as IT.

## Finding the forgotten

- **Follow the money.** Invoices show services that a department bought itself.
- **Look from the outside.** Certificate logs and DNS history show names that you forgot.
- **Look at the traffic.** What talks, exists.
- **Ask people.** "What would hurt if it were gone tomorrow?"

## Keeping it alive

A list that people fill in by hand dies. New systems should enter by themselves when they are created, and old ones should be marked when nobody has seen them for 30 days. Once a quarter, each owner says yes or no to their lines.

## What red does

Builds the same list from the outside, and looks for the lines that you don't have. A forgotten server is a perfect start: old, without an agent, and nobody misses it.

## Practice

Make an inventory of your home: everything that has a network address. Use the list in your router as a second source. Which device appears in only one of the two lists, and do you know its last update?

## Check yourself

**The scanner finds a server that no other list knows. What is the best next step?**

- [ ] Turn it off at once
- [x] Find an owner, and find out what it does
- [ ] Remove it from the scan

It may be forgotten, or it may be the one that prints the invoices. Turn it off when nobody answers, with a way back.

**Which fact is missing most painfully during an incident?**

- [ ] The colour of the case
- [ ] The serial number
- [x] The owner

Without someone who may decide, nobody dares to disconnect it, and hours pass.

**Why aren't differences between two lists an annoyance?**

- [x] They show what falls through the net
- [ ] They prove that both lists are useless
- [ ] They disappear by themselves

What only one source knows is unprotected, forgotten or hidden. That is exactly what you are looking for.
