---
title: "Some accounts don't need Kerberos pre-authentication"
severity: medium
technique: T1558.004
sources:
  - name: "MITRE ATT&CK T1558.004: AS-REP Roasting"
    url: https://attack.mitre.org/techniques/T1558/004/
---

## What is wrong

For some accounts, the option *Do not require Kerberos preauthentication* is on. The domain then gives everyone data that is encrypted with the password of that account.

## What can happen

An attacker doesn't even need an account to ask for it, only a user name. They can then try passwords without being noticed.

## How to fix it

- Turn the option off for every account. Hardly any modern system needs it.
- Change the passwords of these accounts.
- Alert when somebody turns it on again.
