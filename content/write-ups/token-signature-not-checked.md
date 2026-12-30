---
title: "The application accepts changed tokens"
severity: critical
technique: T1606
sources:
  - name: "CWE-347: Improper Verification of Cryptographic Signature"
    url: https://cwe.mitre.org/data/definitions/347.html
  - name: "OWASP: JSON Web Token"
    url: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html
---

## What is wrong

The application doesn't check the signature of a JSON Web Token properly. For example, it accepts the algorithm `none`, or its key can be guessed.

## What can happen

An attacker writes a token with another user name or with the role of an administrator, and the application believes it.

## How to fix it

- Decide on the server which algorithm is allowed, and refuse all others.
- Use a long random key, and keep it in a secrets manager.
- Check who issued the token, whom it is for, and when it expires.
