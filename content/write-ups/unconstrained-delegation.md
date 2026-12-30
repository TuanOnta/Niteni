---
title: "Servers may act as anyone who connects to them"
severity: high
technique: T1558
sources:
  - name: "MITRE ATT&CK T1558: Steal or Forge Kerberos Tickets"
    url: https://attack.mitre.org/techniques/T1558/
  - name: "MITRE ATT&CK T1187: Forced Authentication"
    url: https://attack.mitre.org/techniques/T1187/
---

## What is wrong

Some servers are trusted for unconstrained delegation. When someone connects to them, the server keeps a ticket with which it can act as that person everywhere.

## What can happen

Whoever controls such a server collects the tickets of everyone who connects, and can also make a domain controller connect to it. That can lead to control over the whole domain.

## How to fix it

- Change these servers to constrained or resource-based delegation, only for the services they need.
- Mark important accounts as *sensitive and cannot be delegated*, or add them to Protected Users.
- Treat the remaining servers like domain controllers.
