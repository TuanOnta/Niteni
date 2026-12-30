---
title: "A cloud account may do everything"
severity: high
technique: T1078.004
sources:
  - name: "CWE-250: Execution with Unnecessary Privileges"
    url: https://cwe.mitre.org/data/definitions/250.html
  - name: "MITRE ATT&CK T1078.004: Cloud Accounts"
    url: https://attack.mitre.org/techniques/T1078/004/
---

## What is wrong

This account or role has rights such as `*` on everything, although it needs only a few.

## What can happen

Whoever takes over the program or the key controls the whole cloud account, with all data and all costs.

## How to fix it

- Look at what the role has really used in the last 90 days, and allow only that.
- Separate production and testing into accounts of their own.
- Set limits that even an administrator can't pass, such as service control policies.
