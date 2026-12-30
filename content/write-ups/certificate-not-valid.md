---
title: "The certificate has expired or can't be trusted"
severity: medium
technique: T1557
sources:
  - name: "CWE-295: Improper Certificate Validation"
    url: https://cwe.mitre.org/data/definitions/295.html
  - name: "OWASP: Transport Layer Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
---

## What is wrong

The certificate of this service has expired, is made out to another name, or is signed by nobody that browsers trust.

## What can happen

People learn to click warnings away. When someone really stands between them and the server, they will click that warning away too. Programs may stop working, or skip the check altogether.

## How to fix it

- Install a certificate for the right name, from an authority that your clients trust.
- Renew certificates automatically, and get an alert before one expires.
- Never switch the check off in a client.
