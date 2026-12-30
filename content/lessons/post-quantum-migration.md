---
title: Post-quantum migration
status: draft
attack:
  - T1040
  - T1557
animation: pqc
sources:
  - name: "NIST: post-quantum cryptography"
    url: https://csrc.nist.gov/projects/post-quantum-cryptography
  - name: "FIPS 203: Module-lattice-based key-encapsulation mechanism standard"
    url: https://doi.org/10.6028/NIST.FIPS.203
  - name: "OWASP: Post Quantum Cryptography cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Post_Quantum_Cryptography_Cheat_Sheet.html
---

A large quantum computer would break most of the public key cryptography in use today. Nobody knows when it comes. Changing everything takes longer than you think, so the work starts now.

## You will be able to

- Explain which methods are in danger, and which aren't
- Decide what has to change first
- Name the new standards and their role

## What breaks, and what doesn't

Quantum computers would solve the mathematical problems behind **RSA, Diffie-Hellman and elliptic curves**. Key exchange and signatures built on them would fall.

**Symmetric** encryption and hashes hold. Attacks against them get faster, but doubling the length answers that. AES-256 and SHA-384 are fine.

## Why now?

Someone can record encrypted traffic today and open it later: *harvest now, decrypt later*. For a shopping list that doesn't matter. For health data, state secrets or the design of a product with a life of twenty years, it does.

A simple rule: add how long the data must stay secret and how long your change will take. If the sum is longer than the time until such a computer exists, you are late.

Signatures are less urgent, because nobody can forge a signature in the past. But devices that check signatures for twenty years, such as cars and power meters, need the new keys before they leave the factory.

## The new standards

NIST published the first three in August 2024:

| Standard | Name | For |
| --- | --- | --- |
| FIPS 203 | ML-KEM | Agreeing on a key |
| FIPS 204 | ML-DSA | Signatures |
| FIPS 205 | SLH-DSA | Signatures, slower, built only on hashes |

They run on normal computers. Their keys and signatures are bigger, so test old network devices and small chips. In the time between, both kinds are used together. This **hybrid** exchange stays safe as long as one of the two holds. Browsers and large websites already use it.

## The plan

1. **Find** where public key cryptography is used: TLS, VPN, code signing, certificates, devices.
2. **Sort** by how long the secret must last.
3. **Ask** suppliers for their date.
4. **Change** key exchange first, then signatures.
5. **Stay flexible.** Don't build one algorithm into everything again.

The first step takes the longest. It also finds old keys and forgotten systems, so it pays off even without a quantum computer.

## Practice

Open a large website in a new browser and look at the security tab of the developer tools. Which key exchange group does it show? A name such as X25519MLKEM768 means that the hybrid exchange is used.

## Check yourself

**Which system should change its key exchange first?**

- [ ] A shop window with public prices
- [x] A connection that carries medical records
- [ ] A test server without data

The records must stay secret for decades, so recording them today already hurts.

**Is AES-256 in danger from quantum computers?**

- [ ] Yes, it breaks completely
- [ ] Only in the cloud
- [x] No, it stays strong enough

The known attack halves its strength in bits, and 128 bits are still out of reach. The problem is how the key was exchanged.

**Why combine an old and a new method?**

- [x] The connection is safe as long as one of the two holds
- [ ] It is faster
- [ ] The law forbids the new ones alone

The new methods are young. If someone finds a mistake in one, the old one still protects against today's attackers.
