---
title: "Passwords travel over the network unencrypted"
severity: high
technique: T1040
sources:
  - name: "CWE-319: Cleartext Transmission of Sensitive Information"
    url: https://cwe.mitre.org/data/definitions/319.html
  - name: "MITRE ATT&CK T1040: Network Sniffing"
    url: https://attack.mitre.org/techniques/T1040/
---

## What is wrong

This service uses a protocol without encryption, such as Telnet, FTP, plain HTTP or LDAP without TLS. The user name and the password are sent as readable text.

## What can happen

Anyone who can see the traffic can read the password and sign in as that person. That includes someone who controls one computer or one network device on the way.

## How to fix it

- Replace the protocol: SSH for Telnet, SFTP for FTP, HTTPS for HTTP, LDAPS or StartTLS for LDAP.
- Close the old port.
- Change the passwords that were used over it.
