---
title: Passkeys
status: draft
attack:
  - T1556
  - T1539
animation: passkey
sources:
  - name: passkeys.dev
    url: https://passkeys.dev/docs/intro/what-are-passkeys/
  - name: "W3C: Web Authentication"
    url: https://www.w3.org/TR/webauthn-3/
  - name: "OWASP: Passkey Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Passkey_Security_Cheat_Sheet.html
---

A passkey replaces the password with a pair of keys on your device. There is nothing to remember, nothing to type and nothing worth stealing from the server.

## You will be able to

- Explain how a passkey proves who you are
- Say why it doesn't work on a fake page
- Plan for lost devices and old accounts

## How it works

When you create a passkey, your device makes a key pair for *this one website*. The public half goes to the site. The private half stays with you.

To sign in, the site sends a random challenge. You unlock your device, with a finger, a look or a PIN, and it signs the challenge **together with the address of the page**. The site checks the signature with the public key.

Your fingerprint never leaves the device. It only opens the drawer in which the key lies.

## Why phishing fails

A password works wherever you type it. A passkey belongs to one address. On a page that only looks right, the browser finds no key, so there is no way to be tricked, however tired you are. If a leak happens at the website, the thief gets public keys, and those are public.

## Two kinds

- **Synced** passkeys are kept by Apple, Google, Microsoft or a password manager and appear on all your devices. Lose the phone, and the key is still there. Their safety is that of the account that syncs them.
- **Device-bound** passkeys never leave one device, such as a security key. They are the right choice for administrators.

## What stays difficult

**Recovery.** If the reset still works with a link by mail, then the mailbox is the real key. Give people two passkeys, and treat a reset as carefully as a first sign-in.

**The password that stays.** Many sites add passkeys and keep the password. An attacker uses the weaker door.

**The session.** After signing in, there is still a cookie. Malware on the device steals that. Passkeys stop phishing. They don't clean computers.

## What red does

Avoids the passkey: asks for "another way to sign in", calls the help desk, or steals the session with malware. Some fake pages claim that passkeys "don't work right now", so that people type a password again.

## What blue sees

A new passkey added from a new place, a switch to a weaker method, many uses of "try another way". Treat adding a passkey like changing a password: tell the user on every channel you have.

## Practice

Create a passkey for one account that offers it, for example at a mail provider. Then look in the settings: which other ways to sign in are still open? Which of them is the weakest?

## Check yourself

**What does the website store for a passkey?**

- [ ] Your fingerprint
- [x] A public key
- [ ] A password that nobody can see

That is why a leak of the user table is far less serious. The public key can check a signature, but not make one.

**Why does a passkey not work on examp1e.test when it was made for example.test?**

- [x] The browser only offers the key for the address it was made for
- [ ] The user would notice the wrong letter
- [ ] The page has no certificate

The check is done by the browser and not by the person. That is the whole difference.

**A company offers passkeys, but resets accounts after a phone call. What is the weakest point?**

- [ ] The passkey
- [ ] The browser
- [x] The phone call

An account is as safe as its easiest way in. Recovery has to be as strong as the sign-in.
