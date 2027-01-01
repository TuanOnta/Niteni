---
title: Hardware trust
status: draft
attack:
  - T1195.003
  - T1200
  - T1542
film: hwtrust
sources:
  - name: "Trusted Computing Group: TPM"
    url: https://www.trustedcomputinggroup.org/resources/documents/tpm-library-specification
  - name: "MITRE ATT&CK: Compromise Hardware Supply Chain"
    url: https://attack.mitre.org/techniques/T1195/003/
  - name: "MITRE ATT&CK: Hardware Additions"
    url: https://attack.mitre.org/techniques/T1200/
---

Software can be asked whether it is honest, and it can lie. So the first promise has to come from something that is hard to change: a chip. This lesson shows what such a chip can promise, and what it can't.

## You will be able to

- Explain what a security chip measures and keeps
- Say what a proof from afar is good for
- Judge the risk of changed or false hardware

## A root for trust

If every part checks the next one, who checks the first? Nobody. It simply has to be right. This is called a **root of trust**.

## What the chip does

Most computers have a **TPM**. Phones have something similar, with other names. It can do three things:

1. **Keep keys** that never come out. You may use them, but not copy them.
2. **Measure.** At the start, each part puts the hash of the next one into the chip. The row of values can't be turned back without a restart.
3. **Bind.** A key is only handed out if the measurements are the expected ones. This is how a disk opens by itself in your laptop, and stays closed in another one.

## Proof from afar

The chip can **sign** its measurements. A server then sees what a computer really started, before it lets it into the network or gives it a secret. This is called attestation.

But note what is proven: *this* was started. Not that it is free of mistakes, and not what happened an hour later.

## Attacks on the hardware

- **Listening between chip and processor.** On some laptops, the key travels over a line that can be tapped, if the disk opens without any input. A PIN at the start helps.
- **False or changed parts.** They are rare, but costly: a cheap network card with a copied chip, a device that was opened on the way.
- **A strange device at the plug:** something that looks like a stick and types like a keyboard.

## What helps

- Buy from the maker or known dealers, especially for important devices. A bargain has a reason.
- Laptops of people at special risk get a PIN for the disk.
- Block unknown devices at the USB port, or allow only certain kinds.
- Keep the recovery keys in a safe place that isn't the laptop.

## What red does

Leaves sticks lying around, plugs a small box behind a printer, or gives away "free" charging cables. In a test, this needs clear permission, and a list so that every device is collected again afterwards.

## What blue sees

A new device in the network without an owner. A second keyboard on a computer that has one already. A laptop that asks for its recovery key, although nobody changed anything. The last one can be harmless, for example after an update, or the trace of an attempt.

## Practice

Find out whether your computer has a TPM and whether your disk is encrypted. Where is your recovery key? Write down who could open your laptop if they stole it tonight.

## Check yourself

**What does a signed report of the measurements prove?**

- [ ] That the computer has no weaknesses
- [x] Which parts were started
- [ ] That the right person is using it

It compares the start with what was expected. Everything after that needs other checks.

**Why does a stolen laptop ask for the recovery key when it is started from a stick?**

- [x] The measurements differ, so the chip keeps the key
- [ ] The battery was empty
- [ ] The stick is broken

The key is bound to the usual way of starting. That is exactly what it is for.

**You find a USB stick in front of the company. What do you do?**

- [ ] Look whom it belongs to
- [ ] Try it on an old computer
- [x] Hand it to the security team without plugging it in

It may pretend to be a keyboard and type within a second. Curiosity is what the attacker counts on.
