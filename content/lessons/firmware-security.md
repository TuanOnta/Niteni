---
title: Firmware security
status: draft
attack:
  - T1542.001
  - T1542.003
  - T1542.002
  - T1495
animation: firmware
sources:
  - name: "NIST SP 800-193: Platform firmware resiliency guidelines"
    url: https://doi.org/10.6028/NIST.SP.800-193
  - name: "UEFI Forum: specifications"
    url: https://uefi.org/specifications
  - name: "MITRE ATT&CK: System Firmware"
    url: https://attack.mitre.org/techniques/T1542/001/
---

Before Windows or Linux starts, another program has been running for some time. It lives on a chip of its own, survives every new installation, and most companies have never looked at its version.

## You will be able to

- Describe the chain from the switch to the operating system
- Explain what Secure Boot protects, and what it doesn't
- Bring firmware into your normal update process

## The chain

When you press the button, a small program runs that can't be changed. It checks the next one, that one checks the next, and so on until the operating system. If each link is checked by the one before, the chain holds. This is the idea behind **Secure Boot**: only signed parts may start.

The chain has gaps in practice. A key of the maker was stolen. A signed but faulty old part is still allowed. Or somebody turned the check off for a repair, and it stayed that way.

## Not only the main board

Network cards, disks, batteries and docking stations have firmware too. In servers there is a **remote management chip** (BMC). It has its own network, its own password, and full control, even when the server is off. Treat it like the key to the server room: a separate network, and never on the internet.

## Why attackers like it

- It starts **before** all protection.
- It survives a new disk and a new system.
- Nobody looks.

It is also difficult and expensive. For most companies, a stolen password is far more likely. For people with very powerful opponents, for devices from the second-hand market and for servers, it is a real topic.

## Three aims

A guideline of NIST names three:

1. **Protect:** only signed updates, and no way back to old, faulty versions.
2. **Detect:** measure at every start, and compare with the expected value.
3. **Recover:** bring back a good version automatically.

## What to do on Monday

- Put the version of the firmware into your **inventory**.
- Install firmware updates like others. The makers of computers deliver them through the usual ways.
- Turn on Secure Boot everywhere, and check that it *stays* on.
- Set a password for the settings of the firmware.
- Buy devices with a known maker, and separate old ones without updates.

## What red does

Needs administrator rights first, or the device in the hand. Then looks for a machine with old firmware and a check that is turned off. Some attacks also destroy the firmware, so that the device never starts again.

## What blue sees

Little, with normal tools. Compare measurements: do all laptops of the same model have the same values? One that differs is interesting. So is a computer that shows the same signs again after a clean installation.

## Practice

Find out the version of the firmware on your computer, and whether Secure Boot is on. In Windows, both stand in "System Information". Then look on the page of the maker for a newer version, and read what it repairs.

## Check yourself

**A computer was installed completely new, and the same signs are back after a day. What could it be?**

- [ ] Bad luck
- [ ] The new system is broken
- [x] Something below the system, or a way in that is still open

Check the more likely one first: accounts, network, other computers. Then the firmware.

**What does Secure Boot do?**

- [x] It starts only parts with a valid signature
- [ ] It encrypts the disk
- [ ] It searches for viruses

It protects the start. What runs later, and mistakes in signed parts, it doesn't stop.

**Why does the management chip of a server need its own network?**

- [ ] It is slower
- [x] Whoever reaches it controls the server, even when it is off
- [ ] It uses other cables

It stands below everything else. Its protection is often a simple password, so few people may even get near it.
