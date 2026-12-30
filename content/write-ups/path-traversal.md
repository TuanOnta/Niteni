---
title: "Files outside the intended folder can be read"
severity: high
technique: T1190
sources:
  - name: "CWE-22: Improper Limitation of a Pathname to a Restricted Directory ('Path Traversal')"
    url: https://cwe.mitre.org/data/definitions/22.html
  - name: "OWASP: Path Traversal Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html
---

## What is wrong

The application uses a file name from the request without checking it. With `../` in it, the name leads to other folders.

## What can happen

An attacker can read settings, keys and source code, and with uploads sometimes also overwrite files.

## How to fix it

- Don't use names from users. Give files a number, and look up the name on the server.
- Otherwise work out the full path first, and refuse it when it lies outside the intended folder.
- Let the application run with an account that can read only its own files.
