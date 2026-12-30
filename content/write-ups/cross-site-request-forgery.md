---
title: "Other websites can act in the name of a user"
severity: medium
sources:
  - name: "CWE-352: Cross-Site Request Forgery (CSRF)"
    url: https://cwe.mitre.org/data/definitions/352.html
  - name: "OWASP: Cross-Site Request Forgery Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
---

## What is wrong

The application can't tell whether a request comes from its own page. Another website can send one, and the browser adds the session cookie by itself. This is called CSRF.

## What can happen

When a signed-in user opens a hostile page, it can change their email address or start a payment without them noticing.

## How to fix it

- Use the CSRF protection of the framework for every request that changes something.
- Set session cookies to `SameSite=Lax` or `Strict`.
- Ask for the password again before important changes.
