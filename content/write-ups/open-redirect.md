---
title: "A link of this website can lead anywhere"
severity: low
technique: T1566.002
sources:
  - name: "CWE-601: URL Redirection to Untrusted Site ('Open Redirect')"
    url: https://cwe.mitre.org/data/definitions/601.html
  - name: "OWASP: Unvalidated Redirects and Forwards"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
---

## What is wrong

The website sends visitors on to an address that stands in the link, without checking it.

## What can happen

A link in a phishing message begins with your own trusted name, and still ends on the page of the attacker. It can also be used to steal sign-in tokens.

## How to fix it

- Allow only addresses of your own website, or a fixed list.
- Use a short name in the link instead of a full address.
- Show a page in between when people leave your website.
