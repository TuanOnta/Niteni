---
title: "Passwords are in files that many people can read"
severity: high
technique: T1552.001
sources:
  - name: "CWE-552: Files or Directories Accessible to External Parties"
    url: https://cwe.mitre.org/data/definitions/552.html
  - name: "MITRE ATT&CK T1552.001: Credentials In Files"
    url: https://attack.mitre.org/techniques/T1552/001/
---

## What is wrong

Files on a shared folder contain passwords, for example in scripts, settings or a spreadsheet.

## What can happen

Attackers search shared folders for the word "password" as soon as they have any account. They often find administrators' passwords this way.

## How to fix it

- Change these passwords, then remove them from the files.
- Move them to a password manager for the team.
- Give the folder only to those who need it, and search it regularly.
