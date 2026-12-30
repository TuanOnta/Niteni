---
title: "SNMP uses the default community string"
severity: medium
technique: T1602.001
sources:
  - name: "CWE-1392: Use of Default Credentials"
    url: https://cwe.mitre.org/data/definitions/1392.html
  - name: "MITRE ATT&CK T1602.001: SNMP (MIB Dump)"
    url: https://attack.mitre.org/techniques/T1602/001/
---

## What is wrong

The device answers to the community string `public` or `private`. In SNMP version 1 and 2, this string is the only password, and it is sent unencrypted.

## What can happen

Anyone in the network can read how the device is set up, with addresses, routes and versions. With the string for writing, they can change it.

## How to fix it

- Use SNMP version 3 with authentication and encryption.
- If that isn't possible, choose a long random string, allow only reading, and answer only to the monitoring server.
- Turn SNMP off where nobody uses it.
