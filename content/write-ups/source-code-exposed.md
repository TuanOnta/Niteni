---
title: "The history of the source code can be downloaded"
severity: high
technique: T1594
sources:
  - name: "CWE-527: Exposure of Version-Control Repository to an Unauthorized Control Sphere"
    url: https://cwe.mitre.org/data/definitions/527.html
---

## What is wrong

The folder `.git` is on the web server and can be opened by everyone. It contains the whole source code with every earlier version.

## What can happen

An attacker reads the code, looks for mistakes at leisure, and searches old versions for passwords.

## How to fix it

- Remove the folder from the server, and block names that begin with a dot.
- Release only the built files, not the working folder.
- Change every key and password that was ever in the code.
