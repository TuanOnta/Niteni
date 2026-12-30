---
title: Single sign-on
status: draft
attack:
  - T1606.002
  - T1550.001
  - T1484.002
animation: sso
sources:
  - name: "NIST SP 800-63C-4: federation"
    url: https://pages.nist.gov/800-63-4/sp800-63c.html
  - name: "OWASP: SAML Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html
  - name: "RFC 6749: The OAuth 2.0 Authorization Framework"
    url: https://www.rfc-editor.org/info/rfc6749
---

Instead of forty passwords, people sign in once, and the identity provider vouches for them everywhere else. It is safer than forty passwords, and it puts one very large key in one place.

## You will be able to

- Follow a sign-in between app and identity provider
- Name the checks an app has to do
- Protect the provider like the crown jewels

## Vouching for someone

The **identity provider** knows people and checks who they are. The **app** trusts it. When you open the app, it sends your browser to the provider. After signing in, you come back with a signed statement: who you are, for which app, until when.

Two standards carry this. **SAML** sends XML documents, and is common in companies. **OpenID Connect** builds on OAuth 2.0 and sends short signed tokens. It is the usual choice for new apps.

OAuth alone is often confused with signing in. It answers "may this app read my calendar?", not "who is this?".

## The checks of the app

A signed statement is only worth something when the app checks:

1. the **signature**, with the key of the right provider
2. the **receiver**: a statement for another app must not work here
3. the **time**: not yet valid, or too old
4. the **number**: each statement works once
5. that it belongs to a sign-in that *this* browser started

Famous weaknesses came from skipping one of these, or from reading a different part of the document than the one that was signed. Use a well-known library, and never write this yourself.

## The gains

- One place for the second factor and for rules
- One switch when someone leaves
- One log for all apps

## The price

If the provider falls, everything behind it falls. If it is down, nobody works. So keep a few emergency accounts that don't need it, locked away and watched.

## What red does

Steals the signing key of the provider and writes own statements for any user. This is a forged SAML token, and no app notices. Or adds a second trusted provider to the settings. Or simply takes a session after the sign-in.

## What blue sees

An app that accepted a sign-in the provider never recorded. New trusts, new signing certificates, and changed rules in the provider's settings. A user who appears in an app without a sign-in before. Compare both logs: every session in an app needs a matching event at the provider.

## Practice

Open an app that offers "Sign in with..." and watch the address bar while you use it. Write down each place the browser visits, and what you think travels between them. Look for the words `client_id`, `redirect_uri` and `state`.

## Check yourself

**An app accepts a statement that was made for another app. What can happen?**

- [x] A weak app can use its users' statements to enter this one
- [ ] Nothing, the signature is valid
- [ ] The provider refuses it

The signature only proves who wrote it. The receiver has to check that it was written for them.

**The key that signs statements was stolen. Whom can the thief become?**

- [ ] Only the administrator of the provider
- [ ] Only users with weak passwords
- [x] Any user in any connected app

Whoever has the key can write any statement. Changing passwords doesn't help. Only a new key does.

**Why keep two emergency accounts outside of single sign-on?**

- [ ] For guests
- [x] Because the provider can fail or be locked by an attacker
- [ ] Because they are faster

They need long passwords, a hardware key, and an alert on every use.
