---
title: "Error pages show how the application is built"
severity: low
sources:
  - name: "CWE-209: Generation of Error Message Containing Sensitive Information"
    url: https://cwe.mitre.org/data/definitions/209.html
  - name: "OWASP: Error Handling"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
---

## What is wrong

When something goes wrong, the page shows technical details, such as file names, database commands or versions.

## What can happen

The details make other attacks easier. Sometimes they even contain keys or passwords.

## How to fix it

- Show a short message with a number, and write the details only into the log.
- Switch off the debug mode in production.
- Try it: open an unknown page, and send a wrong value to a form.
