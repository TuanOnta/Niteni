---
title: "The application uses a library with a known vulnerability"
severity: medium
technique: T1190
sources:
  - name: "CWE-1395: Dependency on Vulnerable Third-Party Component"
    url: https://cwe.mitre.org/data/definitions/1395.html
  - name: "OWASP: Vulnerable Dependency Management"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html
---

## What is wrong

One of the libraries inside the application is an old version with a public vulnerability.

## What can happen

Whether it can be used depends on how the application uses the library. If it can, the application is as open as if the mistake were in its own code.

## How to fix it

- Update the library, and test the application.
- Find out whether the affected part is used at all, and write the answer down.
- Let a tool check the list of libraries with every build.
