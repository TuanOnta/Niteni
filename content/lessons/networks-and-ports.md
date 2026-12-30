---
title: Networks and ports
status: draft
attack:
  - T1046
animation: tcp
sources:
  - name: "Nmap: port scanning basics"
    url: https://nmap.org/book/man-port-scanning-basics.html
  - name: "RFC 9293: Transmission Control Protocol (TCP)"
    url: https://www.rfc-editor.org/info/rfc9293
  - name: "MITRE ATT&CK: Network Service Discovery"
    url: https://attack.mitre.org/techniques/T1046/
---

Almost every attack and every defence happens on a network. If you know how two computers start a conversation, you can read a firewall rule, a scan result and an alert without guessing.

## You will be able to

- Explain what an address, a port and a protocol are
- Tell open, closed and filtered ports apart
- Say what a service version and TLS version tell you, and what they don't

## Addresses, ports and services

Every device on a network has an **address**, such as `192.0.2.10`. One device usually offers several services, so each service waits at a numbered door: a **port**. A web server waits at port 443, a mail server at port 25, remote administration of Linux at port 22.

The number is only a habit. Nothing stops someone from running a web server at port 22. That is why tools ask the service itself what it is, instead of trusting the number.

A **protocol** is the set of rules for the conversation. Two of them carry nearly everything:

- **TCP** first sets up a connection and then checks that every piece arrives. Websites, mail and file shares use it.
- **UDP** just sends. It is quick and simple, and nobody promises that anything arrives. DNS, video calls and time servers use it.

## How a TCP connection starts

Three small messages open every TCP connection. The client sends `SYN` ("may I?"). The server answers `SYN-ACK` ("yes, may I too?"). The client closes the circle with `ACK` ("yes"). Only then does real data flow.

The answer to that first `SYN` tells you the state of a port:

| Answer | State | What it means |
| --- | --- | --- |
| `SYN-ACK` | Open | A service is waiting here |
| `RST` | Closed | The device is there, but nothing waits at this port |
| Nothing, or an error from a device in between | Filtered | Something, usually a firewall, stopped the question |

With UDP there is no such answer. Silence can mean that the port is open, or that something dropped the question, so results are less certain and scans take longer.

## What red does

An attacker who reaches a new network first asks which devices exist and which doors are open. This is network service discovery. Every open door is a possible way in, and an old version behind it is a better one.

## What blue sees

One device that talks to many ports of one server, or to one port of many servers, within a short time. Firewalls log the blocked attempts, and servers can log connections that open and close without a request. Slow scans hide better, because each single attempt looks harmless.

The best defence is boring: close what nobody uses, and let only the people who need a service reach it.

## Practice

On your own computer, list which ports are waiting for connections. On Windows use `netstat -ano`, on Linux `ss -tlnp`, on macOS `lsof -iTCP -sTCP:LISTEN`. Find out which program owns each one, and whether it has to be reachable from other devices.

## Check yourself

**A scan says that port 445 is filtered. What do you know for sure?**

- [ ] The service on it is safe
- [x] Something stopped the question before an answer came back
- [ ] Nothing runs on this port

A firewall or another device dropped the question. A service may well be waiting behind it, and someone inside the network may still reach it.

**Why is a scan of UDP ports less certain than one of TCP ports?**

- [ ] UDP ports are encrypted
- [ ] UDP has no port numbers
- [x] An open UDP port often says nothing at all

UDP has no greeting. Silence can mean open or filtered, so the tool has to guess or to send a question that the service understands.

**A service on port 8080 answers like a web server. What should you write down?**

- [x] The port, and what the service said about itself
- [ ] That port 8080 is always a web server
- [ ] Only the port number, because it identifies the service

Port numbers are habits. What the service answers is evidence, so note both, together with the time.
