---
title: Mapping what is exposed
status: draft
attack:
  - T1596.003
  - T1590
  - T1596
  - T1595
film: mapping
sources:
  - name: "MITRE ATT&CK: Search Open Technical Databases"
    url: https://attack.mitre.org/techniques/T1596/
  - name: "MITRE ATT&CK: Gather Victim Network Information"
    url: https://attack.mitre.org/techniques/T1590/
  - name: "RFC 9162: Certificate Transparency Version 2.0"
    url: https://www.rfc-editor.org/info/rfc9162
---

You can't protect what you don't know about. Neither can an attacker attack it. So both begin with the same list, and the one who has it first is ahead.

## You will be able to

- Find names and addresses without touching a system
- Confirm that something belongs to you before you test it
- Keep the list alive

## Without a single packet

A lot stands in public registers:

- **Certificates.** Nearly every certificate for a website is written into public lists. Whoever makes one for `test-old.example.test` tells the whole world this name.
- **DNS.** It says which mail service, which cloud and which other services belong to a name.
- **Registers** for domains and addresses say who owns what, and since when.
- **Search engines for devices** look at the whole internet all the time, and keep what they saw. There you can see an open port without asking the server.

The first one surprises most people. A secret name isn't secret as soon as it has a certificate.

## Is this ours?

Before anything is touched: **confirm each line.** Addresses change hands, and a name can point to a service of another company. If you test one of these, you test a stranger. Go through the list with the owner. Ask three things: is it yours, may I test it, who runs it?

The best moment is when somebody says: "What is *that*?"

## What the list needs

| Name | Address | What | Owner | Found by | Since |
| --- | --- | --- | --- | --- | --- |
| shop.example.test | 203.0.113.10 | Web shop | Sales | DNS | Known |
| test-old.example.test | 203.0.113.44 | Unknown | **Nobody** | Certificate | New |

"Nobody" is the most important word in it. Things without an owner get no updates.

In Niteni, compare a new scan with the one before it. Hosts and ports that are new stand at the top.

## What red does

Collects names from all these places, looks for words such as `test`, `old`, `dev`, `backup` and `vpn`, and compares with last year. What is new or forgotten comes first, because it is protected the least.

## What blue sees

Of the first part: nothing. It happens at other people's servers. Later there are questions for many names in your DNS, one after the other, and the first knock at addresses that nobody uses.

So do it yourself, automatically, every week. An alert "**a new certificate for our name**" is cheap and useful. It shows forgotten projects, and sometimes a fake page that somebody is preparing.

## Close it

For each line without an owner: find one within two weeks, or turn it off. Delete DNS entries together with the service. An entry that points to nothing can be taken over by somebody else, who then speaks in your name.

## Practice

Look for a domain of your own, or that of your school, in a public search for certificates. How many names do you find, and which of them surprises you? Don't touch any of them. Only read.

## Check yourself

**How does a stranger learn the name of your secret test server?**

- [ ] By guessing it
- [x] From the public list of certificates
- [ ] From the light on the device

Every normal certificate is published there with its name. Choose names that say little, and protect the server properly.

**An address on your list belongs to another company. What do you do?**

- [ ] Test it as well, it's on the list
- [ ] Test it carefully
- [x] Take it off the list, and tell the owner of the test

Without permission of its owner, every packet is one too many. This is why the list is confirmed first.

**What comes first on a list with 400 names?**

- [x] Those without an owner
- [ ] Those with the longest names
- [ ] The website of the company

Nobody updates them, nobody watches them. Attackers look for exactly these.
