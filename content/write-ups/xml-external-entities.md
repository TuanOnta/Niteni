---
title: "XML files can make the server read other files"
severity: high
technique: T1190
sources:
  - name: "CWE-611: Improper Restriction of XML External Entity Reference"
    url: https://cwe.mitre.org/data/definitions/611.html
  - name: "OWASP: XML External Entity Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
---

## What is wrong

The XML reader follows references to other files and addresses, called external entities. A file from a user can contain them.

## What can happen

An attacker can read files from the server, reach internal systems, or make the server run out of memory.

## How to fix it

- Switch off DTDs and external entities in the XML reader.
- Update the library, because newer versions often do this by default.
- Use JSON where XML isn't needed.
