---
title: "Too many people are administrators"
severity: high
technique: T1078.002
sources:
  - name: "CWE-269: Improper Privilege Management"
    url: https://cwe.mitre.org/data/definitions/269.html
  - name: "MITRE ATT&CK T1078.002: Domain Accounts"
    url: https://attack.mitre.org/techniques/T1078/002/
---

## What is wrong

Many accounts have the highest rights, such as Domain Admin. Some are used for daily work, or belong to people who don't need them any more.

## What can happen

Each of these accounts is a way to take over everything. The more there are, the easier it is to steal one, and the harder it is to notice.

## How to fix it

- Make a list, and take the rights away from everyone who can't say why they need them.
- Give administrators a second account, only for this work, and only on protected computers.
- Check the list every three months.
