---
title: "Text from users can run as code in the browser"
severity: high
technique: T1189
sources:
  - name: "CWE-79: Improper Neutralization of Input During Web Page Generation ('Cross-site Scripting')"
    url: https://cwe.mitre.org/data/definitions/79.html
  - name: "OWASP: Cross Site Scripting Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
---

## What is wrong

The page shows what someone typed without encoding it. A script in that text then runs in the browser of everyone who opens the page. This is called cross-site scripting, or XSS.

## What can happen

The script can do everything that the visitor can do on this website: read their data, change their settings, or show a false sign-in form.

## How to fix it

- Let the framework encode everything that is shown, and never switch that off.
- Clean HTML with a known library when users really have to write it.
- Add a content security policy as a second line of defence.
