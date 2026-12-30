---
title: "The database answers everyone"
severity: critical
technique: T1190
sources:
  - name: "CWE-306: Missing Authentication for Critical Function"
    url: https://cwe.mitre.org/data/definitions/306.html
  - name: "OWASP: Database Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html
---

## What is wrong

The database can be reached from the network, and it asks for no password or accepts an empty one.

## What can happen

Anyone who can reach the port can read, change or delete all data. Databases like this are often found, copied and wiped within days.

## How to fix it

- Turn on authentication, and give each application an account of its own.
- Let the database listen only on the network of the application.
- Look in the log for unknown addresses. If there are any, treat it as an incident.
