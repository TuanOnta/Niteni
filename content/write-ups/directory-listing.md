---
title: "The web server lists its files"
severity: low
technique: T1594
sources:
  - name: "CWE-548: Exposure of Information Through Directory Listing"
    url: https://cwe.mitre.org/data/definitions/548.html
---

## What is wrong

For folders without a start page, the web server shows a list of every file in them.

## What can happen

Visitors can find files that were never meant for them, such as backups, exports or old versions.

## How to fix it

- Switch the listing off for the whole server.
- Go through the files that were visible, and remove those that don't belong there.
- Look in the log whether someone downloaded them.
