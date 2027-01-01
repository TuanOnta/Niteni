---
title: "Red: web, API and mobile"
order: 16
side: red
about: "Testing websites, interfaces and apps in depth."
lessons:
  - login-and-session-flaws
  - path-traversal
  - xml-parsing
  - graphql-and-websockets
  - caching-flaws
  - android-assessment
  - ios-assessment
sources:
  - name: March 2023 outage report
    url: https://openai.com/index/march-20-chatgpt-outage/
  - name: "RFC 9111: HTTP Caching"
    url: https://www.rfc-editor.org/info/rfc9111
  - name: OWASP Mobile Application Security Verification Standard
    url: https://mas.owasp.org/MASVS/
---

## Cheat sheet

- Follow one private field from storage to the screen. Mark each copy and its owner.
- Compare two users, then change one user's permission during an open session.
- Check shared caches, event subscriptions, backups and previews separately.
- Report exactly which copy was visible and for how long.

## Words

- **Resolver** supplies a field in a GraphQL result.
- **Subscription** delivers matching events over time.
- **Cache key** determines which stored responses are candidates for reuse.
- **Sandbox** limits the resources available to an application.

## What really happened

In March 2023, some users of a chat service saw titles from another user's history. The outage report traced the mix-up to a library used to communicate with a cache. A reply left on a shared connection could reach the next request.

This was a connection handling failure. Changing HTTP cache headers alone would have missed it. In a review, follow the association between a request and its reply even when a request is cancelled.
