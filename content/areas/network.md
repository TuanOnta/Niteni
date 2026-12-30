---
title: Network security
order: 2
side: build
about: "Who may talk to whom, over which path, and how to see it."
lessons:
  - network-monitoring
  - firewalls-and-proxies
  - segmentation-and-zero-trust
  - vpn
  - network-access-control
  - wifi-security
  - bluetooth-and-radio
  - email-authentication
  - ddos
  - routing-security
  - hardening-systems
sources:
  - name: "RIPE NCC: how YouTube was hijacked"
    url: https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/
  - name: "RFC 5737: IPv4 Address Blocks Reserved for Documentation"
    url: https://www.rfc-editor.org/info/rfc5737
  - name: "RFC 7208: Sender Policy Framework (SPF) for Authorizing Use of Domains in Email, Version 1"
    url: https://www.rfc-editor.org/info/rfc7208
---

## Cheat sheet

**If something doesn't connect,** ask in this order: Does the name have an address? Is there a way to it? Is the port open? Does the certificate fit? Does the application answer?

| Addresses | For |
| --- | --- |
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | Inside, never on the internet |
| 127.0.0.0/8 | This computer itself |
| 169.254.0.0/16 | Nobody gave me an address |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | Examples in documents |

| Size | Addresses |
| --- | --- |
| /32 | 1 |
| /24 | 256 |
| /16 | 65,536 |

| Mail | Answers |
| --- | --- |
| SPF | Which servers may send for this domain? |
| DKIM | Is it unchanged, and signed by this domain? |
| DMARC | What happens to mail that fails, and who hears about it? |

**A good firewall rule** has a source, a destination, a port, a reason, an owner and an end date. The last rule forbids everything else.

## Words

- **Firewall:** decides which connections may pass
- **Proxy:** makes the connection for you, and can look inside
- **NAT:** many computers share one public address
- **Segment, VLAN:** a part of the network with a border
- **Zero trust:** every request is checked, wherever it comes from
- **VPN:** an encrypted way through a foreign network
- **Flow:** who talked to whom, when and how much, without the content
- **BGP:** how networks tell each other which addresses they can reach
- **DDoS:** many computers together overload one
- **Beacon:** a program that calls home regularly

## What really happened

On 24 February 2008 at 18:47 UTC, Pakistan Telecom told its neighbours: "This part of YouTube's addresses is reached through us." That was wrong. A large provider passed it on, and the whole internet believed it. Routers prefer the more exact announcement, so visitors of YouTube ended up in Pakistan.

YouTube answered after 80 minutes with announcements that were even more exact. At 21:01, the provider took the wrong ones back.

**What stays:** nobody broke in. The system simply believed what it was told. That is why networks sign today which addresses are theirs, and check what others say.
