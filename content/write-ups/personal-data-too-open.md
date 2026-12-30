---
title: "Personal data can be read by people who don't need it"
severity: high
technique: T1213
sources:
  - name: "CWE-359: Exposure of Private Personal Information to an Unauthorized Actor"
    url: https://cwe.mitre.org/data/definitions/359.html
  - name: "OWASP: User Privacy Protection"
    url: https://cheatsheetseries.owasp.org/cheatsheets/User_Privacy_Protection_Cheat_Sheet.html
---

## What is wrong

Data about people can be opened by many who don't need it for their work.

## What can happen

The data can be misused or lost, and the law may require you to report it. For the people concerned, the harm can't be undone.

## How to fix it

- Take the access away from everyone who doesn't need it.
- Look in the log who has opened the data.
- Tell the person who is responsible for data protection today, because deadlines may already be running.
