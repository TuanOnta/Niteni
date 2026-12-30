---
title: "Resetting a password is too easy"
severity: high
technique: T1098
sources:
  - name: "CWE-640: Weak Password Recovery Mechanism for Forgotten Password"
    url: https://cwe.mitre.org/data/definitions/640.html
  - name: "OWASP: Forgot Password"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
---

## What is wrong

The reset for forgotten passwords can be abused. For example, its link can be guessed, works more than once, never expires, or security questions are enough.

## What can happen

An attacker can take over any account without knowing its password.

## How to fix it

- Send a long random link to the known email address. Let it work once, and for less than an hour.
- Tell the owner whenever a password was changed.
- End all open sessions after a reset.
