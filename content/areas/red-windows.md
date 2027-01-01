---
title: "Red: Windows and Active Directory"
order: 17
side: red
about: "From one account to the whole company, and where to stop it."
lessons:
  - windows-privilege-boundaries
  - windows-privilege-escalation
  - lateral-movement
  - kerberos-weaknesses
  - delegation-and-permission-paths
  - certificate-services
  - hybrid-identity
sources:
  - name: January 2024 identity incident review
    url: https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "Microsoft Learn: hybrid identity"
    url: https://learn.microsoft.com/en-us/entra/identity/hybrid/whatis-hybrid-identity
---

## Cheat sheet

- Name the caller, the effective identity and the object that changed.
- Trace group membership and inherited rights. Check service identities separately.
- Distinguish a ticket request, an accepted session and a successful action.
- After revocation, account for old sessions, certificates and application grants.

## Words

- **Token** carries a Windows security context.
- **Delegation** gives limited authority to act for another party.
- **Enrollment** is the process of requesting a certificate.
- **Tenant** is a separately administered identity environment.

## What really happened

In January 2024 a software provider described how an intrusion involving a legacy test tenant reached corporate email. An older application had elevated access to the corporate environment. The test label gave little indication of the authority involved.

Include application permissions when drawing the boundary between test and production. Record the owner who can remove each grant.
