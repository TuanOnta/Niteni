---
title: "Ordinary users can use functions for administrators"
severity: high
technique: T1190
sources:
  - name: "CWE-862: Missing Authorization"
    url: https://cwe.mitre.org/data/definitions/862.html
  - name: "OWASP: Authorization"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
---

## What is wrong

The application only hides the buttons for administrators. The functions behind them work for everyone who knows the address.

## What can happen

An ordinary user can add accounts, change rights or read everything.

## How to fix it

- Check the role on the server, for every function.
- Refuse by default. A new function is closed until someone allows it.
- Test every function of an administrator with an ordinary account.
