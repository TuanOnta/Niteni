---
title: Cryptography
order: 3
side: build
about: "Keeping secrets, proving who wrote something, and the mistakes that break both."
lessons:
  - cryptography-in-practice
  - tls-and-certificates
  - running-a-pki
  - key-management
  - hardware-security-modules
  - common-crypto-mistakes
  - post-quantum-migration
sources:
  - name: "ENISA: Operation Black Tulip"
    url: https://www.enisa.europa.eu/media/news-items/operation-black-tulip
  - name: "FIPS 203: Module-lattice-based key-encapsulation mechanism standard"
    url: https://doi.org/10.6028/NIST.FIPS.203
  - name: "OWASP: Transport Layer Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
---

## Cheat sheet

| I want to | Take | Leave |
| --- | --- | --- |
| Encrypt data | AES-256-GCM, ChaCha20-Poly1305 | DES, RC4, ECB mode |
| Take a fingerprint | SHA-256, SHA-3 | MD5, SHA-1 |
| Store passwords | Argon2id, scrypt, bcrypt | Any fast hash |
| Agree on a key | X25519, best together with ML-KEM | Your own idea |
| Sign | Ed25519, ECDSA, RSA from 3072 bits | RSA with 1024 bits |
| Protect a connection | TLS 1.3, or 1.2 | Everything older |
| Make random numbers | The generator of the system | `Math.random` |

**Is this certificate right?** Name, dates, chain to a known authority, and not called back.

**Dates get shorter.** Public certificates may be valid for 200 days at most since March 2026, and for 47 days from March 2029. Whoever renews them by hand will forget one.

**For each key, know** where it is, who may use it, what it opens, when it ends, and how you would change it today.

## Words

- **Symmetric:** the same key locks and opens
- **Public key:** one key for everyone, its partner only for you
- **Hash:** a fingerprint of data. Nobody can calculate back
- **Salt:** a random addition, so that equal passwords look different
- **Nonce:** a number that is used only once
- **Signature:** shows who wrote something, and that it is unchanged
- **Certificate:** a signed statement about whose key this is
- **Certificate authority (CA):** signs such statements
- **Forward secrecy:** a stolen key doesn't open old conversations
- **HSM:** a device that uses keys and never hands them out

## What really happened

In June 2011, someone broke into DigiNotar, a certificate authority in the Netherlands, and made false certificates for hundreds of websites, among them Google and Skype. For almost two months, somebody used them to read along in the mail of people in Iran. About 300,000 requests from there were found in the logs.

DigiNotar had weak administrator passwords, no virus protection and too few logs, although it was audited every year. It didn't report the attack at once. Nobody knew how many false certificates existed. In the end, every browser had to throw out the whole company, and it went bankrupt.

**What stays:** trust depends on the weakest authority in the list. And silence made everything worse.
