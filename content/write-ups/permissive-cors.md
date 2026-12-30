---
title: "Every website may read the answers of this API"
severity: medium
sources:
  - name: "CWE-942: Permissive Cross-domain Policy with Untrusted Domains"
    url: https://cwe.mitre.org/data/definitions/942.html
  - name: "OWASP: CORS Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html
---

## What is wrong

The API answers with the origin of whoever asks in `Access-Control-Allow-Origin`, and also allows cookies. So every website is allowed to read its answers.

## What can happen

When a signed-in user opens a hostile page, that page can read their data from the API.

## How to fix it

- Answer only to a fixed list of your own origins, and compare the whole name.
- Allow cookies only where they are needed.
- Never trust the origin `null`.
