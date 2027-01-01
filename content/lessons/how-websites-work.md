---
title: How websites work
status: draft
attack:
  - T1539
  - T1185
film: session
sources:
  - name: "MDN: HTTP"
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP
  - name: "MDN: same-origin policy"
    url: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy
  - name: "OWASP: Session Management cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
---

A browser and a server exchange short messages, and nothing more. Most web weaknesses become easy to understand once you know which part of a message the user controls.

## You will be able to

- Read an HTTP request and its answer
- Explain how a website remembers who you are
- Say why the browser can't be trusted with decisions

## A request and its answer

When you open a page, the browser sends a **request**:

```
GET /orders/1042 HTTP/1.1
Host: shop.example.test
Cookie: session=9b1f...
```

The server sends a **response**: a status such as `200 OK`, some headers, and the content. The first digit of the status tells the story: `2` worked, `3` go somewhere else, `4` the request was wrong or not allowed, `5` the server failed.

`GET` asks for something, `POST` sends something, `PUT` replaces and `DELETE` removes. These are promises, not walls. A badly built site may delete things on a `GET`.

## Why websites need cookies

HTTP has no memory. Each request stands alone, so after you sign in the server gives your browser a **cookie** with a long random value. The browser sends it back with every request, and the server looks up who that is. This is a **session**.

Whoever has the cookie *is* you, without a password and without a second factor. Three settings protect it:

- `HttpOnly`: scripts on the page can't read it
- `Secure`: it only travels over HTTPS
- `SameSite`: other websites can't make your browser send it along

## The browser belongs to the user

Everything in a request can be changed by the person who sends it: the address, hidden fields, cookies, even headers that look technical. Checks in the browser are there for comfort. A check only counts when the server does it.

Browsers do keep one important rule. Under the **same-origin policy**, a script from one site can't read pages of another. Many attacks, such as cross-site scripting, are ways around this rule.

## What red does

Changes one part of a request at a time and watches what comes back. What if the order number is 1043? What if the price is 0? What if the cookie is missing? Stealing a session cookie, through malware or a script in the page, avoids the sign-in completely.

## What blue sees

Web servers log the address, method, path, status and size of every request. Useful signs are many `404` or `403` answers for one visitor, the same path with counting numbers, and a session that suddenly comes from another country or browser. The log rarely holds what was sent in a `POST`, so important actions need their own log line.

## Practice

Open the developer tools of your browser (F12), choose the network tab and load a page of a site you use. Find one request with a cookie, and look up its `HttpOnly`, `Secure` and `SameSite` settings under "Application" or "Storage".

## Check yourself

**A form only allows amounts up to 100, checked by a script in the page. Is that enough?**

- [ ] Yes, because the script runs before sending
- [x] No, because the request can be changed after the script ran
- [ ] Yes, if the page uses HTTPS

The browser belongs to the user. HTTPS protects the message on its way, not from the person who writes it. The server has to check again.

**Someone copies your session cookie. What do they need to act as you?**

- [ ] Your password as well
- [ ] Your second factor as well
- [x] Nothing else

The cookie proves that a sign-in already happened. That is why sessions should end, and why sensitive actions ask again.

**What does the status 403 mean?**

- [x] The server understood, and refuses
- [ ] The page doesn't exist
- [ ] The server is broken

Many 403 answers for one visitor can mean that someone is trying doors.
