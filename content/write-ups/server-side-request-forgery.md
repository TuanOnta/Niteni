---
title: "The server opens any address it is given"
severity: high
technique: T1190
sources:
  - name: "CWE-918: Server-Side Request Forgery (SSRF)"
    url: https://cwe.mitre.org/data/definitions/918.html
  - name: "OWASP: Server Side Request Forgery Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
---

## What is wrong

The application loads an address that a user can choose, for example for a picture or a webhook. It doesn't check where that address leads. This is called SSRF.

## What can happen

An attacker can reach systems that only the server can see. In the cloud, that includes the address that hands out the keys of the server.

## How to fix it

- Allow only a fixed list of targets, if possible.
- Otherwise refuse internal addresses, after the name was looked up, and don't follow redirects.
- Block traffic from this server to the internal network, and require IMDSv2 in AWS.
