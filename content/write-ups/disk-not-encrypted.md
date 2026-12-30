---
title: "Laptops or backups are not encrypted"
severity: medium
technique: T1005
sources:
  - name: "CWE-311: Missing Encryption of Sensitive Data"
    url: https://cwe.mitre.org/data/definitions/311.html
  - name: "OWASP: Cryptographic Storage"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
---

## What is wrong

The disk of this device, or the copy of the data, can be read by anyone who holds it.

## What can happen

A stolen laptop or a lost disk becomes a data breach. The password for signing in doesn't help, because the disk can be read in another computer.

## How to fix it

- Turn on the encryption of the system, such as BitLocker, FileVault or LUKS.
- Encrypt backups before they leave the building.
- Keep the recovery keys in a safe place that isn't the device itself.
