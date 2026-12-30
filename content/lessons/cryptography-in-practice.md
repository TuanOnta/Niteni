---
title: Cryptography in practice
status: draft
attack:
  - T1573
  - T1600
animation: sign
sources:
  - name: "OWASP: Cryptographic Storage cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
  - name: "NIST SP 800-57pt1r5: Recommendation for key management"
    url: https://doi.org/10.6028/NIST.SP.800-57pt1r5
  - name: "OWASP: Password Storage cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
---

You will hardly ever build cryptography yourself. You will often have to say whether someone used the right tool, and which promise it keeps.

## You will be able to

- Match a need with the right tool: secret, unchanged or from whom
- Explain why passwords are hashed and not encrypted
- Spot three signs of home-made cryptography

## Four promises

| You want | Use | Example |
| --- | --- | --- |
| Nobody else can read it | Encryption | AES-GCM, ChaCha20-Poly1305 |
| Nobody changed it | Hash, or better a MAC | SHA-256, HMAC |
| It came from this person | Digital signature | Ed25519, ECDSA, RSA |
| Two strangers agree on a key | Key exchange | X25519, ML-KEM |

The most common mistake is to use one and to expect another. A hash next to a download proves that the file arrived whole. It doesn't prove who made it, because whoever changes the file can change the hash too. That needs a signature.

## One key or two

**Symmetric** encryption uses the same key on both sides. It is fast and carries nearly all data. Its problem is how both sides get the key.

**Asymmetric** cryptography uses a pair: a public key for everyone and a private one for you. What one does, only the other can undo or check. It is slow, so it is used at the start, to agree on a symmetric key or to sign a hash. TLS does exactly this.

## Encryption that also notices changes

Older modes only hide the text. Someone can still change it blindly, and sometimes that is enough. Modern ones, called **authenticated encryption** (AEAD), notice every change and refuse. Use nothing else for new work.

## Passwords are different

A password isn't encrypted, because then a key would open all of them. It is **hashed**, one way, with a salt that is different for every user, and with a function that is slow on purpose: Argon2id, scrypt or bcrypt. A fast hash such as SHA-256 is wrong here. It allows billions of guesses each second.

## What red does

Doesn't break AES. Looks for the key in the configuration file next to the data, for a downgrade to something old, and for "encrypted" text that is only Base64. Attackers also use cryptography themselves, to hide their conversation and to lock your files.

## What blue sees

Ask four questions about any use: Which algorithm and mode? Where is the key, and who can read it? How is it changed? What happens when the check fails?

## Practice

Take a file and create its SHA-256 hash, with `sha256sum` or `Get-FileHash`. Change one letter and do it again. Then explain to someone why this shows a change, but not who made it.

## Check yourself

**A website offers a program and its SHA-256 hash on the same page. What does the hash prove?**

- [ ] That the maker really made it
- [x] That the download arrived without damage
- [ ] That it contains no malware

Whoever can change the file on the page can change the hash next to it. A signature with a key you already trust proves the maker.

**Which one is right for storing passwords?**

- [ ] AES with a strong key
- [ ] SHA-256, because it can't be reversed
- [x] Argon2id with a salt for each user

Encryption can be undone by whoever has the key, and SHA-256 is far too quick to guess against.

**A colleague shows "encrypted" data that ends with two equal signs, like c2VjcmV0MQ==. What is it probably?**

- [x] Base64, which anyone can read
- [ ] AES
- [ ] A digital signature

Base64 is a way of writing, not a way of hiding. There is no key.
