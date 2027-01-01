---
title: Caching flaws
status: draft
film: caching-flaws
sources:
  - name: "RFC 9111: HTTP Caching"
    url: https://www.rfc-editor.org/info/rfc9111
  - name: "OWASP: Web Cache Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Web_Cache_Security_Cheat_Sheet.html
---

A buyer sees the correct receipt. A second visitor sees exactly the same receipt. The application recorded only one successful read. A shared cache can explain all three observations.

## You will be able to

- Explain which requests share a stored response
- Distinguish cache poisoning from cache deception
- Compare cache records with the application's view of a request

## Who decides that two requests are alike?

A shared cache saves a response so the next visitor can receive it quickly. A cache key identifies which requests can share a copy. The key usually includes the requested address and can include other information, such as the language selected by the browser.

On a miss, the cache asks the original application for a response. On a hit, it can answer by itself. The application may never see the second visitor. A mistake in the decision to store a response can therefore defeat a correct permission check.

## What red does

In **cache poisoning**, an attacker influences a response that other visitors will receive. Imagine a public timetable that chooses its town from a request header. The cache ignores that header when deciding which timetable to reuse. One visitor's choice can become everyone's answer. If the input affects a trusted link, the consequences can be more serious than the wrong town.

In **cache deception**, an attacker gets someone else's private response stored where it can be retrieved later. A signed-in visitor follows a misleading link. The cache interprets the path as a public asset while the application treats it as a private page. If the response is stored under a shared key, a later visitor can receive it without the owner's session.

Ask who supplied the sensitive part of the response and who received the reused copy. Those two questions separate the two failures.

## What blue sees

Compare cache hit or miss, key identifier, response age, route name and the origin request ID. Look for different sessions receiving the same private response identifier. Avoid logging the receipt itself. An Age header can indicate reuse but cannot identify the recipient.

Keep personalised responses out of shared storage. Use explicit cache controls, align path handling and include every relevant public variation in the key. Purge affected copies after fixing the rule. Check that public pages still benefit from caching.

## Practice

In an invented trace, a buyer causes a miss for receipt R7. A guest gets a hit for R7 ten seconds later. Mark who supplied the content. Now replace the receipt with a public timetable chosen by the first visitor. Explain how the direction of harm changes.

## Check yourself

**Which mistake explains a shared wrong language?**

- [x] The key omits a language choice used by the app
- [ ] The page expires too soon
- [ ] The browser closes early

The cache treats two different responses as equivalent.

**A guest receives a buyer's genuine receipt. Which failure fits?**

- [x] Caching a private reply through deception
- [ ] Poisoning a public timetable
- [ ] An expired local bookmark

The sensitive content came from the buyer's session.

**Why might the origin show only one read?**

- [ ] The receipt was deleted
- [ ] The guest also signed in
- [x] The cache answered the second request

Investigate delivery at the layer that served the copy.
