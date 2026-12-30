---
title: "Changing a number shows someone else's data"
severity: high
technique: T1190
sources:
  - name: "CWE-639: Authorization Bypass Through User-Controlled Key"
    url: https://cwe.mitre.org/data/definitions/639.html
  - name: "OWASP: Insecure Direct Object Reference Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
---

## What is wrong

The application checks that someone is signed in, but not whether a record belongs to them. When the number in the address is changed, the data of another person appears. This is called IDOR.

## What can happen

With a small script, an attacker can copy the records of everyone, one number after the other.

## How to fix it

- Check on the server, for every request, whether this person may use this record.
- Do it in one central place, so that it can't be forgotten.
- Add tests that try it with a second account.
