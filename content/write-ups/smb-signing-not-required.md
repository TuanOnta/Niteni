---
title: "Windows file sharing doesn't require signatures"
severity: medium
technique: T1557.001
sources:
  - name: "MITRE ATT&CK T1557.001: Name Resolution Poisoning and SMB Relay"
    url: https://attack.mitre.org/techniques/T1557/001/
  - name: "CWE-345: Insufficient Verification of Data Authenticity"
    url: https://cwe.mitre.org/data/definitions/345.html
---

## What is wrong

Servers accept SMB connections without a signature. A signature proves that a message really comes from the computer that is signed in.

## What can happen

An attacker inside the network can catch a sign-in from one computer and pass it on to another. They are then signed in there as that person, without ever knowing the password.

## How to fix it

- Require SMB signing on servers and on clients, with a group policy.
- Look for old devices that can't do it, and replace them or put them in a network of their own.
- Turn LLMNR and NetBIOS off too, because attackers use them to catch the sign-ins.
