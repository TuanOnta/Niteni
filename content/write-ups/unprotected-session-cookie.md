---
title: "The session cookie lacks its protections"
severity: low
technique: T1539
sources:
  - name: "CWE-1004: Sensitive Cookie Without 'HttpOnly' Flag"
    url: https://cwe.mitre.org/data/definitions/1004.html
  - name: "OWASP: Session Management"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
---

## What is wrong

The session cookie is set without `Secure`, `HttpOnly` or `SameSite`.

## What can happen

Without `HttpOnly`, a script on the page can read the cookie. Without `Secure`, it can travel over an unencrypted connection. Whoever has it is signed in as that person.

## How to fix it

- Set `Secure`, `HttpOnly` and `SameSite=Lax` on every session cookie.
- Give it a name that begins with `__Host-`, so that browsers insist on this.
- Check other cookies that contain something sensitive.
