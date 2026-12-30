---
title: "Text from users becomes part of a system command"
severity: critical
technique: T1059
sources:
  - name: "CWE-77: Improper Neutralization of Special Elements used in a Command ('Command Injection')"
    url: https://cwe.mitre.org/data/definitions/77.html
  - name: "OWASP: OS Command Injection Defense"
    url: https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
---

## What is wrong

The application calls a program of the operating system, and puts text from a user into the command line.

## What can happen

With signs such as `;` or `&&`, an attacker adds commands of their own. They run with the rights of the application.

## How to fix it

- Use a library instead of calling a program.
- If a program is needed, pass every value as a separate argument, without a shell.
- Allow only values from a known list.
