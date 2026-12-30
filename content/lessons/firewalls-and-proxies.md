---
title: Firewalls and proxies
status: draft
attack:
  - T1686
  - T1090
  - T1572
animation: firewall
sources:
  - name: "NIST SP 800-41r1: Guidelines on firewalls and firewall policy"
    url: https://doi.org/10.6028/NIST.SP.800-41r1
  - name: "MITRE ATT&CK: Protocol Tunneling"
    url: https://attack.mitre.org/techniques/T1572/
  - name: "MITRE ATT&CK: Disable or Modify System Firewall"
    url: https://attack.mitre.org/techniques/T1686/
---

A firewall decides which conversations may happen at all. A proxy goes one step further: it holds the conversation itself, and so it can read what is said.

## You will be able to

- Read a set of firewall rules and predict what happens
- Explain what a proxy sees that a firewall doesn't
- Find rules that nobody needs any more

## Rules are read from top to bottom

A firewall compares every new connection with its rules, one after another. The first rule that fits decides, and the rest are ignored. Below all of them stands the most important one: **deny everything else**.

| # | From | To | Port | Action |
| --- | --- | --- | --- | --- |
| 1 | Office | web01 | 443 | Allow |
| 2 | Office | Everywhere | Any | Deny |
| 3 | Office | db01 | 5432 | Allow |

Rule 3 never does anything, because rule 2 catches everything first. Mistakes like this one are common, and they work in both directions: a wide "allow" near the top makes every careful rule below it useless.

Modern firewalls are **stateful**. They remember that you opened a connection, and let the answers back in by themselves.

## Direction matters twice

Most companies guard what comes in and forget what goes out. But malware inside the network calls out. If servers may only reach the few addresses they need, stolen data has no easy way to leave.

## What a proxy adds

With a **forward proxy**, the browser asks the proxy, and the proxy asks the website. It sees the whole address, can check the category of a site and can scan downloads. To look inside HTTPS it has to open the encryption with a certificate of its own, which every device must trust. That makes it a very valuable target, and some traffic, such as banking and health, should be left alone.

A **reverse proxy** stands in front of your own website. It accepts visitors, spreads the load, and can stop simple attacks. A web application firewall is one kind of it. It buys time. It doesn't repair the application.

## What red does

Uses a door that is always open. If port 443 may leave, the connection home is a web connection. If only DNS may leave, data goes out in DNS questions. On a device that already belongs to the attacker, turning off its own firewall is one command.

## What blue sees

Blocked connections from a server that should be quiet, allowed connections that last for days, a program that isn't a browser but talks like one, and changes to the rules themselves. Every rule needs an owner, a reason and a date to look at it again.

## Practice

Take the table above and put the rules in the right order. Then write the rules for a small shop: the public may reach the website, the website may reach its database, one administrator may reach both, and servers may only fetch updates. How many rules do you need?

## Check yourself

**An "allow any to any" rule stands at place 4 of 200. What are the other 196 worth?**

- [ ] They still protect the important servers
- [x] Nearly nothing, because rule 4 catches everything first
- [ ] They only become slower

The first rule that fits decides. Everything that reaches rule 4 is allowed.

**Which attack can a normal firewall not see, although it allows the connection?**

- [x] An attack inside an encrypted web request to a page that is open to all
- [ ] A connection to a closed port
- [ ] A scan of many ports

The firewall sees addresses and ports, not what is inside. That needs a proxy, or the application itself.

**Why limit what servers may reach on the internet?**

- [ ] To save bandwidth
- [ ] Because servers can't use browsers
- [x] Because malware on them needs a way to call out

Without a way out, much malware can't get orders or send data. The blocked attempt is also a very good alert.
