---
title: "The website doesn't insist on HTTPS"
severity: low
technique: T1557
sources:
  - name: "RFC 6797: HTTP Strict Transport Security"
    url: https://www.rfc-editor.org/info/rfc6797
  - name: "OWASP: HTTP Strict Transport Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html
---

## What is wrong

The website works over HTTP, or it doesn't send the `Strict-Transport-Security` header. A browser may then start with an unencrypted connection.

## What can happen

On a shared network, someone can keep a visitor on the unencrypted version of the site, and read or change everything in it.

## How to fix it

- Send visitors from HTTP to HTTPS on every address.
- Add `Strict-Transport-Security: max-age=31536000; includeSubDomains`. Begin with a short time, and raise it once every subdomain works over HTTPS.
