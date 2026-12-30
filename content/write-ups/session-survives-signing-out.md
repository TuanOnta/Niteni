---
title: "Signing out doesn't end the session"
severity: medium
technique: T1550.004
sources:
  - name: "CWE-613: Insufficient Session Expiration"
    url: https://cwe.mitre.org/data/definitions/613.html
  - name: "OWASP: Session Management"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
---

## What is wrong

After signing out, or after a new password, the old session cookie or token still works.

## What can happen

Whoever has stolen a session keeps it, even after the owner has done everything right.

## How to fix it

- Delete the session on the server when someone signs out.
- End every session when the password changes or the account is locked.
- Give tokens a short life, and keep a way to take them back.
