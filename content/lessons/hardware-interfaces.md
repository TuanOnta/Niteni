---
title: Hardware interfaces
status: draft
film: hardware-interfaces
sources:
  - name: "NIST: logical access to interfaces"
    url: https://pages.nist.gov/IoT-Device-Cybersecurity-Requirement-Catalogs/technical/logical/
  - name: "NIST SP 800-82r3: Guide to operational technology (OT) security"
    url: https://doi.org/10.6028/NIST.SP.800-82r3
  - name: "NIST SP 800-193: Platform firmware resiliency guidelines"
    url: https://doi.org/10.6028/NIST.SP.800-193
  - name: "CWE-1191: On-Chip Debug and Test Interface With Improper Access Control"
    url: https://cwe.mitre.org/data/definitions/1191.html
  - name: "CWE-1247: Improper Protection Against Voltage and Clock Glitches"
    url: https://cwe.mitre.org/data/definitions/1247.html
---

A production sensor prints a short message during startup. The same board has an unused row of contacts. Does that mean someone could read its software or control the processor?

## You will be able to

- Distinguish a serial console from a processor debug interface
- Explain the risks of exposed flash and physical faults
- Identify evidence that production restrictions survived repair

## What the board tells you

An interface is a place where components exchange information. Manufacturers also provide access for assembly tests, software installation and repair. Some contacts remain visible throughout the device's life even when the associated function is disabled.

For an approved design review, locate UART and JTAG on the manufacturer's board drawing. Match the board revision, connector references and signal descriptions to the parts list and an unpowered training photograph. A familiar arrangement of pads is only a clue. A later revision can reuse the same space for another purpose.

**UART** carries serial data without a shared clock. A device may send startup messages through it. Output alone says nothing about whether it accepts input or permits a maintenance session.

**JTAG** supports board testing and can provide processor debug functions on some designs. The chip's production state and debug policy determine which functions remain available. A board test feature does not automatically grant memory access.

## What red does

An attacker with physical access may learn sensitive details from an exposed console or misuse a debug interface left open after servicing. Reading nonvolatile flash storage can expose firmware or saved settings if the design leaves them readable. A copied image can contain encrypted information that remains inaccessible.

Secure boot checks whether software is trusted to run. It need not keep the stored software confidential. Protecting sensitive contents requires a separate decision about storage and key access.

**Glitching** is a form of fault injection. A brief physical disturbance can cause a device to compute an incorrect result or reset. A security decision that assumes every operation completes correctly may fail under a fault. Live fault experiments can damage equipment and are outside this exercise.

## What blue sees

Compare production lock status, firmware measurements, repair authorisations and last reset cause. Repeated watchdog resets or voltage alarms can also point to a failing supply. Some physical reads leave no software event. Preserve inspection records and avoid claiming that silence proves the device was untouched.

Disable unused interfaces, authenticate maintenance, protect stored secrets and verify that faults leave sensitive functions closed.

## Practice

On a training diagram, mark one output-only serial console and one locked debug interface. Compare a fictional repair record with the final status report. Identify which fact establishes restored restrictions and what remains unknown about any earlier flash read.

## Check yourself

**What does a startup message establish?**

- [ ] The processor is unlocked
- [x] The device transmitted serial data
- [ ] A maintenance login succeeded

Output alone cannot establish command access.

**Why protect flash separately from secure boot?**

- [ ] A signature hides all settings
- [ ] Boot checks erase storage
- [x] Authenticity and confidentiality serve different purposes

Trusted code can still be readable.

**Why compare reset reports with power records?**

- [ ] Every reset proves tampering
- [ ] Every fault leaves a log
- [x] An unstable supply can produce similar symptoms

Physical and operational evidence help distinguish causes.
