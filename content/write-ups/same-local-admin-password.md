---
title: "The local administrator password is the same everywhere"
severity: high
technique: T1078.003
sources:
  - name: "Microsoft: Windows LAPS overview"
    url: https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
  - name: "MITRE ATT&CK T1078.003: Local Accounts"
    url: https://attack.mitre.org/techniques/T1078/003/
---

## What is wrong

Many computers were set up from the same image, so they share one password for the local administrator.

## What can happen

Whoever takes over one computer can read the password hash from it, and use it on all the others. This is how one infected laptop becomes a hundred.

## How to fix it

- Give every computer its own password, and change it regularly. Windows LAPS does this automatically.
- Forbid local accounts to sign in over the network.
- Change the shared password everywhere, because it has to be treated as known.
