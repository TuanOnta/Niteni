---
title: "Old TLS versions are still on"
severity: medium
technique: T1557
sources:
  - name: "RFC 8996: Deprecating TLS 1.0 and TLS 1.1"
    url: https://www.rfc-editor.org/info/rfc8996
  - name: "OWASP: Transport Layer Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
---

## What is wrong

The server still accepts connections with TLS 1.0 or TLS 1.1. Both were retired in 2021, because they depend on old building blocks such as MD5 and SHA-1.

## What can happen

Someone between the user and the server may push a connection down to an old version, and use its known weaknesses to read or change traffic. Audits such as PCI DSS don't accept these versions as strong encryption.

## How to fix it

- Allow only TLS 1.2 and TLS 1.3.
- Look in the server log which clients still use an old version, and update them first.
- Test again with the same scan.
