---
title: Cross-site scripting
status: draft
attack:
  - T1059.007
  - T1185
  - T1539
animation: xss
sources:
  - name: "OWASP: Cross Site Scripting Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
  - name: "MDN: Content Security Policy"
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
  - name: "CWE-79: Improper Neutralization of Input During Web Page Generation ('Cross-site Scripting')"
    url: https://cwe.mitre.org/data/definitions/79.html
---

In cross-site scripting, your own website hands a stranger's script to your visitors. For the browser it is a part of your page, so it may do whatever your page may do.

## You will be able to

- Tell stored, reflected and DOM-based XSS apart
- Explain what the script can do, even without the cookie
- Name the defences in the right order

## How a script gets in

A comment field shows what people write. Someone writes `<script>...</script>` instead of a comment. If the page prints it as it is, the browser of every reader runs it.

| Kind | Where the script waits |
| --- | --- |
| Stored | In your database. It hits everyone who opens the page |
| Reflected | In a link. The page repeats a part of its address |
| DOM-based | Nowhere on the server. A script of the page itself writes unsafe text |

## What the script can do

It runs as the visitor, on your site. It can read the page, change it, send forms, and ask for a password in a window that looks right. `HttpOnly` cookies can't be read, but the script doesn't need them. It simply *acts* in the open session. If the visitor is an administrator, it can create another one.

## The defence, in this order

1. **Encode on output.** Turn `<` into `&lt;` at the moment of printing, in the right way for the place: text, attribute, address or script. Modern frameworks such as React, Angular or Vue do this by themselves.
2. **Find the exceptions.** Every framework has a door for raw HTML, with a warning in its name, such as `dangerouslySetInnerHTML`. That is where you look first.
3. **Clean HTML that must stay HTML**, for example in an editor, with a known library such as DOMPurify.
4. **Content Security Policy.** A header that tells the browser which scripts may run. It is the safety net for the one that you missed.

## What red does

Puts a harmless mark into every field and looks where it comes out again, and how it is encoded there. The interesting places are often far away: a name in the support tool, a file name in an export, a browser name in the log viewer of an administrator.

## What blue sees

Tags in fields where names belong. Reports of the Content Security Policy, which browsers can send to you: a blocked script from an unknown address means that something got into your page.

## Practice

Write a small page that shows the text after `?name=` in its address with `innerHTML`. Open it with `?name=<b>hello</b>`. Then use `textContent` and compare. You just closed a DOM-based XSS.

## Check yourself

**Cookies are HttpOnly. Is XSS harmless then?**

- [ ] Yes, because the session can't be stolen
- [x] No, the script can act in the open session
- [ ] Yes, except for administrators

It can't take the cookie home, but it can press every button that the visitor could press.

**Where is the right place to make text safe?**

- [ ] When it is saved
- [ ] In the browser of the writer
- [x] When it is printed, for exactly that place

The same name may appear in HTML, in a script and in a mail. Each needs its own encoding, and only the output knows which.

**What does a Content Security Policy do?**

- [x] It limits which scripts may run, even if one got into the page
- [ ] It removes scripts from the database
- [ ] It encrypts the page

It is a second line. The mistake is still there, but much harder to use.
