---
title: "A default password still works"
severity: critical
technique: T1078.001
sources:
  - name: "CWE-1393: Use of Default Password"
    url: https://cwe.mitre.org/data/definitions/1393.html
  - name: "MITRE ATT&CK T1078.001: Default Accounts"
    url: https://attack.mitre.org/techniques/T1078/001/
---

## What is wrong

The product still accepts the user name and password that it was delivered with. They are printed in the manual, and easy to find on the internet.

## What can happen

Anyone who can reach the sign-in page has full control within a minute.

## How to fix it

- Change the password now, and check the log for sign-ins that nobody can explain.
- Look for other devices of the same kind.
- Make changing it a step in the checklist for new devices.
