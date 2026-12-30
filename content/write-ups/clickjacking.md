---
title: "Other websites can show this page in a frame"
severity: low
sources:
  - name: "CWE-1021: Improper Restriction of Rendered UI Layers or Frames"
    url: https://cwe.mitre.org/data/definitions/1021.html
  - name: "OWASP: Clickjacking Defense"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html
---

## What is wrong

The page can be placed inside another website, and made invisible there.

## What can happen

A visitor believes they click on a harmless button, but they click on a button of your page behind it. This is called clickjacking.

## How to fix it

- Send `Content-Security-Policy: frame-ancestors 'none'`, or `'self'` if you use frames yourself.
- Ask for confirmation before important actions.
