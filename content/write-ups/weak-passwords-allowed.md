---
title: "Short and common passwords are allowed"
severity: medium
technique: T1110
sources:
  - name: "NIST SP 800-63B-4"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
  - name: "CWE-521: Weak Password Requirements"
    url: https://cwe.mitre.org/data/definitions/521.html
---

## What is wrong

The system accepts passwords that are short or that stand in every list of common passwords.

## What can happen

Attackers try such lists first. Among a few hundred accounts, there is nearly always one with a password from them.

## How to fix it

- Require a good length. NIST asks for at least 15 characters when the password is the only protection.
- Refuse passwords that are known from leaks.
- Drop rules about special characters and regular changes, because they lead to `Summer2026!`.
