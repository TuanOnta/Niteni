---
title: Windows privilege escalation
status: draft
attack:
  - T1053.005
  - T1543.003
  - T1574.010
  - T1548
  - T1134
  - T1134.001
  - T1134.002
  - T1548.002
  - T1574.001
  - T1068
  - T1574.009
  - T1552.001
  - T1552.002
film: windows-privilege-escalation
sources:
  - name: "Microsoft: which boundaries of Windows get repairs"
    url: https://www.microsoft.com/en-us/msrc/windows-security-servicing-criteria
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "MITRE ATT&CK: Scheduled Task"
    url: https://attack.mitre.org/techniques/T1053/005/
  - name: "MITRE ATT&CK: Windows Service"
    url: https://attack.mitre.org/techniques/T1543/003/
  - name: "MITRE ATT&CK: Services File Permissions Weakness"
    url: https://attack.mitre.org/techniques/T1574/010/
  - name: "MITRE ATT&CK: Abuse Elevation Control Mechanism"
    url: https://attack.mitre.org/techniques/T1548/
  - name: "MITRE ATT&CK: Access Token Manipulation"
    url: https://attack.mitre.org/techniques/T1134/
  - name: "MITRE ATT&CK: Bypass User Account Control"
    url: https://attack.mitre.org/techniques/T1548/002/
  - name: "MITRE ATT&CK: DLL"
    url: https://attack.mitre.org/techniques/T1574/001/
  - name: "MITRE ATT&CK: Exploitation for Privilege Escalation"
    url: https://attack.mitre.org/techniques/T1068/
  - name: "MITRE ATT&CK: Path Interception by Unquoted Path"
    url: https://attack.mitre.org/techniques/T1574/009/
  - name: "MITRE ATT&CK: Credentials in Registry"
    url: https://attack.mitre.org/techniques/T1552/002/
  - name: Windows Security event 4688. Process creation
    url: https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688
  - name: "Microsoft: Sysmon"
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
---

A clerk edits a file in the afternoon. At midnight a scheduled job changes a protected machine setting. The clerk never joins the administrators group. Which identity made the change?

## You will be able to

- Explain why control of a job's inputs can give greater rights
- Distinguish token abuse from elevation through a trusted program
- Link a privileged action to its earlier cause

## How Windows decides

A process has a primary access token. It describes the account, its groups and its privileges. A thread doing work for a client may temporarily use an impersonation token. Windows checks the effective token against the rights needed for an action. The person who started the work and the account that performs it can differ.

## What red does

**Weak services and scheduled tasks.** An attacker changes a job definition or a file it trusts. A service or scheduled task later runs the changed work with its own greater rights. Even a protected task definition gives poor protection if ordinary users can replace its inputs.

**DLL hijacking.** A dynamic link library (DLL) supplies code to a program. If a privileged program resolves a library name to an untrusted copy, that code runs inside the privileged process. The main program can still have a valid signature.

**Token abuse.** An attacker misuses another account's token to impersonate a client or start a process under that identity. An operation can succeed while the original user's group list stays exactly the same.

**UAC bypass.** User Account Control normally separates an administrator's everyday work from elevated work. Abuse of a trusted elevation path can avoid the expected prompt for a split-token administrator. This differs from granting an ordinary user administrator membership.

**Old drivers.** A signed driver may contain a flaw that exposes privileged kernel operations. Its signature establishes origin. It cannot promise that the code is safe.

**Unquoted service paths.** A service's executable path can contain a space with no quotes around it. Windows then tries each shorter segment in turn as a possible program before the full path. A writable folder earlier in that search order lets an ordinary user place a file there that the service launches instead, under the service's own rights. The path recorded in the registry never has to change.

**Stored credentials.** A script, a configuration file or a registry value can hold a password in the clear so that an unattended job signs in without a prompt. Reading that value gives an attacker the stored account's rights directly, without forging a token or touching the service at all.

## What blue sees

Where auditing allows, compare Security event 4698 for a new task and 4702 for an update with file changes and process creation in 4688. Check the creator, target account where available, parent and new process name. A thread can impersonate without creating a process.

Sysmon event 6 records driver loads. Event 7 can record library loads when enabled. Compare the path, signer and file digest with an approved version. A load alone cannot prove abuse. Protect job inputs, limit impersonation privileges, remove obsolete drivers and run services with only the rights they need. Check service binary paths for an unquoted space and review scripts and registry values for stored passwords.

## Practice

In a training log, match an afternoon file write to a midnight process using the path and file digest. Replace the afternoon entry with an approved update. Explain which facts still show elevation and which now support routine maintenance.

## Check yourself

**Why inspect a task's input if its definition never changed?**

- [ ] The definition contains every file edit
- [x] The task can run changed content with existing rights
- [ ] A new task must exist

Control over trusted input can cross the same boundary as control over the job.

**Why might impersonation leave no new 4688 event?**

- [x] An existing thread can change its effective identity
- [ ] Only drivers create processes
- [ ] Every token change requires a restart

Process auditing covers creation. A thread can continue inside the same process.

**A signed program loads an unusual DLL. What matters next?**

- [ ] The signature on the main program alone
- [ ] The application's scheduled start time
- [x] The library path and who could change its contents

The program's signature does not cover every library it loads.
