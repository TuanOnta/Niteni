---
title: "Storage in the cloud is open to everyone"
severity: critical
technique: T1530
sources:
  - name: "CWE-732: Incorrect Permission Assignment for Critical Resource"
    url: https://cwe.mitre.org/data/definitions/732.html
  - name: "MITRE ATT&CK T1530: Data from Cloud Storage"
    url: https://attack.mitre.org/techniques/T1530/
---

## What is wrong

A storage bucket can be read by everyone on the internet, without signing in.

## What can happen

Such storage is found by programs that try names all day. Everything in it has to be treated as copied. If it can also be written, someone can replace files.

## How to fix it

- Block public access for the whole account, not just for this bucket.
- Look in the access log what was downloaded, and by whom.
- Use links that expire for files that really have to be shared.
