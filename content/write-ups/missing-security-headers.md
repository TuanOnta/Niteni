---
title: "Protections of the browser are not switched on"
severity: low
sources:
  - name: "CWE-693: Protection Mechanism Failure"
    url: https://cwe.mitre.org/data/definitions/693.html
  - name: "OWASP: HTTP Headers"
    url: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
---

## What is wrong

The answers lack headers that switch on protections in the browser, such as `Content-Security-Policy` and `X-Content-Type-Options`.

## What can happen

This is no hole on its own. But when there is another mistake, such as a script in a comment, nothing limits the damage.

## How to fix it

- Add `X-Content-Type-Options: nosniff` and a `Referrer-Policy`.
- Add a content security policy. Begin in report mode, and allow scripts only from your own website.
- Set the headers in one place, for all pages.
