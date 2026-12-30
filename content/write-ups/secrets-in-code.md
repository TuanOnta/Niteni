---
title: "Passwords or keys are in the source code"
severity: high
technique: T1552.001
sources:
  - name: "CWE-798: Use of Hard-coded Credentials"
    url: https://cwe.mitre.org/data/definitions/798.html
  - name: "OWASP: Secrets Management"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
---

## What is wrong

The source code contains a password, a key or a token. It also stays in the older versions after it was removed.

## What can happen

Everyone who can read the code can use it. Code is copied to many places: laptops, build servers, suppliers, and sometimes the internet.

## How to fix it

- Change the secret first. Removing it from the code isn't enough.
- Keep secrets in a secrets manager, and give them to the program when it starts.
- Let a scanner check every change for secrets before it is accepted.
