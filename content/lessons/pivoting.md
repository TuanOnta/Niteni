---
title: Pivoting
status: draft
attack:
  - T1090
  - T1090.001
  - T1572
film: pivoting
sources:
  - name: "NIST SP 800-207: Zero trust architecture"
    url: https://doi.org/10.6028/NIST.SP.800-207
  - name: "MITRE ATT&CK: Proxy"
    url: https://attack.mitre.org/techniques/T1090/
  - name: "MITRE ATT&CK: Internal Proxy"
    url: https://attack.mitre.org/techniques/T1090/001/
  - name: "MITRE ATT&CK: Protocol Tunneling"
    url: https://attack.mitre.org/techniques/T1572/
---

A firewall blocks a laptop from reaching the archive. Minutes later the archive sees traffic from a workstation in the next room. The firewall may have applied its rule correctly both times.

## You will be able to

- Explain how a pivot changes network reach
- Distinguish port forwarding, a SOCKS proxy and a tunnel
- Connect two traffic records without assuming who sent them

## A machine with two neighbours

A pivot is an intermediate system used to reach something beyond the original connection. The workstation can talk to the laptop and the archive for separate business reasons. The design assumed that work arriving from one side would stop there.

A compromised workstation can relay traffic between those relationships. At the archive, the apparent source can be a machine that normally belongs there. The archive still decides whether the caller may sign in and what that identity can read.

## What red does

**Port forwarding** connects traffic arriving at a particular endpoint to a chosen destination. Think of a fixed connection between two services. The destination sees the forwarding side of the connection in a typical proxy arrangement.

A **SOCKS proxy** accepts a destination choice from a client for each request. Several destinations can therefore appear behind one relationship with the proxy. The proxy's permissions and network reach limit what it can contact.

A **tunnel** carries one conversation inside another protocol. An observer between the endpoints may see only the outer conversation. The endpoint where the inner traffic emerges can provide a much clearer account. A tunnel can carry a proxy's traffic, so these descriptions can both apply.

## What blue sees

Start with a flow record for each side. Compare source and destination addresses, ports, start and end times, byte counts and direction. Allow for buffering and protocol overhead. Identical byte counts are unlikely. Shared gateways can also change the source address.

On the workstation, match network events to the process, parent, account and start time. An approved management gateway regularly accepts and opens related connections. A document viewer doing the same needs an explanation. Check the archive's authentication and read records separately.

Restrict outbound traffic from workstations, put sensitive services behind approved gateways and require an identity at the destination. Log the initiating session at each gateway.

## Practice

Use three fictional flows. A client talks to a workstation from 10:00 to 10:08. The workstation contacts the archive at 10:02 and a printer at 11:00. Choose the stronger match, then name the process evidence needed to confirm it.

## Check yourself

**What changes first when traffic passes through a pivot?**

- [ ] The archive's password policy
- [ ] The user's group membership
- [x] Which systems the traffic can reach

Reachability and authority are separate.

**Which arrangement accepts a new destination choice per request?**

- [ ] A single fixed forward
- [x] A SOCKS proxy
- [ ] A local file share

The client tells the proxy which destination it wants.

**What strengthens the link between two overlapping flows?**

- [x] One unexpected process owns both connections
- [ ] The machines use the same clock
- [ ] Both involve a common port

Process ownership adds evidence beyond coincident timing.
