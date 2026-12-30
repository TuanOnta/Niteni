---
title: Common crypto mistakes
status: draft
attack:
  - T1600
  - T1212
animation: nonce
sources:
  - name: "OWASP: Cryptographic Storage cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
  - name: "CWE-327: Use of a Broken or Risky Cryptographic Algorithm"
    url: https://cwe.mitre.org/data/definitions/327.html
  - name: "CWE-330: Use of Insufficiently Random Values"
    url: https://cwe.mitre.org/data/definitions/330.html
---

Good algorithms rarely break. People use them wrongly, in the same ways, for decades. You can find most of these mistakes by reading, without any mathematics.

## You will be able to

- Recognise eight mistakes in code and settings
- Explain what an attacker gains from each
- Suggest the right replacement

## Mistakes with numbers

**Predictable random numbers.** `Math.random()` and similar functions are made for games. Someone who sees a few values can guess the next ones: session numbers, reset codes, keys. Use the generator for cryptography that every language has.

**The same number twice.** Many methods need a number that is used only once, a **nonce**. With AES-GCM, using it twice with the same key reveals the difference of both texts, and can let someone forge messages. Counters that start again after a restart are a classic cause.

## Mistakes with methods

**ECB mode.** Each block is encrypted alone, so equal blocks look equal. Pictures stay recognisable.

**Encryption without a check.** Without authentication, an attacker can change the text blindly. In some old modes, the error message alone is enough to decrypt it step by step. This is a padding oracle.

**Old friends.** MD5 and SHA-1 for signatures, DES, RC4. Replace them.

## Mistakes with keys

**The key next to the lock.** An encrypted file with its password in the script beside it.

**A password as a key.** Words aren't random. Use a function such as Argon2id or HKDF that is made to turn a secret into a key.

**Own inventions.** "We combined XOR with Base64 and turned it around." Every beginner can make a cipher that they themselves can't break.

## Mistakes with comparisons

Comparing two secrets letter by letter stops at the first difference. The time tells how many letters were right. Libraries have a function that always takes equally long.

## What red does

Looks at what the program sends, asks twice for the same thing, and compares. Are two results equal although they shouldn't be? Does the error change when one letter changes? Do reset codes look like a clock?

## What blue does

Searches the code for a short list of words: `MD5`, `ECB`, `random(`, `iv =`, `key = "`. Fifteen minutes find most of it. For new code, choose a library with few choices, such as libsodium or Tink. It takes the dangerous decisions away.

## Practice

Search one open source project for the words `md5`, `ECB` and `Math.random`. For each hit, decide whether it matters. MD5 for a cache key is fine. MD5 for a password isn't.

## Check yourself

**A password reset code is made from the time in milliseconds. What is wrong?**

- [ ] It is too long
- [x] Someone who knows roughly when it was made can try all possibilities
- [ ] It can't be typed

One minute has only 60,000 milliseconds. A code must come from a random generator for cryptography.

**MD5 creates the names of cached pictures. Is that a finding?**

- [x] No, because nothing depends on it being hard to forge
- [ ] Yes, MD5 is always forbidden
- [ ] Yes, because pictures are personal data

Look at the promise that is needed. Here it is only a short, even name.

**Why is AES in ECB mode a bad choice for texts?**

- [ ] It is slower
- [ ] It needs no key
- [x] Equal parts of the text give equal parts of the result

Patterns stay visible. An authenticated mode with a fresh number each time hides them, and notices changes too.
