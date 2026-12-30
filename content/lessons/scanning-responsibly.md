---
title: Scanning responsibly
status: draft
attack:
  - T1046
  - T1595.002
  - T1595.001
animation: scan
sources:
  - name: Nmap reference guide
    url: https://nmap.org/book/man.html
  - name: "Nmap: legal issues"
    url: https://nmap.org/book/legal-issues.html
  - name: "MITRE ATT&CK: Network Service Discovery"
    url: https://attack.mitre.org/techniques/T1046/
---

A scan is a polite question to very many doors: is anyone there? It is quick, useful, and often the first thing that breaks something. With a little care, only the first two remain true.

## You will be able to

- Plan a scan so that nothing breaks
- Read its answers correctly
- Know how blue recognises it

## Before the first packet

1. **Permission** for exactly these addresses, and proof that they still belong to the owner.
2. **Time:** when does it disturb the least?
3. **Sensitive devices:** printers, controllers, medical devices and very old servers go on a list of exceptions, or are only looked at together with their owner.
4. **From where:** a fixed address that blue can be told.
5. **A test run** on three machines.

## From quiet to loud

| Step | Question | Danger |
| --- | --- | --- |
| Which addresses answer? | Who is there? | Small |
| Which ports are open? | Which doors? | Small, if it is slow |
| Which version? | Who stands behind the door? | Medium, old programs may crash |
| Which weaknesses? | Is there something known? | Larger, because it tries a lot |

Go one step further only when the last one was fine. Limit the **speed**. A fast scan mainly tests how good your network is at breaking, and it even makes mistakes, because answers get lost.

## What the answers mean

- **Open:** something accepts connections.
- **Closed:** the machine is there, but nothing listens at this door.
- **Filtered:** no answer. Probably a firewall swallows the question.

"Filtered" isn't "not there". A machine that doesn't answer hasn't disappeared, it only wasn't seen. That is why Niteni writes "not scanned" and never "fixed" when a host is missing in the second scan.

The version that a service shows can be wrong. Many systems repair a weakness without changing the number. So a finding from the scanner is an **idea** until someone has checked it.

## Write it down

Save the complete output with the command, the version of the tool, time and address. In three months, you want to compare. That only works if you ask in the same way.

## What red does

A real attacker isn't in a hurry. They ask for a few doors only, from different addresses, over days. Inside a network, they look at a single port on many machines, because they want to know where they can sign in.

## What blue sees

One source that touches many ports, or many machines at the same port. A scan from *inside* is much more important than one from the internet. Outside, somebody knocks every minute. Inside, nobody should. A **laptop from accounting that asks 200 machines for remote access** is an incident until the opposite is shown.

## Practice

Install nmap and scan your own computer, and no other. Compare the list with what you expected. Find out for each open port which program belongs to it, and turn off one that you don't need.

## Check yourself

**A host is missing in the second scan. What do you write?**

- [ ] Its weaknesses are repaired
- [x] It wasn't seen this time, so nothing is known about it
- [ ] It was turned off

It may be off, or behind a new rule, or it was slow. Only looking again gives an answer.

**The scanner reports an old version with a known weakness. What do you do before you report it?**

- [ ] Nothing, the scanner is right
- [ ] Attack it to be sure
- [x] Check whether the repair was installed without changing the number

Many systems do exactly that. An unchecked list costs the owner time, and costs you trust.

**Which scan should wake somebody up?**

- [x] One from a laptop inside your own network
- [ ] One of thousands from the internet
- [ ] The planned one from the test team

In your own network, there is hardly a harmless reason. Outside, it is weather.
