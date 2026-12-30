---
title: Server-side request forgery
status: draft
attack:
  - T1190
  - T1552.005
animation: ssrf
sources:
  - name: "OWASP: Server Side Request Forgery Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Cloud Instance Metadata API"
    url: https://attack.mitre.org/techniques/T1552/005/
  - name: "CWE-918: Server-Side Request Forgery (SSRF)"
    url: https://cwe.mitre.org/data/definitions/918.html
---

Many applications fetch something for you: a preview, a picture, a webhook, a PDF. If you may choose the address freely, the server becomes your messenger inside a network that you could never reach.

## You will be able to

- Find functions that fetch addresses
- Explain why cloud machines make it worse
- Build a check that can't be talked around

## The server as a messenger

A page asks for the address of a picture and loads it. A curious user types `http://localhost:8080/admin`. The server asks *itself*, and many internal pages trust everything that comes from the inside.

Where this hides: previews of links, import from an address, webhooks, conversion to PDF, picture tools, checks whether a site is up, sign-in with a foreign provider, and AI assistants that open web pages.

## Why the cloud makes it worse

On cloud machines, a special address, `169.254.169.254`, tells a program about the machine it runs on, and can hand out short-lived credentials. A server that fetches any address fetches this one too. In 2019, someone used this kind of weakness at a large American bank and got the data of about 100 million people.

Clouds answered with a version that needs a token from a separate request first. Turn the old version off.

## Checks that fail

- **Forbidding words** such as `localhost`. There are many ways to write the same address, and a name in DNS can point to `127.0.0.1`.
- **Checking first, fetching later.** The name can point somewhere else a moment later.
- **Checking only the first address**, and then following a redirect to another one.

## Checks that hold

1. If you know the targets, compare with a **list of allowed ones**.
2. If anyone may be a target, look up the address yourself, refuse private and special ranges, connect to exactly *that* address, and don't follow redirects blindly.
3. Allow only `http` and `https`, and only the ports you need.
4. Put the fetching part into a corner of the network from which it can reach nothing internal.

The fourth one still helps when the others fail.

## What blue sees

A web server that talks to the metadata address, to itself or to internal servers it never knew. Web servers have few partners, so a new one stands out. Block the rest on the way out and look at what is blocked.

## Practice

List the functions in a service you use that load something from an address you type. For one of them, write down what the server should refuse. Compare your list with the four checks above.

## Check yourself

**Why isn't it enough to forbid the word "localhost"?**

- [x] The same place has many other names and spellings
- [ ] Because localhost doesn't exist
- [ ] Because words can't be forbidden

A domain that belongs to the attacker can point to 127.0.0.1. Check the address that you really connect to.

**Which target is the most dangerous one on a cloud machine?**

- [ ] The public website
- [ ] The time server
- [x] The metadata address

It can give away credentials of the machine. With them, the attacker works directly with the cloud.

**The application must fetch addresses chosen by customers. What helps even if the check has a hole?**

- [ ] A longer time limit
- [x] The fetching part runs in a network that can't reach anything internal
- [ ] An antivirus program

Then the messenger has nowhere interesting to go.
