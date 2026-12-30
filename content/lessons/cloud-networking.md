---
title: Cloud networking
status: draft
attack:
  - T1686.001
  - T1133
  - T1190
animation: cloudnet
sources:
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
  - name: "OWASP: Network Segmentation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Cloud Firewall"
    url: https://attack.mitre.org/techniques/T1686/001/
---

A cloud network is drawn with a few clicks, and opened to the world with one more. The ideas are the same as in a data centre. The speed of mistakes is new.

## You will be able to

- Explain private networks, subnets and security groups
- Find out why something is reachable from the internet
- Keep administration off the public internet

## The parts

- A **virtual network** (VPC, VNet) is yours alone. Nothing gets in unless you allow it.
- **Subnets** divide it. A *public* subnet has a way to the internet, a *private* one doesn't.
- A **security group** is a small firewall around each machine. It is stateful, so answers pass by themselves.
- A **load balancer** or gateway stands in front and takes visitors in.

A machine is reachable from outside when *all* of these are true: it has a public address, its subnet has a route to the internet, and the rules let the port through. Close one, and it is private.

## A good plan for a normal application

1. Only the load balancer is public.
2. Web servers stand in a private subnet and accept only the load balancer.
3. The database stands in another one and accepts only the web servers.
4. Nobody opens port 22 or 3389 to the internet. Administrators use the session service of the cloud, which needs an identity and writes a log.
5. Updates go out through one controlled exit.

Name the *groups* in the rules, not addresses: "from the web servers" stays true when machines change every hour.

## Private roads to cloud services

Storage and databases of the cloud have public addresses. With a **private endpoint**, your traffic to them stays inside. You can then also say: "this bucket only answers requests from my network". A stolen key alone is no longer enough.

## What red does

Looks for what is open to everyone: databases, dashboards, old test machines. After getting in, attackers change the rules, because that is one call to an API, or connect their own network to yours.

## What blue sees

**Flow logs** say which addresses talked to each other. The **audit log** says who changed which rule. The most useful alert is simple: *a rule now allows everyone on a port that isn't 80 or 443*. Better still, let a policy forbid such a rule from the start.

## Practice

Draw the network of a small shop in the cloud: load balancer, two web servers, one database, one administrator. Write the rules as sentences: "X accepts Y from Z". Then mark what would happen if the database got a public address.

## Check yourself

**A machine has a public address, but no rule allows any port. Can the internet reach its services?**

- [x] No, all conditions have to be true
- [ ] Yes, the address is enough
- [ ] Only at night

That is still no good state. One hasty rule later, it is open. Without a public address, two mistakes would be needed.

**Why use groups instead of addresses in rules?**

- [ ] Groups are encrypted
- [x] Machines come and go, and the rule stays right
- [ ] Addresses are secret

In a cloud, a web server may live for an hour. The rule should follow its role and not its address.

**How do administrators best reach servers?**

- [ ] With SSH open to everyone and a long password
- [ ] With a shared key
- [x] Through the session service of the cloud, with their own identity

No port is open, every session belongs to a person, and it can be recorded.
