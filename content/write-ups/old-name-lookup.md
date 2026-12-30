---
title: "Computers ask the whole network for names"
severity: medium
technique: T1557.001
sources:
  - name: "MITRE ATT&CK T1557.001: Name Resolution Poisoning and SMB Relay"
    url: https://attack.mitre.org/techniques/T1557/001/
---

## What is wrong

When DNS doesn't know a name, Windows computers ask everyone nearby with LLMNR or NetBIOS. Any computer may answer.

## What can happen

An attacker answers "that's me". The computer then tries to sign in there, and the attacker receives a password hash. It can be cracked, or passed on to another server.

## How to fix it

- Turn off LLMNR with the group policy *Turn off multicast name resolution*.
- Turn off NetBIOS over TCP/IP on every network card, for example through DHCP.
- Require SMB signing, so that a caught sign-in can't be passed on.
