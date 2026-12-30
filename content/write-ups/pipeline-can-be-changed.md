---
title: "Too many people can change what is released"
severity: high
technique: T1195.002
sources:
  - name: "OWASP: CI CD Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html
  - name: "MITRE ATT&CK T1195.002: Compromise Software Supply Chain"
    url: https://attack.mitre.org/techniques/T1195/002/
---

## What is wrong

People or systems can change the build or the release without a second person looking at it.

## What can happen

One stolen account is enough to put code of an attacker into the product. It then reaches every customer as an official update.

## How to fix it

- Protect the main branch: every change needs a review.
- Keep the keys for releasing out of reach of ordinary builds.
- Use fixed versions of build steps, and sign what is released.
