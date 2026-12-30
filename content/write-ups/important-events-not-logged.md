---
title: "Important events are not logged"
severity: medium
sources:
  - name: "CWE-778: Insufficient Logging"
    url: https://cwe.mitre.org/data/definitions/778.html
  - name: "OWASP: Logging"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
---

## What is wrong

The system doesn't record who signed in, who changed rights or who read sensitive data. Or the records are deleted after a few days.

## What can happen

After an incident, nobody can say what happened or which data is affected. The law may then require you to assume the worst.

## How to fix it

- Record sign-ins, changes of rights, and access to sensitive data, with time and account.
- Send the logs to another system at once, where an attacker can't delete them.
- Keep them for at least a year, unless a rule says otherwise.
