---
title: "The API has no limits"
severity: medium
technique: T1499
sources:
  - name: "CWE-770: Allocation of Resources Without Limits or Throttling"
    url: https://cwe.mitre.org/data/definitions/770.html
  - name: "OWASP: Denial of Service"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html
---

## What is wrong

The API answers any number of requests, and gives any amount of data at once.

## What can happen

One client can slow the service down for everyone, copy the whole data, or cause high costs in the cloud.

## How to fix it

- Limit the number of requests for each account and each address.
- Give long lists in pages, with a largest size.
- Set a time limit for every request, and alert on unusual use.
