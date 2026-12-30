---
title: "Logs contain passwords or personal data"
severity: medium
technique: T1552.001
sources:
  - name: "CWE-532: Insertion of Sensitive Information into Log File"
    url: https://cwe.mitre.org/data/definitions/532.html
  - name: "OWASP: Logging"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
---

## What is wrong

The application writes sensitive values into its log, such as passwords, tokens or data about customers.

## What can happen

Many people and systems can read logs, and logs are kept for a long time. A stolen log becomes a list of ways in.

## How to fix it

- Hide sensitive values before they are written.
- Change the secrets that are in the logs, and delete the entries where that is allowed.
- Check the logs of test systems and of suppliers too.
