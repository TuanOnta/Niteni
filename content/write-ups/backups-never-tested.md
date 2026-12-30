---
title: "Nobody knows whether the backups work"
severity: medium
technique: T1490
sources:
  - name: "MITRE ATT&CK T1490: Inhibit System Recovery"
    url: https://attack.mitre.org/techniques/T1490/
---

## What is wrong

Backups are made, but they were never restored as a test. Or they can be deleted with the same accounts that run the servers.

## What can happen

In an emergency, it turns out that something is missing or that it takes weeks. Ransomware looks for backups first, and deletes the ones it can reach.

## How to fix it

- Restore one important system every three months, and write down how long it takes.
- Keep one copy that nobody can change or delete, not even an administrator.
- Use accounts for backups that have no other rights.
