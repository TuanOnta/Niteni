---
title: "The software gets no more updates"
severity: high
technique: T1210
sources:
  - name: "CWE-1104: Use of Unmaintained Third Party Components"
    url: https://cwe.mitre.org/data/definitions/1104.html
  - name: "OWASP: Legacy Application Management"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Legacy_Application_Management_Cheat_Sheet.html
---

## What is wrong

The maker no longer releases security updates for this version. New vulnerabilities stay open forever.

## What can happen

With every month, there are more known ways in. When something happens, there is no quick fix.

## How to fix it

- Plan the change to a supported version, with a date and an owner.
- Until then, put the system in a network of its own, and allow only what it needs.
- Keep a list of end dates for all important software.
