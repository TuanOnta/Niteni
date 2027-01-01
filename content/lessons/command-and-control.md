---
title: Command and control
status: draft
attack:
  - T1071
  - T1071.001
  - T1071.004
  - T1102
  - T1090.002
  - T1090.004
film: command-and-control
sources:
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "MITRE ATT&CK: Application Layer Protocol"
    url: https://attack.mitre.org/techniques/T1071/
  - name: "MITRE ATT&CK: Web Service"
    url: https://attack.mitre.org/techniques/T1102/
  - name: "MITRE ATT&CK: DNS"
    url: https://attack.mitre.org/techniques/T1071/004/
  - name: "MITRE ATT&CK: External Proxy"
    url: https://attack.mitre.org/techniques/T1090/002/
  - name: "MITRE ATT&CK: Domain Fronting"
    url: https://attack.mitre.org/techniques/T1090/004/
---

A workstation contacts a popular web service throughout the night. Each exchange is small and the pauses vary. What would distinguish an ordinary update check from a channel carrying instructions?

## You will be able to

- Explain the two directions of command and control
- Recognise why timing and destination reputation can mislead
- Link network activity to the program responsible

## A conversation after access

Command and control is the link between someone operating a compromised device and the software acting for them. One side communicates work. The other reports status or results. The compromised device may start the connection itself. A firewall that refuses unexpected incoming connections can still allow this conversation.

A periodic check for work is often called a beacon. A device with nothing to report may still contact the service repeatedly. A larger response followed by a change on the machine can be more informative than hundreds of empty exchanges.

## What red does

An attacker may use a **web channel** that resembles ordinary application traffic. Encryption can leave observers with timing, size and destination information while hiding the content. A familiar service may host both legitimate accounts and an account controlled by someone else.

A **DNS channel** carries information in name lookups or replies. A local resolver normally handles requests for many devices. An observer beyond it may see the resolver's address for every client. The original device matters when investigating unusual questions.

A **redirector** is an intermediary that forwards communications. The first destination visible from the device may be several steps away from the operator. A shared service can also act as a mailbox, with each side visiting at different times.

**Domain fronting** sends a request that names one host at the network and TLS layer while an internal field, such as the HTTP Host header, names a different, hidden destination. Some content delivery setups once forwarded the request according to that inner field, so traffic appeared to go to a large, reputable domain while actually reaching the attacker's service behind the same provider. Many providers have since closed this gap by routing on the outer name instead.

**Jitter** means variation in the time between check-ins. It can make a pattern less regular. Network delays, retries and legitimate scheduling also produce uneven gaps.

## What blue sees

Compare the process image, signer, parent and user with outbound connection times. In resolver logs inspect client address, query name, type, response code and answer size. In proxy records compare destination, method where visible, bytes in each direction and duration. Keep private message contents out of routine records. Fronting shows as an outer TLS server name that differs from the inner host field. The inner field is encrypted, so you can compare them only where your organisation inspects TLS traffic. Without that, start from the process and its timing.

Compare similar devices over the same period. Check for approved monitoring software and scheduled jobs. Limit outbound access by application need and preserve the link from resolver activity to the originating device.

## Practice

A fictional updater and a drawing tool both contact the same service overnight. Only the updater appears on comparable machines. Match each process to its parent and schedule. Explain what evidence would justify investigating the drawing tool further.

## Check yourself

**Why can a trusted domain still warrant review?**

- [ ] Its name proves malicious use
- [x] Different customers can control different accounts there
- [ ] All encrypted traffic carries instructions

Service reputation cannot identify the individual user.

**Why check the local resolver?**

- [ ] It records every web response
- [ ] It proves who controlled the destination
- [x] It can connect a lookup to the original client

Upstream observers may see only the resolver.

**What does irregular timing establish?**

- [ ] A human was present
- [ ] The channel is harmless
- [x] The gaps varied and need context

Both ordinary software and command channels can show jitter.
