---
title: VPN
status: draft
attack:
  - T1133
  - T1078
animation: vpnauth
sources:
  - name: "NIST SP 800-77r1: Guide to IPsec VPNs"
    url: https://doi.org/10.6028/NIST.SP.800-77r1
  - name: "MITRE ATT&CK: External Remote Services"
    url: https://attack.mitre.org/techniques/T1133/
  - name: "NIST SP 800-113: Guide to SSL VPNs"
    url: https://doi.org/10.6028/NIST.SP.800-113
---

A VPN puts a private road through a public city. It protects the traffic on the way, and it decides who may enter. Attackers care most about the second part.

## You will be able to

- Explain what a VPN protects, and what it doesn't
- Tell the main kinds apart
- Secure the gateway that everyone can reach

## What the tunnel does

A VPN wraps each packet into an encrypted one. Someone in the same café sees that your laptop talks to a gateway, and nothing else. At the gateway the wrapping comes off, and the packet goes on as if you sat in the office.

Three families are common:

- **IPsec** connects whole networks, such as two offices. It works below the applications.
- **TLS VPNs** look like normal web traffic and pass nearly every hotel network.
- **WireGuard** is newer and small. Its short code makes mistakes easier to find.

## What it doesn't do

The tunnel ends at the gateway. From there on your traffic is as readable as everybody else's. A VPN also doesn't check whether the laptop is healthy. If malware sits on it, the VPN carries the malware into the company, encrypted and welcome.

VPN services that promise privacy are something else. They hide your address from websites and move your trust from the internet provider to the VPN company.

## All, or only what is needed

With a **full tunnel**, everything goes through the company. With a **split tunnel**, only traffic for the company does. Split tunnels are faster, but the laptop then stands in two networks at once. Better than both is to give each person access to single applications instead of a network. That idea is called zero trust network access.

## What red does

The gateway stands on the open internet, day and night. Two ways lead in: a stolen password where no second factor is asked for, and a weakness in the gateway itself. Such weaknesses in VPN products have opened many large incidents of the last years, often within days after the news.

## What blue sees

- a sign-in from a country where nobody works, or two countries within an hour
- one account from two devices at the same time
- a sign-in at the gateway, followed by a scan of the network behind it
- new local accounts or changed settings on the gateway itself

Patch gateways before anything else, ask for a second factor from everyone, remove unused accounts, and send the logs of the gateway somewhere else.

## Practice

Draw the path of one web request from a laptop at home, once with a full tunnel and once with a split tunnel. Mark where the traffic is encrypted, and who could read it at each point.

## Check yourself

**What does a company VPN protect against?**

- [ ] Malware on the laptop
- [x] Someone who listens on the way between laptop and gateway
- [ ] A stolen password

The tunnel protects the way. The health of the laptop and the identity of the person need their own checks.

**A weakness in your VPN gateway is being used by attackers. A patch exists. What comes first?**

- [ ] Wait for the monthly update day
- [ ] Change every password
- [x] Install the patch, then look for signs that someone was faster

The gateway is reachable by everyone. After patching, check for changed settings and new accounts, because a patch doesn't remove someone who is in already.

**Why is access to single apps better than access to the network?**

- [x] A stolen account then opens one app and not everything behind the gateway
- [ ] It needs no encryption
- [ ] It works without an account

The less someone can reach, the less can go wrong.
