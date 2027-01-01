---
title: GraphQL and WebSockets
status: draft
film: graphql-and-websockets
sources:
  - name: "OWASP: GraphQL cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html
  - name: "OWASP: WebSocket Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html
---

The orders dashboard made one web request and opened one connection. Behind those two lines in the access log, the server handled hundreds of lookups and sent private updates for an hour.

## You will be able to

- Explain what a GraphQL schema reveals
- Measure work inside a batched request
- Recognise the conditions for cross-site WebSocket hijacking

## One request can mean many decisions

GraphQL lets a client describe the fields it wants. The schema lists available types, fields and operations. Introspection is the built-in way for tools to ask about that schema. It might reveal that orders have a delivery address. It says nothing about which orders a particular reader owns.

A resolver is the code that returns a field. A check on the dashboard's main list may protect that list while a nested field reaches the same order through a different route. Enforce ownership wherever data is fetched.

## What red does

An attacker uses schema discovery to understand what an application exposes. If the server accepts query batching, one HTTP request can contain many operations. Even a single operation can request several named results. A limit that counts only incoming requests can miss both the volume of work and repeated access decisions. A single denied field can sit beside successful results.

WebSockets let a browser and server exchange messages over a lasting connection. In **cross-site WebSocket hijacking**, an unrelated page causes a visitor's browser to open a connection to a service where the visitor has signed in. If cookie rules allow credentials to travel and the server trusts them without verifying the page's origin or another independent proof, that page may receive private messages or act as the visitor.

## What blue sees

Record the operation name or a safe identifier, batch size, work per operation, denied fields and response size. Inspect GraphQL error counts even when HTTP reports success. Avoid storing query variables or private results.

For a traditional WebSocket upgrade, compare the Origin header, account and connection ID with the 101 response. Add subscription, delivery, denial and close events. A successful upgrade alone says nothing about messages. Restrict browser origins, budget work across the entire batch and check permission again when membership changes.

## Practice

A sample trace shows two requests containing one and eight operations. Count decisions under a request limit and an operation limit. Then follow a connection opened at 09:00, membership removed at 09:05 and a private delivery at 09:06. Identify the missing check.

## Check yourself

**What does an address field in introspection establish?**

- [x] The schema describes that field
- [ ] An address was downloaded
- [ ] Every reader can see addresses

Field discovery and access are separate decisions.

**Why can two requests exhaust a work budget?**

- [ ] Each represents a single field
- [ ] The browser logs all database work
- [x] Each can contain several expensive operations

Count the work inside each request.

**Which evidence best supports hijacking?**

- [ ] An ordinary upgrade alone
- [ ] A long connection alone
- [x] A foreign origin with a signed-in session and private delivery

The combination links the opening page to a sensitive result.
