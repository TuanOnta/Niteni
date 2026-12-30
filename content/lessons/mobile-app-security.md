---
title: Mobile app security
status: draft
attack:
  - T1539
  - T1552.001
animation: mobile
sources:
  - name: OWASP Mobile Application Security Verification Standard
    url: https://mas.owasp.org/MASVS/
  - name: OWASP Mobile Application Security Testing Guide
    url: https://mas.owasp.org/MASTG/
  - name: "OWASP: Mobile Application Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Mobile_Application_Security_Cheat_Sheet.html
---

You give your app away to everyone, including people who want to take it apart. What is inside isn't a secret, and what it checks can be skipped.

## You will be able to

- Say what must never be in an app
- Know where an app may store things
- Use the OWASP list for mobile apps

## A different kind of place

A server stands in your building. An app runs on somebody else's device, together with a hundred other apps, on a system that may be old or broken open. Two rules follow:

1. **Nothing secret in the app.** Addresses, keys and hidden functions can be read by anyone who opens the package.
2. **Every rule again on the server.** Whatever only the app checks isn't checked.

## Where to keep data

| Place | For |
| --- | --- |
| Key store (Android Keystore, iOS Keychain) | Tokens and keys |
| Private folder of the app | Data that isn't sensitive |
| Shared storage | Only what everyone may read |
| Log, clipboard, screenshots | Never anything sensitive |

The best protected data is what you don't store.

## Talking to the server

TLS with the normal check of certificates is enough for most apps. **Pinning** goes further: the app accepts only one certain key. It makes listening harder, and it breaks the app when the key changes and nobody thought of it. Use it only with a plan for that day.

## Doors into the app

Other apps and websites can start your app through links and messages. Treat everything that comes in like input from a stranger: which screens may be opened, with which data? A page shown inside the app (web view) must not get access to functions of the phone.

## Protection against changes

An app can notice that it runs on a broken-open device or that it was changed. This makes life harder for attackers and stops none for long. It belongs on top, never instead of the server's checks.

## Testing

OWASP keeps a standard (**MASVS**) with what to demand and a guide (**MASTG**) with how to test it. Use the first for contracts with suppliers.

## Practice

Choose an app on your phone. Look at its permissions and delete one it doesn't need. Then find out, from its privacy page, which data it keeps on the phone and which it sends away.

## Check yourself

**A key for a paid service is in the app, but scrambled. Is it safe?**

- [x] No, whoever runs the app can get it out
- [ ] Yes, scrambling is encryption
- [ ] Yes, if the app comes from an official store

The app has to unscramble it to use it. At that moment it is readable. Let your server call the service.

**Where does a session token belong?**

- [ ] Into the settings file
- [ ] Into the log, for support
- [x] Into the key store of the system

It is protected by the device and often by its hardware. Files get into backups and can be read on broken-open phones.

**What is the risk of pinning?**

- [ ] Connections become unencrypted
- [x] When the key changes, old versions of the app stop working
- [ ] It needs more battery

Plan for a second key and for a quick update, or leave it out.
