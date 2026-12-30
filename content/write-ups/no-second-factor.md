---
title: "A password alone is enough to sign in"
severity: high
technique: T1078
sources:
  - name: "CWE-308: Use of Single-factor Authentication"
    url: https://cwe.mitre.org/data/definitions/308.html
  - name: "OWASP: Multifactor Authentication"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
---

## What is wrong

This service can be reached from outside and asks only for a user name and a password.

## What can happen

One password from phishing, from a leak or from a guess is enough to get in. The sign-in looks normal, so nobody notices it.

## How to fix it

- Turn on a second factor for everyone, and begin with administrators and remote access.
- Prefer passkeys or security keys, because phishing can't steal them.
- Turn off old protocols that can't ask for a second factor.
