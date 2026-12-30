---
title: "Every computer can reach every server"
severity: medium
technique: T1021
sources:
  - name: "OWASP: Network Segmentation"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html
  - name: "MITRE ATT&CK T1021: Remote Services"
    url: https://attack.mitre.org/techniques/T1021/
---

## What is wrong

The network has no borders inside it. An ordinary workstation can reach management ports, databases and backup systems directly.

## What can happen

One infected laptop is enough to try every server. Ransomware spreads quickly in networks like this.

## How to fix it

- Put users, servers, management and backups in networks of their own.
- Block everything between them, and then allow only what is needed.
- Reach management ports only through a jump host with a second factor.
