---
title: Protocol weaknesses
status: draft
attack:
  - T1557
  - T1557.001
  - T1689
film: protocol-weaknesses
sources:
  - name: "OWASP: Transport Layer Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
  - name: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3"
    url: https://www.rfc-editor.org/info/rfc8446
  - name: "MITRE ATT&CK: Adversary-in-the-Middle"
    url: https://attack.mitre.org/techniques/T1557/
  - name: "MITRE ATT&CK: Name Resolution Poisoning and SMB Relay"
    url: https://attack.mitre.org/techniques/T1557/001/
  - name: "MITRE ATT&CK: Downgrade Attack"
    url: https://attack.mitre.org/techniques/T1689/
  - name: Windows Security event 4624. Successful logon
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4624
---

A laptop asks for a familiar file share. A different machine answers and the real server later records the laptop user's account. The user never typed a password on that second machine.

## You will be able to

- Explain how a false name reply can put someone in the middle
- Distinguish NTLM relay from reuse of a stolen secret
- Identify evidence of weaker protection than policy requires

## Names, peers and messages

A name service suggests where to connect. Authentication tells each side something about its peer. Integrity protection helps detect changes to messages. These decisions happen at different times. Getting a plausible address says little about the machine that actually answered.

## What red does

In a **machine-in-the-middle** attack, an intermediary sits between two parties that expect a direct conversation. Depending on the protections in place, it may observe, forward or alter messages. Properly authenticated encryption can prevent meaningful changes even when the network path is hostile.

Link-Local Multicast Name Resolution (LLMNR) lets a device ask nearby systems about a name. Where that fallback is enabled, a dishonest neighbour can claim the name. This is name spoofing. A misspelling can explain why the question arose in the first place.

**NTLM relay** forwards a live challenge and response between a client and a different accepting service. The intermediary need never learn the password. The risk arises when authentication is insufficiently tied to the intended service or channel and the destination accepts the resulting actions.

A **downgrade** makes peers settle for weaker protection than they could otherwise use. Optional security and support for older clients create room for this failure. A truly old device can produce a similar result without interference.

## What blue sees

Compare local name queries and responder addresses with the managed name service. Follow the client's next connection. On a Windows destination, inspect successful logon event 4624 for the account, source address and authentication package. Compare the address with the client's own peer record.

Check negotiated protocol version and whether signing was required and active. Look for a sudden change across similar clients. Disable unnecessary local name fallback, require SMB signing for file sharing and enforce channel binding where supported. Monitor necessary exceptions.

## Practice

Compare two sample connections to the same share. Both use NTLM. One reaches the expected server directly. The other follows a local reply and the server sees a third device. Draw the two paths and identify where signing evidence would change your assessment.

## Check yourself

**What does a false local reply change first?**

- [x] The destination the client contacts
- [ ] The server's permissions
- [ ] The user's password

A name reply directs traffic before access is decided.

**Why might a relay succeed without a stolen hash?**

- [ ] The file share is public
- [ ] The account has no password
- [x] A live exchange supplies the proof

The intermediary passes authentication between peers.

**What makes an older protocol more suspicious?**

- [x] The same peers previously required stronger protection
- [ ] An old client always used it
- [ ] An administrator documented an exception

An unexpected change calls for checking negotiation against policy.
