---
title: "Remote access is open to the internet"
severity: high
technique: T1133
sources:
  - name: "MITRE ATT&CK T1133: External Remote Services"
    url: https://attack.mitre.org/techniques/T1133/
  - name: "OWASP: SSH Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/SSH_Security_Cheat_Sheet.html
---

## What is wrong

A service for remote control, such as Remote Desktop, SSH or VNC, can be reached from every address on the internet.

## What can happen

It is found within hours, and passwords are tried all day long. One weak password or one new vulnerability gives an attacker a computer inside the network.

## How to fix it

- Take the port off the internet. Use a VPN or a gateway with a second factor.
- If it has to stay, allow only known addresses, and keys instead of passwords.
- Look in the log for successful sign-ins from unknown addresses.
