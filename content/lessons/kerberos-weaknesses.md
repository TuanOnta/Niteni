---
title: Kerberos weaknesses
status: draft
attack:
  - T1558
  - T1558.003
  - T1558.004
  - T1558.001
  - T1558.002
film: kerberos-weaknesses
sources:
  - name: "Microsoft Learn: Kerberos policy"
    url: https://learn.microsoft.com/en-us/windows/win32/secauthn/kerberos-policy
  - name: "RFC 4120: The Kerberos Network Authentication Service (V5)"
    url: https://www.rfc-editor.org/info/rfc4120
  - name: "MITRE ATT&CK: Steal or Forge Kerberos Tickets"
    url: https://attack.mitre.org/techniques/T1558/
  - name: "MITRE ATT&CK: Kerberoasting"
    url: https://attack.mitre.org/techniques/T1558/003/
  - name: "MITRE ATT&CK: AS-REP Roasting"
    url: https://attack.mitre.org/techniques/T1558/004/
  - name: "MITRE ATT&CK: Golden Ticket"
    url: https://attack.mitre.org/techniques/T1558/001/
  - name: "MITRE ATT&CK: Silver Ticket"
    url: https://attack.mitre.org/techniques/T1558/002/
  - name: Windows Security event 4768. Kerberos authentication tickets
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4768
  - name: Windows Security event 4769. Kerberos service tickets
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4769
---

A workstation requests tickets for a dozen services it has never used. None of the services records a visit. What could someone gain from the tickets alone?

## You will be able to

- Explain which account protects each kind of ticket
- Distinguish two forms of roasting from two kinds of forgery
- Follow a request from the domain controller to the service

## Who trusts whom?

The Key Distribution Center (KDC) runs on a domain controller. At sign-in the client normally proves its identity first. This is called pre-authentication. The KDC issues a ticket-granting ticket (TGT), protected by the domain's krbtgt key.

The client uses the TGT to ask for a ticket to a named service. Part of that ticket is protected by the service account's key. The client presents the ticket and fresh proof to the service. The application still decides which records the user may read.

## What red does

**Kerberoasting** exploits the difference between receiving a ticket and using the service. An attacker with a domain session can obtain ordinary service tickets. The protected part lets someone assess password guesses away from the domain controller. A weak service password can expose all the rights of that account. Those guesses leave no stream of failed domain sign-ins.

**AS-REP roasting** concerns the first exchange. If an account is exempt from pre-authentication, the KDC can return a reply before the requester proves identity. Part of that reply depends on the user's secret. A weak password puts that user at risk even if they never sign in.

**Forgery** requires much deeper compromise. A golden ticket is a forged TGT backed by a compromised krbtgt key. It can affect many services in the domain. A silver ticket is a forged service ticket tied to a compromised service key. Its reach depends on which services share that key and what additional validation they perform.

## What blue sees

With Kerberos auditing enabled, compare successful Security events 4768 for TGT requests and 4769 for service ticket requests. In 4768, a pre-authentication type of zero deserves a check against approved exceptions. In 4769, group service names by requesting account, client address and time. A new inventory job can also cause a burst.

Compare service logons with ticket history across controllers. Cached tickets, missing logs and different clocks can explain gaps. A gap alone cannot identify a forgery. Restore pre-authentication where possible, use managed service accounts with long random secrets and protect domain controllers.

## Practice

In an invented audit, a client has one 4768 at 08:00, twelve successful 4769 records at 08:03 and one archive read at 08:04. Mark which records support ticket issue and which support use. Repeat with an approved inventory job on the same client.

## Check yourself

**Why might roasting leave few failed logons?**

- [ ] Every attempt opens a service session
- [ ] The application logs all guesses instead
- [x] Guesses can be assessed away from the controller

Only the original exchange has to reach the KDC.

**Which change addresses AS-REP exposure most directly?**

- [ ] Shorter archive sessions
- [ ] More service logging
- [x] Requiring pre-authentication

The client must prove identity before the sensitive reply is issued.

**Why can a golden ticket affect several services?**

- [x] The domain trusts the key behind the TGT
- [ ] One archive read grants domain rights
- [ ] All services share a password

The TGT is used to request further tickets across the domain.
