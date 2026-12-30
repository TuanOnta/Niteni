---
title: SaaS permissions
status: draft
attack:
  - T1671
  - T1528
  - T1550.001
animation: consent
sources:
  - name: "MITRE ATT&CK: Cloud Application Integration"
    url: https://attack.mitre.org/techniques/T1671/
  - name: "Microsoft Entra: configure user consent"
    url: https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent
  - name: "OWASP: OAuth2 cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html
---

Your data lives in dozens of online services, and these services are connected with each other. Every connection is a permission that someone clicked, and most were forgotten the same day.

## You will be able to

- Explain how an app gets access without a password
- Review the connections of an online workspace
- Decide who may allow new ones

## Permission by a click

Online services connect through **OAuth**. You press "Connect", sign in at your provider, and allow a list of rights, such as "read all your mail" or "manage your files". The app gets a **token**.

Three things about it surprise people:

- The app never sees your password, so **changing it doesn't remove the app**.
- The second factor was used once, when you agreed. Later the token is enough.
- Some rights count for the *whole company*, if an administrator agrees.

## Two kinds of rights

**Delegated** rights let the app act as you, with at most what you may do. **Application** rights let it act on its own, for example "read every mailbox". The second kind belongs to a handful of well-known tools, and each one needs an owner.

## What red does

Builds an app with a harmless name and sends a link. The sign-in page is real, so all the usual advice about fake pages doesn't help. This is **consent phishing**. Others take over a small company whose app is connected to thousands of customers, and walk in through its tokens. That way one stolen supplier has opened many large companies at once.

## What blue sees

A new app with rights to mail or files, agreed to by one person. An app that wasn't used for a year and wakes up. Access to a mailbox by an app and not by a person. Rules that forward mail to the outside.

## Putting it in order

1. Let users agree only to apps from verified makers with harmless rights. Everything else goes to an administrator.
2. Give people a quick way to ask. Otherwise they use private accounts.
3. List all connected apps with rights, maker, number of users and last use.
4. Remove what wasn't used for 90 days.
5. Look at sharing too: files that are open to "anyone with the link" are permissions as well.
6. Write into the incident plan: *remove app consent*, next to *reset password*.

## Practice

Open the security settings of your own mail or work account and find the list of connected apps. For each one: what may it do, when did you last use it, and who makes it? Remove at least one.

## Check yourself

**You changed your password after a phishing incident. Can an app you had connected still read your mail?**

- [x] Yes, until its permission is removed
- [ ] No, every token ends with the password
- [ ] Only during office hours

The app has its own token. Taking away consent is a step of its own.

**Why doesn't "check the address of the sign-in page" help against consent phishing?**

- [ ] Nobody reads addresses
- [ ] The page has no address
- [x] The sign-in page is the real one

The trap isn't the page, but the question after it: which app gets which rights?

**Which permission deserves the most care?**

- [ ] "See your name and picture", for one user
- [x] "Read mail in all mailboxes", for the application
- [ ] "Add events to your calendar", for one user

It works without any user, for the whole company, until someone removes it.
