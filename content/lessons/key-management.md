---
title: Key management
status: draft
attack:
  - T1552.004
  - T1555.006
animation: keylife
sources:
  - name: "NIST SP 800-57pt1r5: Recommendation for key management"
    url: https://doi.org/10.6028/NIST.SP.800-57pt1r5
  - name: "OWASP: Key Management cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Private Keys"
    url: https://attack.mitre.org/techniques/T1552/004/
---

Encryption moves a problem. Before, you had to protect all data. Now you have to protect one key. If nobody looks after it, you gained nothing.

## You will be able to

- Follow a key from its birth to its end
- Explain envelope encryption
- Write a plan for a stolen key

## Six moments

1. **Create** it from a good source of random numbers, never from a word someone thought of.
2. **Hand it over** without email or chat. Best is a key that never leaves its place.
3. **Store** it apart from the data it protects.
4. **Use** it for one purpose only. A key that signs doesn't encrypt.
5. **Change** it on a schedule, and at once when it may be known.
6. **Destroy** it when nothing needs it any more.

For each key, someone should be able to say: whose is it, what does it protect, where is it, when does it end? Most companies can't, and that is the real finding.

## Keys that lock keys

Encrypting ten terabytes again because one key changed isn't practical. So data is locked with a **data key**, and the data key is locked with a **key encryption key**. To change the outer key, you only lock the small data keys again. This is **envelope encryption**, and every large cloud works like that.

It has a second gain: destroy the data key, and the data is gone everywhere, in every backup. That is called crypto-shredding.

## Where keys belong

| Place | Good enough for |
| --- | --- |
| In the source code | Nothing |
| In a file on the server | A lab |
| In a secrets manager or key service | Most companies |
| In a hardware security module | Payments, authorities, root keys |

A key service answers "please decrypt this" without giving the key away, and writes down who asked.

## What red does

Looks for private keys in home folders, backups, images and repositories. A private key without a passphrase works as well for a thief as for you. On cloud machines, the question is simpler: which keys may this machine use?

## What blue sees

The log of the key service is worth gold: a key that suddenly decrypts a thousand times, from a new place, or by an account that never used it. Also look for keys whose end date passed long ago.

## Practice

Search your own computer for private keys, for example `~/.ssh` and files that contain "BEGIN" and "PRIVATE KEY". For each one, answer: what does it open, does it have a passphrase, and who else has a copy?

## Check yourself

**What is the point of envelope encryption?**

- [ ] The data is encrypted twice as strongly
- [x] The outer key can be changed without encrypting all data again
- [ ] No key is needed any more

Only the small data keys have to be locked again. The terabytes stay as they are.

**A key service logs every use. Why is that so valuable?**

- [x] You can see who read which data, even without a log of the application
- [ ] It makes decryption faster
- [ ] It replaces backups

Reading encrypted data needs the key. Whoever steals data has to ask for it, and leaves a line.

**A private SSH key was in a public repository for one hour. What comes first?**

- [ ] Delete the repository
- [ ] Ask who saw it
- [x] Take the key away from every server that accepts it

Assume that it was copied within minutes. Then look for sign-ins with it, and only after that clean up.
