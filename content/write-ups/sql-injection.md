---
title: "Text from users becomes part of a database command"
severity: critical
technique: T1190
sources:
  - name: "CWE-89: Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')"
    url: https://cwe.mitre.org/data/definitions/89.html
  - name: "OWASP: SQL Injection Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
---

## What is wrong

The application builds SQL commands by joining text. What someone types into a field can therefore change the command itself. This is called SQL injection.

## What can happen

An attacker can read, change or delete everything in the database, sign in without a password, and sometimes take over the server.

## How to fix it

- Use prepared statements with parameters everywhere. Then text always stays text.
- Give the application a database account with only the rights it needs.
- Search the code for other places where SQL is joined from text.
