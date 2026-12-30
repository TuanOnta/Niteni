---
title: "Weak ciphers are allowed"
severity: medium
technique: T1557
sources:
  - name: "CWE-327: Use of a Broken or Risky Cryptographic Algorithm"
    url: https://cwe.mitre.org/data/definitions/327.html
  - name: "OWASP: Transport Layer Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
---

## What is wrong

The server still offers ciphers that are considered broken or too weak, such as RC4, 3DES, export ciphers, or ciphers without encryption or without a check of the server.

## What can happen

An attacker who can see the traffic may be able to read parts of it, for example a session cookie, or pretend to be the server.

## How to fix it

- Offer only ciphers with forward secrecy and authenticated encryption, such as AES-GCM and ChaCha20-Poly1305.
- Use a ready configuration instead of writing the list by hand.
- Test again with the same scan.
