---
title: Segmentation and zero trust
status: draft
attack:
  - T1021
  - T1210
animation: zero
sources:
  - name: "NIST SP 800-207: Zero trust architecture"
    url: https://doi.org/10.6028/NIST.SP.800-207
  - name: "OWASP: Network Segmentation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html
  - name: "OWASP: Zero Trust Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Zero_Trust_Architecture_Cheat_Sheet.html
---

In an open network, one infected laptop is an incident for the whole company. Walls inside the network turn it into an incident for one room.

## You will be able to

- Divide a network by what must talk to what
- Explain zero trust without a product name
- Test whether a wall really holds

## Rooms with doors

**Segmentation** divides a network into parts, with a check between them. Good borders follow what would hurt: payment systems, backups, administration, production machines, guests, cameras. Between two parts only the few connections pass that are needed.

Start with the question "what must talk to what?". The answer is usually surprising, because nobody has written it down before. Watch real traffic for some weeks, then write the rules.

**Microsegmentation** takes the idea to single servers: each one accepts connections only from its known partners.

## Zero trust in one sentence

*Being inside proves nothing.*

The old idea was a castle: hard outside, trusting inside. **Zero trust** checks every access as if it came from the internet: Who is it? With which device, in which state? What do they want, and may they have it, now? The answer counts for this access only.

It isn't something to buy. It is a direction, and the steps are ordinary: a second factor for everyone, a list of devices, access to single apps instead of networks, and logs of each decision.

## What to protect first

1. **Administration.** Management ports only from a few special machines.
2. **Backups.** Reachable by nobody who can also reach the originals.
3. **Workstations from each other.** Two laptops in the same office hardly ever need to talk. Blocking this alone stops much ransomware.

## What red does

Moves sideways. After the first computer comes a look around: what can I reach from here? In a flat network the answer is "everything", and then only one good password is missing. Walls force an attacker to use the doors, and doors have logs.

## What blue sees

A denied connection between two parts is one of the best alerts there is. It is rare, and nobody does it by accident for long. Also look at the rules: "temporary" openings from three years ago are the first thing a tester finds.

## Practice

Draw your home as a network of rooms: computers, phones, television and cameras, guests. Write down which arrows between them are really needed. Then check in your router how many of them you could enforce.

## Check yourself

**What does "zero trust" mean in practice?**

- [ ] Nobody may use the network
- [ ] A product that replaces the firewall
- [x] Every access is checked, wherever it comes from

The place no longer counts as proof. Identity, device and need do.

**Which single wall stops much ransomware from spreading?**

- [x] Laptops can't connect to each other
- [ ] A longer Wi-Fi password
- [ ] A second internet line

Programs that spread by themselves need the next computer. If laptops can't reach each other, they stop at the first one.

**How do you know that a wall holds?**

- [ ] The diagram shows it
- [x] Someone tried to get through it, with permission
- [ ] The firewall is new

Diagrams show the plan. A test from inside one part shows the truth, including the forgotten opening.
