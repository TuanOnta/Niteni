---
title: Bluetooth and radio
status: draft
attack:
  - T1011.001
  - T1557
animation: relay
sources:
  - name: "NIST SP 800-121r2: Guide to bluetooth security"
    url: https://doi.org/10.6028/NIST.SP.800-121r2
  - name: "Bluetooth: security"
    url: https://www.bluetooth.com/learn-about-bluetooth/key-attributes/bluetooth-security/
  - name: "MITRE ATT&CK: Exfiltration Over Bluetooth"
    url: https://attack.mitre.org/techniques/T1011/001/
---

Headphones, key cards, car keys, sensors and door locks all talk by radio. Radio has no cable to follow, so people forget that it is a network.

## You will be able to

- Explain pairing and why it is the critical moment
- Tell a replay from a relay
- Ask the right questions about any device with a radio

## Bluetooth in short

Two devices **pair** once and agree on a key. Later they use this key to recognise each other and to encrypt. The weak moment is the pairing:

- If both devices show the same number and you compare it, nobody can sit in between.
- If a device has no screen, it often "just works". Then it also just works for a stranger who is close enough at the right moment.

**Bluetooth Low Energy** is made for small batteries. Many cheap devices use it without any pairing at all, so anyone near can read or even control them.

## Cards, keys and other radio

**RFID and NFC** cards answer when they come near a reader. Old ones only say their number, always the same. Whoever reads the number once can copy the card. Modern ones hold a secret and answer a new question each time, so a recording is worthless.

Garage doors, alarm sensors and weather stations use simple radio at 433 or 868 MHz. Many still send a fixed code.

## Replay and relay

A **replay** records a message and sends it again later. A code that is different each time stops it.

A **relay** doesn't record anything. Two devices extend the distance between the real key and the real door, while the owner drinks a coffee. Cars have been stolen this way. Clever codes don't help here, because the key is real. Measuring the time or the distance does, and so does a button that the owner has to press.

## What red does

Listens first: which devices call out their names, which badges open doors? Then the test, always with permission, because radio doesn't stop at the property line. Sending on many frequencies needs a licence, and disturbing them is forbidden nearly everywhere.

## What blue sees

Very little, and that is the point. Door systems log openings, so look for one card at two doors within a minute, or for a badge that opens a door while its owner is on holiday. For everything else, ask before buying:

1. Does it pair with a check that a person sees?
2. Does it encrypt, and with a key of its own for each device?
3. Can it be updated?
4. What happens when someone sends the same message twice?

## Practice

List every device around you that uses radio, from headphones to your car key. For each one, find out in its manual whether it pairs, and how. Mark the ones that would answer a stranger.

## Check yourself

**A door opens for a card that only sends its number. What is the problem?**

- [x] Anyone who read the number once can make a copy
- [ ] The door is too slow
- [ ] Cards run out of battery

The number is the only secret, and the card tells it to every reader. A card that calculates an answer never gives its secret away.

**Why doesn't a code that changes each time stop a relay?**

- [ ] Because it is too short
- [x] Because the real key answers, only from further away
- [ ] Because relays break encryption

Nothing is copied or replayed. Only distance, time or a press by the owner tell the difference.

**When is a Bluetooth connection easiest to attack?**

- [ ] While music plays
- [ ] When the battery is low
- [x] During pairing

The keys are made at that moment. Pair where nobody else is near, and compare the numbers when the devices show them.
