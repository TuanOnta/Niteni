---
title: API and OAuth security
status: draft
attack:
  - T1528
  - T1550.001
  - T1190
animation: oauth
sources:
  - name: "OWASP API Security: broken object level authorization"
    url: https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/
  - name: "RFC 9700: Best Current Practice for OAuth 2.0 Security"
    url: https://www.rfc-editor.org/info/rfc9700
  - name: "OWASP: REST Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
---

Behind every app stands an API. It speaks to phones, partners and other servers, and it has no buttons that could be hidden. Whatever it can do, someone will ask for.

## You will be able to

- Name the most common API weaknesses
- Explain OAuth without mixing it up with signing in
- Check a token the right way

## APIs are honest

A website shows what you should see. An API often sends everything and trusts the app to hide the rest. Look at the raw answer, and you find fields such as `isAdmin`, `internalNote` or the date of birth.

The most common weaknesses, from OWASP's API list:

1. **Object level:** `/users/7/orders` answers for any 7
2. **Function level:** a normal user can call `DELETE`
3. **Too much:** the answer has more fields than needed, or the request may *set* fields that it shouldn't, such as `role`
4. **No limits:** nobody counts, so everything can be tried or downloaded
5. **Forgotten versions:** `/v1/` still runs, without the repairs of `/v2/`

## OAuth in one minute

**OAuth 2.0** lets an app act for you without your password. You agree, and the app gets an **access token** with certain rights (**scopes**) for a short time. A **refresh token** fetches new ones.

The safe way today is the *authorisation code flow with PKCE*. The app starts with a secret of its own, gets a short code through the browser, and swaps both for a token directly with the server. A stolen code alone is worth nothing. Older flows that put tokens into the address are retired.

The weak points are nearly always the same: a redirect address that is checked loosely, scopes that are too wide, tokens that live for years, and tokens in log files.

## Checking a token

Many tokens are **JWTs**: three parts with dots, readable by anyone, signed at the end. The API has to check:

- the signature, with a fixed algorithm, never the one that the token itself asks for
- who issued it, and *for whom*
- whether it is still valid
- whether its scopes allow this call

Then comes the same question as always: may this user touch *this object*? A token answers who, not whose.

## What blue sees

Many different object numbers for one token, one token from two countries, calls to old versions, far more data for one client than usual. Log the client and the user for each call, and never the token itself.

## Practice

Take a JWT from a demo page such as jwt.io, and decode its middle part yourself with Base64. Which fields say who, for whom and until when? Notice that you needed no key to read it.

## Check yourself

**A JWT contains "role": "user". Why can't the user just change it to "admin"?**

- [ ] The text is encrypted
- [x] The signature wouldn't fit any more
- [ ] The browser forbids it

Anyone can read and change the text, but not sign it again. That only helps if the server really checks the signature.

**What does OAuth answer?**

- [x] Whether an app may do something for a user
- [ ] Who the user is
- [ ] Whether the app is honest

For "who is this?" there is OpenID Connect, which builds on it. Mixing them up has led to real weaknesses.

**The API sends the full customer record, and the app only shows the name. Is that a finding?**

- [ ] No, the user can't see it
- [ ] Only when the app is old
- [x] Yes, because everyone can read the raw answer

Send only what this user may see. The app isn't a border.
