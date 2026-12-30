---
title: DDoS
status: draft
attack:
  - T1498.001
  - T1498.002
  - T1499
animation: flood
sources:
  - name: "MITRE ATT&CK: Network Denial of Service"
    url: https://attack.mitre.org/techniques/T1498/
  - name: "OWASP: Denial of Service cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html
  - name: "RFC 4732: Internet Denial-of-Service Considerations"
    url: https://www.rfc-editor.org/info/rfc4732
---

A denial of service attack steals nothing. It fills the door so that nobody else gets through. With thousands of helpers it becomes distributed, a DDoS.

## You will be able to

- Tell three kinds of attack apart by what they use up
- Explain reflection and amplification
- Prepare before it happens, because during it is too late

## Three things that can run out

| Kind | Uses up | Example |
| --- | --- | --- |
| Volume | The line to the internet | A flood of answers that nobody asked for |
| Protocol | The memory of firewalls and servers | Half-open TCP connections, a SYN flood |
| Application | Processor and database | A search that takes five seconds, asked a thousand times |

The first is measured in gigabits, the last in requests. A single laptop can stop a weak application with the last one, and no firewall notices.

## Where the traffic comes from

A **botnet** is a crowd of infected devices: cameras, routers, computers. They follow orders from one place.

**Reflection** lets innocent servers do the work. The attacker sends a small question with your address as the sender, and the answer goes to you. If the answer is much bigger than the question, that is **amplification**. Forgotten DNS, NTP and memcached servers have been used this way. So part of the defence is making sure that yours can't be used against others.

## What red does

Often blackmail: a short attack as proof, then a letter. Sometimes politics, sometimes a competitor, sometimes noise that hides something else. While everyone looks at the website, someone signs in at another door.

Testing this needs special care. Nobody runs a flood in a normal assessment. It would hit providers and neighbours who never agreed.

## What blue sees

A full line while the servers are nearly idle, answers without questions, very many new connections that are never finished, or one expensive page that is called again and again. Know your normal numbers, or you won't recognise strange ones.

## Before it happens

1. Know whom to call at your provider, and have the contract ready.
2. Put a large network, such as a content delivery network, in front of public pages, and hide the real address.
3. Limit how often one visitor may call expensive functions.
4. Keep a simple version of the site that needs no database.
5. Decide who may say "we don't pay", and write it down.

## Practice

Find the most expensive function of an application you know, for example a search or an export. Write down what one call costs in time, and what would limit someone who calls it all day.

## Check yourself

**The line is full, but the servers have nothing to do. Which kind is it?**

- [x] Volume
- [ ] Application
- [ ] Protocol

The traffic never reaches the servers. Only someone with a bigger line, such as your provider, can help.

**Why can a small question cause a big attack?**

- [ ] Because small packets are faster
- [x] Because open servers send large answers to the address that was forged
- [ ] Because it is encrypted

The attacker needs little bandwidth and stays hidden. The servers in the middle pay for the rest.

**What should be done during a DDoS besides keeping the site up?**

- [ ] Turn off all logs
- [ ] Send traffic back to the senders
- [x] Watch the other systems, because it may be a distraction

Attacks have been used to keep teams busy. Keep one person on everything else.
