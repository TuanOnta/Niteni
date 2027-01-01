---
title: Cross-site request forgery
status: draft
attack:
  - T1185
film: csrf
sources:
  - name: "OWASP: Cross-Site Request Forgery Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
  - name: "CWE-352: Cross-Site Request Forgery (CSRF)"
    url: https://cwe.mitre.org/data/definitions/352.html
  - name: "MDN: same-origin policy"
    url: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy
---

Your browser sends cookies along with every request to a site, no matter which page started it. Cross-site request forgery uses this politeness.

## You will be able to

- Explain why a foreign page can act in your name
- Choose protection that fits the application
- Know when it doesn't matter

## The browser is too polite

You are signed in to a router, a bank or a shop. In another tab, you open a page with a hidden form that points to the shop. The browser sends the form *and your cookie*. The shop sees a valid session and changes your delivery address.

The attacker never sees the answer. The same-origin policy prevents that. But for a change, nobody needs the answer.

Three things have to come together:

1. The action has an effect worth having.
2. The session travels by itself, in a cookie or with the network sign-in.
3. Nothing in the request is unknown to the attacker.

Take one away, and the attack is over.

## Ways to take one away

**SameSite cookies.** With `SameSite=Lax`, the browser leaves the cookie out when another site sends a form. Chrome and Edge do this when nothing is set, but not every browser does. `Strict` also leaves it out when someone follows a normal link.

**A token.** The page contains a random value, and the server expects it back. A foreign page can't read it.

**Check the origin.** Browsers say where a request comes from, in the headers `Origin` and `Sec-Fetch-Site`. A server can refuse what isn't its own. Niteni protects itself in this way.

Use two of them. Large frameworks bring the token along, so the real mistake is usually that someone turned it off.

## A classic mistake

Changes on a `GET`. A link in a picture is enough then, and SameSite=Lax doesn't help, because following a link counts as normal. Anything that changes something must not be a `GET`.

## When it isn't a problem

APIs that take a token from a header instead of a cookie. The browser doesn't add that header by itself, so a foreign page has nothing to use.

## What red and blue do

Red removes the token from a request, or sends the one of another user, and looks whether it still works. Blue logs refused origins. In a normal week there are nearly none, so a sudden number of them points to a page that someone built for your users.

## Practice

Look at a form of a website you use with the developer tools. Is there a hidden field with a random value? Which SameSite setting does the session cookie have? If both are missing, how does the site protect itself?

## Check yourself

**Why does the attacker not need to see the answer?**

- [x] The change happens anyway
- [ ] The answer is sent by mail
- [ ] The browser shows it to them

Changing an address or a password takes one request. What comes back doesn't matter.

**An API expects its token in the Authorization header. Is CSRF a danger?**

- [ ] Yes, always
- [ ] Only over HTTP
- [x] No, because the browser doesn't add this header by itself

Only what travels automatically can be misused, such as cookies.

**"Delete account" works with a normal link. What is the problem?**

- [ ] The link is too long
- [x] A foreign page can cause it with a picture or a link
- [ ] Nothing, if the user is signed in

A GET must never change anything. Browsers load them on their own, even ahead of time.
