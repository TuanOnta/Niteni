---
title: Routing security
status: draft
attack:
  - T1557
  - T1584.008
animation: hijack
sources:
  - name: "RFC 4271: A Border Gateway Protocol 4 (BGP-4)"
    url: https://www.rfc-editor.org/info/rfc4271
  - name: "RFC 6811: BGP Prefix Origin Validation"
    url: https://www.rfc-editor.org/info/rfc6811
  - name: "NIST SP 800-189: Resilient interdomain traffic exchange"
    url: https://doi.org/10.6028/NIST.SP.800-189
  - name: "MANRS: routing security"
    url: https://manrs.org/
---

The internet is tens of thousands of networks that believe what their neighbours tell them. Mostly this works. When it doesn't, traffic for a bank can travel through the wrong country.

## You will be able to

- Explain how networks find each other
- Tell a route leak from a hijack
- Protect your own addresses with a signed record

## Networks and their neighbours

Each large network, such as a provider, a cloud or a big company, is an **autonomous system** with its own number. Networks tell their neighbours which addresses they can reach. This conversation is **BGP**, the Border Gateway Protocol, and it was made when everyone knew everyone.

An announcement says: "192.0.2.0/24 can be reached through me, over this path". Neighbours pass it on. If two announcements exist, the more exact one wins, and after that usually the shorter path.

## Leaks and hijacks

A **route leak** is an accident. A small network tells the world that it is a good way to a large one, and drowns in traffic.

A **hijack** claims addresses that belong to someone else. Traffic can be thrown away, read or answered. In 2018, attackers rerouted addresses that belonged to a large DNS service for two hours and sent visitors of a crypto wallet to a copy of its website.

From outside, both look the same: the wrong network is suddenly the origin.

## Signed origins

**RPKI** lets the owner of an address range publish a signed record, a **ROA**: "only network number 64500 may announce 192.0.2.0/24". Networks that check these records throw away announcements that don't fit. That stops most accidents and simple hijacks. It doesn't check the whole path, so a clever attacker can still pretend to be a neighbour.

## What this means for you

Most companies don't speak BGP themselves. They still have something to do:

- ask the provider whether your addresses have a ROA, and whether they check others
- watch your addresses with a service that reports new origins
- use TLS everywhere, because then a wrong path can stop you, but not read or impersonate you
- know that whoever controls the path for some minutes may even get a valid certificate, so watch the public certificate logs

## Inside your own network

The same trust exists on a small scale. Routers that accept routes from anyone can be told a wrong way. Use authentication between routers, and only accept routing messages where routers really are.

## Practice

Choose a website you know. Look up its address, then use a public looking glass or a site such as bgp.tools to find the network that announces it, and whether a valid ROA exists.

## Check yourself

**What does a ROA say?**

- [ ] Which path traffic has to take
- [x] Which network may announce an address range
- [ ] That traffic is encrypted

It ties addresses to an origin. It doesn't check the rest of the path.

**Your traffic goes through a hijacked route, but uses TLS with checked certificates. What can the attacker do?**

- [x] Stop it and see whom you talk to, but not read it
- [ ] Read everything
- [ ] Nothing at all

Encryption protects the content. The attacker still sees addresses and can cut the line.

**Why does a more exact announcement win?**

- [ ] Because it is newer
- [ ] Because it is signed
- [x] Because routers always prefer the smallest range that fits

That is why announcing a small part of someone's addresses draws the traffic, wherever the original stands.
