---
title: Hardware security modules
status: draft
attack:
  - T1552.004
  - T1553.002
animation: hsm
sources:
  - name: "NIST SP 800-57pt1r5: Recommendation for key management"
    url: https://doi.org/10.6028/NIST.SP.800-57pt1r5
  - name: "FIPS 140-3: Security requirements for cryptographic modules"
    url: https://doi.org/10.6028/NIST.FIPS.140-3
  - name: "MITRE ATT&CK: Code Signing"
    url: https://attack.mitre.org/techniques/T1553/002/
---

Some keys are worth more than the building they are in. A hardware security module keeps such a key and works with it, but never gives it away.

## You will be able to

- Explain what an HSM does, and what it can't do
- Tell HSM, TPM and smart card apart
- Decide when one is worth the money

## A safe that can calculate

You can't take a key out of a **hardware security module** (HSM). You send data in, and a signature or decrypted data comes back. The key is made inside and stays there. If someone opens the case, the module destroys what it holds.

Such devices are tested against a standard, **FIPS 140-3**, in four levels. Higher levels mean stronger protection against people who hold the device in their hands. "We use an HSM" says little. "Level 3, used in its approved mode, with two people for each change" says a lot.

## The family

| Device | Protects | Found in |
| --- | --- | --- |
| HSM | Keys of a service or an authority | Data centres, clouds |
| TPM | Keys of one computer | Nearly every laptop |
| Smart card, security key | The key of one person | Your pocket |
| Secure element | Keys of a phone | Phones and payment cards |

All of them follow the same idea: use the key without showing it.

## What it doesn't solve

An HSM does what its caller asks for. If an attacker controls the server that is allowed to ask, the module signs malware as happily as a real release. The key can't be stolen, but it can be *used*, for as long as the attacker is there. So protect the callers, limit how many requests are normal, and compare the counter with what you expected.

It also doesn't protect against losing everything. Two modules in two places, and a tested way to restore, are a part of the price.

## Two people, one key

For the most important keys nobody should be able to act alone. The key to start the module is split among several people, for example any three out of five. A **ceremony** is the event where they meet, follow a script and write down every step. It feels strange, and it works.

## When is it worth it?

Certificate authorities, payment systems, signing of software, and the outermost key of a key service. For most other things, a cloud key service that uses HSMs inside is enough.

## Practice

Find out whether your own computer has a TPM. On Windows run `tpm.msc`. On Linux look for `/dev/tpm0`. Then look up what your system uses it for. Disk encryption is the most common answer.

## Check yourself

**An attacker controls the server that may use the HSM. What can they do?**

- [ ] Copy the key and use it at home
- [x] Let the module sign for them, as long as they stay in
- [ ] Nothing at all

The key stays in the device, but the device can't tell good requests from bad ones. After the incident you don't need a new key in every case, but you have to find everything it signed.

**What is the main difference between a TPM and an HSM?**

- [ ] A TPM is software
- [ ] An HSM has no keys
- [x] A TPM serves one computer, an HSM serves many clients

Both keep keys inside. They differ in speed, number of users and price.

**Why split the start of a module among five people?**

- [x] No single person can misuse it, and one can be ill
- [ ] It is faster
- [ ] The key becomes five times longer

With "three of five", nobody can act alone, and losing two people doesn't lock you out.
