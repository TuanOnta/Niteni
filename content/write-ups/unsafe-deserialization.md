---
title: "Data from users can create objects in the program"
severity: critical
technique: T1190
sources:
  - name: "CWE-502: Deserialization of Untrusted Data"
    url: https://cwe.mitre.org/data/definitions/502.html
  - name: "OWASP: Deserialization"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html
---

## What is wrong

The application turns data from a request directly into objects, with a format that can also contain code or types, such as Java serialization, Python pickle or PHP `unserialize`.

## What can happen

An attacker can send data that runs commands while it is being read. No sign-in is needed if the place is public.

## How to fix it

- Use a plain data format such as JSON, with a fixed structure.
- If that isn't possible, sign the data and check the signature before reading it.
- Allow only a short list of types.
