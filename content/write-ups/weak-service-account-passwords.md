---
title: "Service accounts have passwords that can be cracked"
severity: high
technique: T1558.003
sources:
  - name: "MITRE ATT&CK T1558.003: Kerberoasting"
    url: https://attack.mitre.org/techniques/T1558/003/
  - name: "CWE-521: Weak Password Requirements"
    url: https://cwe.mitre.org/data/definitions/521.html
---

## What is wrong

Service accounts with a service name (SPN) have short or old passwords. Everyone in the domain may ask for a ticket that is encrypted with such a password.

## What can happen

An attacker with any account collects these tickets and tries passwords on a computer of their own, where nobody can notice it. Service accounts often have high rights.

## How to fix it

- Use group managed service accounts, which have long passwords that change by themselves.
- Where that isn't possible, set a random password of at least 25 characters.
- Take away rights that the service doesn't need, and allow only AES encryption.
