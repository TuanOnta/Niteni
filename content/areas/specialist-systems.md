---
title: Specialist systems
order: 11
side: build
about: "Cars, factories, hospitals and money: places with their own rules."
lessons:
  - ot-and-industrial-security
  - iot-security
  - firmware-security
  - hardware-trust
  - telecom-security
  - automotive-security
  - medical-device-security
  - payment-systems
  - blockchain-security
  - formal-methods
sources:
  - name: "CISA: the attack on Ukrainian power companies"
    url: https://www.cisa.gov/news-events/ics-alerts/ir-alert-h-16-056-01
  - name: "NIST SP 800-82r3: Guide to operational technology (OT) security"
    url: https://doi.org/10.6028/NIST.SP.800-82r3
  - name: "MITRE ATT&CK for industrial systems"
    url: https://attack.mitre.org/matrices/ics/
---

## Cheat sheet

| Where | First question | Never |
| --- | --- | --- |
| Factory, power, water | Is anyone in danger? | Scan or turn off without the operators |
| Hospital | What does it do to the patient? | Update a device yourself |
| Car | Is it standing still, on closed ground? | Test on a public road |
| Shop, payment | Do we need to have this number at all? | Store the digits from the back of a card |
| Phone network | What does this number really prove? | Reset an account by phone number alone |
| Small devices | Until when are there updates? | Put them into the same network as computers |
| Blockchain | Who has the key? | Confirm what you don't understand |

**An old device that can't be repaired:** a network of its own, only the connections it needs, watched, with a date for its replacement.

**Remote access for a maker:** closed as a rule, opened for one job, for a named person, with a second factor.

**Before every measure:** ask the people who work with it each day. They know what happens when it stops.

## Words

- **OT:** technology that moves things
- **PLC:** the small computer that switches motors and valves
- **HMI:** the screen at which people control a plant
- **Safety system:** stops everything when it gets dangerous
- **Firmware:** the first program of a device
- **Root of trust:** the first link, which has to be right
- **CAN:** the shared line in a car, without senders
- **Token:** a replacement for a card number
- **SIM swap:** your number moves to a foreign card
- **Smart contract:** a program that holds money, for everyone to read

## What really happened

On 23 December 2015, the lights went out for about 225,000 customers in Ukraine. Within half an hour, strangers had attacked three power companies. They used the same tools for remote access as the employees, with stolen but valid accounts, and switched off one breaker after the other.

Then they made the way back harder. They deleted computers, damaged devices, and arranged for emergency power supplies to switch off. Two months later, the companies still worked with limits, although the power was back.

**What stays:** no weakness in a controller was needed. A password was enough, because the way from the office to the switch was open. A second factor for remote access and people who can work by hand are worth more than any new device.
