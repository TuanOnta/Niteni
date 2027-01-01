---
title: Windows privilege boundaries
status: draft
attack:
  - T1548.002
  - T1543.003
  - T1078.003
film: winbound
sources:
  - name: "Microsoft: which boundaries of Windows get repairs"
    url: https://www.microsoft.com/en-us/msrc/windows-security-servicing-criteria
  - name: "Microsoft: administrator protection"
    url: https://learn.microsoft.com/en-us/windows/security/application-security/application-control/administrator-protection/
  - name: "Microsoft: how User Account Control works"
    url: https://learn.microsoft.com/en-us/windows/security/application-security/application-control/user-account-control/how-it-works
  - name: "Windows Server: laps concepts overview"
    url: https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-concepts-overview
  - name: "MITRE ATT&CK: Bypass User Account Control"
    url: https://attack.mitre.org/techniques/T1548/002/
---

Windows separates people, programs and itself from each other. Some of these separations are walls. Others only look like one, and whoever knows the difference knows where to look first.

## You will be able to

- Name the levels of rights on a Windows computer
- Tell a real boundary from a helpful question
- Choose the changes that keep an ordinary account ordinary

## The levels

| Level | Can do |
| --- | --- |
| Sandbox | Very little. Browsers keep the code of websites in it |
| Ordinary account | Change its own files and settings |
| Administrator | Change this computer: programs, services, accounts |
| SYSTEM | The account of Windows itself. Many services use it |
| Kernel | Everything, and it decides what all others get to see |

## Walls, and what only looks like one

Microsoft publishes which boundaries it intends to repair when somebody finds a hole. Among them are the ones between two users, between a sandbox and the rest, between an ordinary program and the kernel, and between two virtual machines.

Just as useful is what the same page **doesn't** count as a wall:

- **From administrator to kernel.** An administrator may load drivers and turn protection off. So "you need to be an administrator for that" isn't a protection against an administrator.
- **User Account Control.** The question "Do you want to allow this app to make changes?" prevents accidents. A way around it isn't treated as a weakness that needs an update.
- **Windows Server containers.** They share one kernel, so they don't separate strangers.

Whoever works all day as a member of *Administrators* is therefore only one question away from full rights, and so is every program they start.

**Administrator protection** in Windows 11 builds a better wall here. The full rights belong to a hidden second account, are given for one task, and disappear with it. It is off until somebody turns it on.

## What red does

Looks for places where something higher up trusts something further down:

- a service whose program ordinary accounts may change
- a task that runs with high rights from a folder where everyone may write
- a password in a script or in a forgotten setup file
- the same local administrator password on every computer
- a missing update, or an old driver with a known weakness

This lesson leaves out how each of them is misused. A finding doesn't need it: show who may change what, and what runs with it.

## What blue sees

- A new service: event 7045 in the System log, or 4697 in the Security log.
- A new member of the local *Administrators* group: event 4732.
- Event 4688 says for each new process which kind of rights it got. Full rights, started from a mail or a browser, are worth a look.
- Sysmon event 6 shows every driver that is loaded.

## Keep the walls standing

1. People work without administrator rights. The few who need them get a second account.
2. **Windows LAPS** gives every computer its own local administrator password, and changes it by itself.
3. Services get an account with few rights. Only administrators may change what they start.
4. Drivers get updates too, and Windows blocks the ones that are known to be bad.

## Practice

On your own Windows computer, run `whoami /groups` in an ordinary terminal, and again in one that you started as an administrator. Compare the line with "Mandatory Label". Then open Services and choose three from programs that you installed. Which account does each of them use, and does it need that much?

## Check yourself

**Someone reports: "An administrator can turn off the protection of the kernel." Is that a hole in a boundary?**

- [ ] Yes, and an update will close it
- [x] No, an administrator already counts as trusted
- [ ] Only on servers

Microsoft names this step as one that isn't a boundary. The protection lies before it: few people should be administrators.

**Why isn't the question of User Account Control a wall?**

- [ ] It appears too rarely
- [ ] It can't be read by everyone
- [x] The person already has the full rights, and only confirms them

Someone who has no administrator rights needs another account. That is a wall.

**All laptops have the same local administrator password. What is the worst part?**

- [x] Whoever learns it on one laptop controls all of them
- [ ] It is hard to remember
- [ ] Updates stop working

One stolen laptop becomes the whole company. With LAPS, a password is worth exactly one computer.
