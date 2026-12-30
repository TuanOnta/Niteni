---
title: Network forensics
status: draft
attack:
  - T1071.001
  - T1048
  - T1041
  - T1071.004
animation: netforensic
sources:
  - name: "Wireshark user's guide"
    url: https://www.wireshark.org/docs/wsug_html_chunked/
  - name: Zeek documentation
    url: https://docs.zeek.org/en/current/
  - name: "MITRE ATT&CK: Application Layer Protocol"
    url: https://attack.mitre.org/techniques/T1071/
---

Attackers can clean a computer. They can't take back the packets that already went through your network. If someone wrote them down, the network is the witness who wasn't bribed.

## You will be able to

- Choose between packets, flows and logs
- Learn something from encrypted traffic
- Follow one computer through a network

## Three kinds of records

| Record | Like | Good | Bad |
| --- | --- | --- | --- |
| Full packets | A recording of the call | Everything is there | Huge, and very private |
| Protocol logs | A summary of the call | Names, files, certificates | Only what the tool understands |
| Flows | The phone bill | Small, can be kept for months | No content |

Most teams keep flows for months, protocol logs for weeks, and packets only for hours. Zeek is a free tool for the second kind, and Wireshark is the usual one to open packets.

## What encryption leaves visible

The content is hidden, but the envelope isn't:

- the addresses, and often the **name** of the server at the start
- the certificate, in older versions of TLS
- how much goes in each direction
- the rhythm

More and more names are hidden too, because questions to DNS and the start of the connection can now be encrypted. Then your own DNS server and the endpoint become the better witnesses.

## Follow one computer

1. **Name:** which address did it have at that time? Addresses change, so ask the DHCP log.
2. **Questions:** what did it ask in DNS, and what was new?
3. **Connections:** which ones were long, regular or large?
4. **Neighbours:** did it talk to computers inside that it never talked to before?
5. **Others:** who else talked to the same address?

The fifth step turns one computer into the extent of the incident.

## Behind one address

Many computers share one address when they go out. The website sees only that one. To find the right computer inside, you need the log of the firewall that translated it, with the exact time and the port. Without that log, the trail ends at your own door.

## What red does

Hides in normal traffic: HTTPS to a well known service, on port 443, during working hours. Some send data in questions to DNS, because that is allowed nearly everywhere. Careful ones split a large amount into many small ones.

## What blue sees

A computer that uploads more than it downloads. Most people's traffic is the other way round. Very long names in DNS, hundreds of different ones below the same domain. A connection that goes directly to an address, without any question for a name before it.

## A word about privacy

Full packets contain letters, health and love. Record only where you may, for as short as possible, and write down who may open them.

## Practice

Install Wireshark on your own computer and record one minute, while you open one website. Find the DNS question, the start of the TLS connection and the name of the server. Then say what somebody in the same network could have learned about you.

## Check yourself

**The traffic was encrypted. What can you still find out?**

- [ ] Nothing
- [x] With whom, when, how long and how much
- [ ] The passwords that were used

The envelope is often enough to see an upload or a rhythm. The content has to come from one of the two ends.

**A website reports an attack from your public address. What do you need to find the computer?**

- [ ] The name of the website
- [ ] A new firewall
- [x] The log of address translation, with exact time and port

Hundreds of computers share that address. Only this log connects it to one of them.

**Which traffic from a laptop is worth a look?**

- [x] 4 GB going out on Saturday night, and almost nothing coming in
- [ ] 2 GB coming in while a film is shown
- [ ] Many short connections while someone reads the news

Normal use brings more in than it sends out. The reverse, at a strange hour, needs an explanation.
