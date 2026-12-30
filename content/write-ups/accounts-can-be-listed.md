---
title: "The website reveals which accounts exist"
severity: low
technique: T1589
sources:
  - name: "CWE-204: Observable Response Discrepancy"
    url: https://cwe.mitre.org/data/definitions/204.html
  - name: "OWASP: Authentication"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
---

## What is wrong

The answer is different for a known and an unknown account, for example "wrong password" and "unknown user". Sometimes only the time it takes is different.

## What can happen

An attacker can make a list of real accounts, and then guess passwords or send phishing only to them.

## How to fix it

- Give the same answer in the same time, for example "The user name or password is wrong".
- Check the pages for signing up and for forgotten passwords too.
- Limit how many tries one address gets.
