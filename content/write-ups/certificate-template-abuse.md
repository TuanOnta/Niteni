---
title: "A certificate template lets anyone become an administrator"
severity: critical
technique: T1649
sources:
  - name: "MITRE ATT&CK T1649: Steal or Forge Authentication Certificates"
    url: https://attack.mitre.org/techniques/T1649/
  - name: "CWE-284: Improper Access Control"
    url: https://cwe.mitre.org/data/definitions/284.html
---

## What is wrong

A template in Active Directory Certificate Services lets ordinary users ask for a certificate, and choose for themselves whom it is made out to. The certificate can be used to sign in.

## What can happen

Any user can ask for a certificate in the name of an administrator, and sign in with it. It stays valid even after the administrator changes the password.

## How to fix it

- Turn off *Supply in the request* for templates that can be used to sign in, or require approval by a manager.
- Take the right to enrol away from large groups.
- Look for certificates that were already issued in the name of someone else, and revoke them.
