---
title: TLS and certificates
status: draft
attack:
  - T1557
  - T1040
animation: tls
sources:
  - name: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3"
    url: https://www.rfc-editor.org/info/rfc8446
  - name: "OWASP: Transport Layer Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
  - name: "RFC 6962: Certificate Transparency"
    url: https://www.rfc-editor.org/info/rfc6962
---

TLS does two jobs at once. It hides the conversation, and it proves which server you are talking to. The second job fails more often.

## You will be able to

- Follow a TLS connection from hello to the first data
- Read a certificate and say why a browser would refuse it
- Judge versions and ciphers without panic

## The first second

1. Your browser says hello, and lists the versions and methods it knows.
2. The server chooses, and sends its **certificate**.
3. Both agree on a fresh key that never travels over the line.
4. The server signs the conversation with its private key. That proves that the certificate really belongs to it.
5. From here on, everything is encrypted.

Because the key is new each time, someone who steals the private key next year can't read what was recorded today. This is **forward secrecy**. TLS 1.3 always has it.

## What a certificate says

A certificate ties a name to a public key and is signed by a **certificate authority**. Your browser follows the chain up to one it already trusts. It refuses when:

- the name doesn't match the address
- the date is outside of its validity
- the chain ends at someone unknown
- it was taken back

A valid certificate means "you talk to this name". It doesn't mean "this name is honest". Phishing pages have perfect certificates.

Public authorities must write every certificate into public logs. Watch these logs for your own names, and you notice when someone gets one that you never asked for. They also tell attackers about your new servers, so choose names with care.

## Versions

| Version | Today |
| --- | --- |
| SSL 2, SSL 3 | Broken. Turn off |
| TLS 1.0, 1.1 | Retired. Turn off |
| TLS 1.2 | Fine with modern ciphers |
| TLS 1.3 | Best. Fewer choices, fewer mistakes |

An old version is rarely the way in, so don't write it down as critical. It is a sign that nobody looks after the server.

## What red does

Sits in the middle and hopes that someone presses "continue anyway". Looks for programs that don't check certificates at all, which happens in scripts, mobile apps and devices far more than in browsers.

## What blue sees

Certificates that run out next week, servers with a wildcard certificate copied to twenty places, and tools started with an option such as `--insecure`. Certificates live shorter and shorter, so renewal has to be automatic.

## Practice

Open the certificate of a website in your browser. Find the names it is valid for, who signed it and when it ends. Then look up the same domain in a certificate transparency search such as crt.sh. Did you expect all the names you see?

## Check yourself

**A shop has a valid certificate. What does that tell you?**

- [ ] The shop is honest
- [x] You talk to the server that belongs to this name
- [ ] Your card number is stored safely

The certificate is about the name and the connection. It says nothing about the people behind it.

**Why is forward secrecy worth having?**

- [x] A key that is stolen later doesn't open old recordings
- [ ] Connections are faster
- [ ] Certificates last longer

Each conversation has its own key, and it is thrown away afterwards.

**A script uses an option to ignore certificate errors "because of a problem last year". What is the risk?**

- [ ] The script gets slower
- [ ] Its traffic isn't encrypted any more
- [x] Anyone in between can pretend to be the server, and nobody notices

The line is still encrypted, but perhaps to the wrong person. Repair the certificate, not the check.
