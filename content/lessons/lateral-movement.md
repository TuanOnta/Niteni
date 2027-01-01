---
title: Lateral movement
status: draft
attack:
  - T1021
  - T1550.002
  - T1550.003
  - T1021.001
  - T1021.002
  - T1021.006
  - T1047
  - T1021.003
  - T1569.002
film: lateral
sources:
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "MITRE ATT&CK: Remote Services"
    url: https://attack.mitre.org/techniques/T1021/
  - name: "MITRE ATT&CK: Pass the Hash"
    url: https://attack.mitre.org/techniques/T1550/002/
  - name: "MITRE ATT&CK: Pass the Ticket"
    url: https://attack.mitre.org/techniques/T1550/003/
  - name: "MITRE ATT&CK: Windows Management Instrumentation"
    url: https://attack.mitre.org/techniques/T1047/
  - name: "MITRE ATT&CK: Distributed Component Object Model"
    url: https://attack.mitre.org/techniques/T1021/003/
  - name: "MITRE ATT&CK: Service Execution"
    url: https://attack.mitre.org/techniques/T1569/002/
  - name: Windows Security event 4624. Successful logon
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4624
  - name: Windows Security event 4688. Process creation
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688
  - name: "Microsoft Support: DCOM server hardening (KB5004442)"
    url: https://support.microsoft.com/help/5004442
---

A file server accepts a support account from a drawing workstation. The operator was elsewhere. How can a second computer recognise an account when nobody typed its password there?

## You will be able to

- Explain what pass-the-hash and pass-the-ticket reuse
- Distinguish a remote desktop from file access and management
- Connect a destination logon to the work that followed

## A second computer

Lateral movement takes an attacker from one system to another. The account can have the same rights on both. Three conditions matter. The second computer must be reachable, accept the proof of identity and allow that identity to use the requested service.

## What red does

With **pass-the-hash**, an attacker uses a stolen Windows password hash to answer an NTLM authentication challenge. The server checks the response. The password itself need never be recovered and the hash itself does not travel as the answer. Reusing a local administrator password across machines widens the damage. A related approach, sometimes called overpass-the-hash, uses that same hash to request a genuine Kerberos ticket instead, which can let the attacker reach services that only accept Kerberos.

With **pass-the-ticket**, the attacker reuses stolen Kerberos ticket material, including the associated session key. A service ticket applies to its intended service. A ticket-granting ticket can support requests for further tickets. The attacker relies on trust in an existing grant until it expires or other checks intervene.

## What happens at the destination?

Remote Desktop Protocol (RDP) gives an interactive desktop. Server Message Block (SMB) lets a client work with shared files. Windows Remote Management (WinRM) handles remote management requests. Windows Management Instrumentation (WMI) exposes management objects and actions, including through WinRM. The Distributed Component Object Model (DCOM) lets a client activate and call an object on a remote machine, and some of those objects can start a program on it. A client with SMB write access can also copy a program onto the target and use the service control manager to create and start a service that runs it, an approach associated with tools such as PsExec. A management job can run without a visible desktop.

## What blue sees

On the destination, Windows Security event 4624 records a successful logon when auditing is enabled. Check the account, source address, authentication package and logon type. Type 10 indicates a remote interactive session. Type 3 covers network access through several services.

Match the logon ID on that host to detailed share checks in 5145. A permission check alone cannot prove a complete file read. For management activity, compare WinRM or WMI Activity operational logs with process creation event 4688. Check the source process and any approved job at the same time. In the System log, event 7045 records that a service was installed. Match its file path to the file copied just before it. It doesn't prove that the service ran, so look for the process as well. DCOM leaves less direct evidence. Event 10036 names the account and client address, but only when Windows refuses a call with too weak protection. For a call that worked, compare the network logon with the process that started next.

An NTLM logon alone cannot tell how the response was produced. A Kerberos service logon can reuse a cached ticket. Restrict management to approved devices, give each machine a unique local administrator password and reduce NTLM use.

## Practice

Compare two invented sessions. Session A has type 3, a share check and a successful file read. Session B has type 10 and a desktop connection record. Label each service and underline what would still be unknown about the person using it.

## Check yourself

**Why can a stolen hash matter without the password?**

- [x] It can support a valid NTLM response
- [ ] It contains a desktop session
- [ ] It grants permission to every share

The server verifies proof derived from the secret.

**What limits a reused service ticket?**

- [ ] The number of open desktops
- [x] The intended service and validity period
- [ ] The last password change alone

A service ticket has a specific audience and lifetime.

**What helps distinguish SMB from WinRM after a type 3 logon?**

- [ ] The account name alone
- [ ] The logon type alone
- [x] A share check tied to that logon ID

Several services use network logons. The next action identifies the resource.
