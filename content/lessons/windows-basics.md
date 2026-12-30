---
title: Windows basics
status: draft
attack:
  - T1059.001
  - T1547.001
  - T1112
animation: edr
sources:
  - name: "Microsoft: Sysmon"
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
  - name: "MITRE ATT&CK: PowerShell"
    url: https://attack.mitre.org/techniques/T1059/001/
  - name: CIS Benchmarks
    url: https://www.cisecurity.org/cis-benchmarks
---

Windows runs most office computers and the identity system behind them. Once you know accounts, processes, the registry and event logs, its alerts start to make sense.

## You will be able to

- Explain accounts, groups and administrator rights
- Know the usual places where programs start by themselves
- Read the most useful event IDs

## Accounts and rights

An account can be **local**, known only to one computer, or belong to a **domain** or to Entra ID, known to the whole company. Rights come from groups. A member of the local group *Administrators* controls that one computer. A member of *Domain Admins* controls all of them.

When an administrator signs in, Windows gives them two sets of rights: an ordinary one for daily work and a full one. The question "Do you want to allow this app to make changes?" switches to the full one. This is User Account Control.

## Processes and services

Every program runs as a process with a parent. `winword.exe` starts when you open a document, and its parent is the desktop. If Word itself starts `powershell.exe`, something in the document did that. **Parent and child** are the most useful pair of facts on Windows.

Services run in the background, often with the rights of *SYSTEM*, which is more than an administrator.

## The registry

The registry is a big tree of settings. Attackers like it for one reason: some keys tell Windows what to start at every sign-in, for example:

`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`

Other places with the same effect are the startup folder, scheduled tasks and services.

## PowerShell

PowerShell is a shell and a language that administrators use all day. Attackers use it for the same reason: it is already there, and it can do everything. Blocking it breaks real work. Logging it (event 4104 holds the script itself) makes misuse visible.

## Events worth knowing

| Event ID | Log | Says |
| --- | --- | --- |
| 4624 and 4625 | Security | Someone signed in, or failed to |
| 4672 | Security | Someone signed in with special rights |
| 4688 | Security | A process started (has to be turned on) |
| 4697 or 7045 | Security or System | A service was installed |
| 4104 | PowerShell | A block of a script that ran |

The free tool **Sysmon** adds more detail, such as the hash of a program and its network connections.

## Practice

On your own Windows computer, open Event Viewer and find a 4624 event of today. Look for the account, the logon type and the source. Then open Task Scheduler and find one task you didn't know about. What does it start?

## Check yourself

**Which pair is most suspicious?**

- [ ] explorer.exe starts chrome.exe
- [x] winword.exe starts powershell.exe
- [ ] services.exe starts svchost.exe

A document has no reason to start a shell. The other two happen on every computer, every day.

**Event 4625 appears 300 times in a minute for 300 different accounts. What does it suggest?**

- [ ] One person forgot a password
- [x] Someone tries one or two passwords on many accounts
- [ ] A computer restarted

One forgotten password gives many failures for one account. Many accounts at once is password spraying.

**Why not simply forbid PowerShell?**

- [x] Administrators and management tools depend on it
- [ ] It can't be logged
- [ ] Attackers never use it

Restrict who may use it and log what it does. That keeps the work going and makes misuse visible.
