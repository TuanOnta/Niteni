---
title: Delegation and permission paths
status: draft
attack:
  - T1098
  - T1222.001
film: delegation-and-permission-paths
sources:
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "Windows Server: kerberos constrained delegation overview"
    url: https://learn.microsoft.com/en-us/windows-server/security/kerberos/kerberos-constrained-delegation-overview
  - name: "MITRE ATT&CK: Account Manipulation"
    url: https://attack.mitre.org/techniques/T1098/
  - name: "MITRE ATT&CK: Windows Permissions"
    url: https://attack.mitre.org/techniques/T1222/001/
  - name: Windows Security event 5136. Directory object changes
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-5136
  - name: Windows Security event 4769. Kerberos service tickets
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4769
---

A support group cannot read the archive. It can change which servers the archive trusts. That difference matters as much as membership in the archive's own readers group.

## You will be able to

- Explain three forms of Kerberos delegation
- Recognise object rights that can change access indirectly
- Trace a delegated read back to a change in trust

## When one service speaks for a user

A reader opens a report in a portal. The portal needs a file from an archive. If it always asks as itself, the archive cannot easily apply each reader's permissions. Delegation lets a service ask on a user's behalf.

**Unconstrained delegation** can leave a reusable forwarded ticket-granting ticket with the front service for eligible users. Compromise of that service can therefore affect many destinations.

**Constrained delegation** names the back-end services to which the front service may delegate. The list sits on the front service's account. A short list can still include a very powerful destination.

**Resource-based constrained delegation** moves that choice to the receiving resource. The archive's directory object identifies which services may act for others. Who can edit that object now matters to everyone who uses the archive.

## What red does

An attacker abuses trust already granted to a compromised service or changes trust using excessive directory rights. An attack path is a sequence of permissions that makes a sensitive action possible. Each link can look ordinary in isolation.

A group might control membership of another group. Its members might have broad write access to a computer object. Rights to change the permission list, often called WriteDACL, can let someone grant further access. Ownership changes can put control of those permissions in new hands. Check inherited rights as well as entries attached directly to the object.

A background process called SDProp periodically reapplies a protected template's permissions to members of sensitive groups, through an object called AdminSDHolder. Someone who can edit that template's own permissions gains a standing grant that SDProp then copies onto every protected account on its own schedule, including accounts added to a sensitive group afterwards. Removing the attacker's direct group membership does not undo a change made this way.

## What blue sees

When directory change auditing covers the object, Security event 5136 can show the subject, object name, attribute and added or removed value. Pair related changes by correlation ID. Check that the person approving a delegation change understood the destination. Apply the same check to the AdminSDHolder object itself: an edit there is rare and deserves review regardless of who made it.

Compare service ticket requests in 4769, including transited services when populated, with the archive's own read log. A configuration change establishes a possibility. A successful read establishes use. Separate support duties from control of trust, restrict sensitive accounts from delegation and remove stale grants.

## Practice

Sketch three links from Support through Portal to Archive. Mark who owns each decision. Remove the portal's grant but leave Support able to restore it. Explain why a second repair is needed and which routine report should still open.

## Check yourself

**Where is resource-based delegation controlled?**

- [ ] In the report file
- [ ] In the reader's browser
- [x] On the receiving resource's account

The receiving side names its trusted delegates.

**Why review WriteDACL on an object with no sensitive data?**

- [ ] It grants a ticket automatically
- [ ] It records all reads
- [x] It can change who controls that object

Control of permissions can lead to further rights.

**What best supports actual use of a changed grant?**

- [ ] An edit alone
- [ ] A proposed change
- [x] A matching delegated session and archive read

The service records what happened after the change.
