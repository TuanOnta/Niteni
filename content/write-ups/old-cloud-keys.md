---
title: "Cloud keys never expire"
severity: medium
technique: T1078.004
sources:
  - name: "CWE-672: Operation on a Resource after Expiration or Release"
    url: https://cwe.mitre.org/data/definitions/672.html
  - name: "OWASP: Cloud Secrets Management"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cloud_Secrets_Management_Cheat_Sheet.html
---

## What is wrong

There are access keys that were made long ago and still work. Nobody is sure where they are used.

## What can happen

Keys like this turn up in old scripts, on laptops and in public code. They work from anywhere, and without a second factor.

## How to fix it

- Find out when each key was last used. Switch off the unused ones first, and delete them later.
- Use roles and short-lived keys instead.
- Alert when a key is used from an unusual place.
