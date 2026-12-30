---
title: "Nothing slows down password guessing"
severity: medium
technique: T1110
sources:
  - name: "CWE-307: Improper Restriction of Excessive Authentication Attempts"
    url: https://cwe.mitre.org/data/definitions/307.html
  - name: "OWASP: Authentication"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
---

## What is wrong

The sign-in accepts any number of wrong passwords, without a delay, a limit or an alert.

## What can happen

A program can try thousands of passwords, or one common password on every account. Sooner or later one fits.

## How to fix it

- Slow down after a few wrong tries, for the account and for the address.
- Alert when many accounts fail from the same place.
- Add a second factor, so that a guessed password isn't enough.
