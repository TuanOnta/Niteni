---
title: Network monitoring
status: draft
attack:
  - T1071.001
  - T1573
  - T1041
animation: beacon
sources:
  - name: Zeek documentation
    url: https://docs.zeek.org/en/current/
  - name: "NIST SP 800-94: Guide to Intrusion Detection and Prevention Systems (IDPS)"
    url: https://doi.org/10.6028/NIST.SP.800-94
  - name: "MITRE ATT&CK: Web Protocols"
    url: https://attack.mitre.org/techniques/T1071/001/
---

Attackers can hide on a computer. It is much harder to hide on the network, because sooner or later they have to talk to someone.

## You will be able to

- Choose between flow data, protocol logs and full packets
- Recognise a beacon
- Say what encryption hides, and what it leaves visible

## Three depths

| Source | Shows | Costs |
| --- | --- | --- |
| Flow data | Who talked to whom, when, how long, how much | Little. Keep it for months |
| Protocol logs | Names, addresses of pages, certificates, file types | Some. The best value for most |
| Full packets | Everything | A lot. Keep days, at a few places |

Flow data answers the first question of every incident: *who else talked to this address?* Tools such as **Zeek** turn traffic into protocol logs. **Suricata** compares traffic with known patterns and raises alerts.

## Where to listen

Traffic to the internet passes one place, so start there. But an attacker who moves from one server to the next never passes it. A second sensor belongs in front of your most important servers.

## Encryption hides less than you think

Nearly all traffic is encrypted. You can't read the letter, but you still see the envelope: addresses, times, sizes, the certificate, often the name of the server, and the way a program starts its conversation. For many questions that is enough.

## The heartbeat of malware

Malware asks its server for orders, again and again. This regular call is a **beacon**. Good ones vary the time a little, so look at the pattern of a whole day:

- one device, one rare address, day and night
- small questions, small answers, now and then a big one
- a domain that is new, or that nobody else in the company visits
- no person at the computer

Update services do the same. Frequency alone proves nothing, but a regular call to a *rare* place is a strong lead.

## What red does

Uses ordinary web traffic and well-known cloud services, talks only during office hours, and sends stolen data in small pieces. The goal is to look boring.

## What blue does

Compares with yesterday. Which servers talked to the internet for the first time today? Which device sent ten times more than usual? Then goes from the network to the device: which *program* made that connection?

## Practice

Record one minute of your own traffic with Wireshark while you open a single web page. How many different servers did your browser talk to? Which names can you still read although everything is encrypted?

## Check yourself

**You need to know which computers talked to an address three months ago. Which source helps?**

- [x] Flow data
- [ ] Full packets
- [ ] The browser history of one user

Only flow data is small enough to be kept that long, and it covers every device.

**A laptop calls the same rare domain every 60 seconds, all night. What next?**

- [ ] Block the domain, and close the case
- [x] Find the program that makes the call
- [ ] Ignore it, because it is encrypted

The program tells you whether it is malware or a forgotten tool. If you only block it, you warn the attacker and learn nothing.

**What can you still see of an HTTPS connection?**

- [ ] The password that was typed
- [ ] The text of the page
- [x] Its times, sizes, addresses and certificate

The content is hidden. The pattern around it is often enough to find something strange.
