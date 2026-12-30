---
title: "An admin page can be reached from the internet"
severity: high
technique: T1133
sources:
  - name: "CWE-284: Improper Access Control"
    url: https://cwe.mitre.org/data/definitions/284.html
  - name: "MITRE ATT&CK T1133: External Remote Services"
    url: https://attack.mitre.org/techniques/T1133/
---

## What is wrong

The page where administrators sign in is open to everyone on the internet.

## What can happen

Attackers can try passwords, and use a vulnerability in the page on the day it becomes known. Pages like this often control everything behind them.

## How to fix it

- Allow the page only from the management network or through a VPN.
- Require a second factor.
- Install updates for this product first when they come out.
