---
title: DNS
status: draft
attack:
  - T1071.004
  - T1590.002
animation: dns
sources:
  - name: "RFC 1034: Domain names - concepts and facilities"
    url: https://www.rfc-editor.org/info/rfc1034
  - name: "RFC 9499: DNS Terminology"
    url: https://www.rfc-editor.org/info/rfc9499
  - name: "MITRE ATT&CK: DNS"
    url: https://attack.mitre.org/techniques/T1071/004/
---

People remember names, computers need addresses. DNS translates between them, thousands of times a day on every device. That makes it a map for attackers, a hiding place for their traffic, and one of the best sources of evidence for you.

## You will be able to

- Follow a question from your browser to the server that knows the answer
- Read the most common kinds of records
- Explain how attackers use DNS, and which logs show it

## Who answers a question

Your device asks a **resolver**, usually run by your company or internet provider. If the resolver has heard the question before, it answers from memory. If not, it works its way down the tree:

1. A **root server** says who is responsible for `.test`.
2. The servers of `.test` say who is responsible for `example.test`.
3. The **authoritative server** of `example.test` gives the real answer.

Every answer carries a **TTL**, the number of seconds it may be remembered. A short TTL makes changes quick. A long one keeps things working when a server is down.

## Records you will meet

| Record | Answers | Why it matters to you |
| --- | --- | --- |
| `A`, `AAAA` | Which address has this name? | Shows where a service runs |
| `CNAME` | Which other name should I ask for? | A name that points to a deleted cloud service can be taken over |
| `MX` | Who receives mail for this domain? | Shows the mail provider |
| `TXT` | Free text | Holds the mail rules SPF, DKIM and DMARC |
| `NS` | Which servers are responsible? | Whoever controls them controls the domain |

## What red does

DNS records are public, so an attacker collects them to map a company without touching it. After getting in, DNS becomes a way out: nearly every network lets DNS questions through. Malware can hide data inside the questions, for example `c2VjcmV0.attacker.example`, and read orders from the answers. This is called DNS tunnelling.

Attackers also register names that look almost right, and change names quickly to stay ahead of block lists.

## What blue sees

Every question passes your resolver, so its log shows which device asked for what and when. Signs worth a look:

- one device asks for many long, random looking names under one domain
- questions for a domain that was registered days ago
- a device that asks a resolver outside the company, and so avoids yours
- far more `TXT` questions than usual

Send all DNS through your own resolver, log it, and block the rest at the firewall. Encrypted DNS (DoH and DoT) protects people on the road, but inside a company it can also hide questions from you. Decide on purpose which resolvers may be used.

## Practice

Look up a domain that you own, or `example.com`, with `nslookup -type=TXT example.com` or `dig example.com TXT`. Find its address, its mail servers and its mail rules. Then write down what a stranger could conclude from them.

## Check yourself

**Which server knows the real answer for example.test?**

- [ ] The root server
- [ ] The resolver of your company
- [x] The authoritative server of example.test

The resolver only remembers answers, and the root server only says whom to ask next.

**One laptop asks for hundreds of names such as 8f3a9c.updates.example within an hour. What is the best first step?**

- [ ] Block DNS for the whole network
- [x] Find out which program asks, and what else it did
- [ ] Nothing, because DNS is always harmless

It may be a tunnel, but some security and update tools do the same. The program and its other connections tell you which it is.

**Why does a forgotten CNAME record matter?**

- [x] It can point to a cloud name that a stranger may register
- [ ] It makes the website slower
- [ ] It shows the password of the DNS provider

If the service behind the record is gone, someone else can claim it and publish pages under your name.
