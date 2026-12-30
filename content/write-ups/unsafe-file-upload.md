---
title: "Any kind of file can be uploaded"
severity: high
technique: T1505.003
sources:
  - name: "CWE-434: Unrestricted Upload of File with Dangerous Type"
    url: https://cwe.mitre.org/data/definitions/434.html
  - name: "OWASP: File Upload"
    url: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
---

## What is wrong

The upload doesn't check what kind of file it receives, or it checks only the name. The file is saved where the web server can open it.

## What can happen

An attacker uploads a small program and opens it in the browser. The server then runs their commands. This is called a web shell.

## How to fix it

- Allow only the kinds of files that are needed, and check their content.
- Save files outside the web folder, under a new random name.
- Never let the server run anything from that place.
