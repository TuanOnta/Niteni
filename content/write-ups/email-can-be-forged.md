---
title: "Anyone can send email in your name"
severity: medium
technique: T1684.002
sources:
  - name: "RFC 7489: DMARC"
    url: https://www.rfc-editor.org/info/rfc7489
  - name: "MITRE ATT&CK T1684.002: Email Spoofing"
    url: https://attack.mitre.org/techniques/T1684/002/
---

## What is wrong

The domain has no DMARC record, or its policy is `none`. Other mail servers then don't know what to do with forged messages.

## What can happen

Criminals can send invoices or phishing that seem to come from your own address, to employees and to customers.

## How to fix it

- Set up SPF and DKIM for every service that sends email for you.
- Publish DMARC with `p=none`, and read the reports for some weeks.
- Then move on to `quarantine`, and finally to `reject`. Do the same for domains that never send email.
