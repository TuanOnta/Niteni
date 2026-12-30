---
title: "An unused name points to a service that anyone can claim"
severity: high
technique: T1584.001
sources:
  - name: "OWASP: Subdomain Takeover Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Subdomain_Takeover_Prevention_Cheat_Sheet.html
  - name: "MITRE ATT&CK T1584.001: Domains"
    url: https://attack.mitre.org/techniques/T1584/001/
---

## What is wrong

A DNS name still points to a cloud service that was deleted. Anyone can sign up for that service and receive this name. This is called a subdomain takeover.

## What can happen

The attacker then owns a page under your name. It is trusted by people, and sometimes by your own applications and cookies.

## How to fix it

- Delete the DNS record, or claim the service again.
- Delete the record first and the service afterwards, whenever something is switched off.
- Check regularly whether all names still lead somewhere.
