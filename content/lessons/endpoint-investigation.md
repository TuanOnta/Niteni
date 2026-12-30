---
title: Endpoint investigation
status: draft
attack:
  - T1059
  - T1204.002
  - T1547.001
  - T1218
animation: endpoint
sources:
  - name: "Microsoft: Sysmon"
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
  - name: "MITRE ATT&CK: Command and Scripting Interpreter"
    url: https://attack.mitre.org/techniques/T1059/
  - name: "NIST SP 800-83r1: Guide to malware incident prevention and handling for desktops and laptops"
    url: https://doi.org/10.6028/NIST.SP.800-83r1
---

Most attacks have to run something on a computer. Every program has a parent, a command line and a time. Together they tell the story, if you read them as a family tree.

## You will be able to

- Follow a chain of processes up and down
- Judge a command line by its context
- Isolate a computer without destroying evidence

## Read the tree

Programs start programs. Explorer starts Word, a service starts a helper. After a while you know the usual families. Then the strange ones stand out:

- Word or a PDF reader starts a shell
- a web server starts `whoami`
- a program runs from a downloads or temporary folder
- `svchost.exe` has a parent other than `services.exe`

Always go **up** first: how did this begin? Then **down**: what did it do?

## Six facts about each process

1. **Parent:** who started it?
2. **Command line:** with which words?
3. **User:** a person, or the system?
4. **Path:** where does the file lie?
5. **Signature:** who made it, and is it the real one?
6. **Connections:** whom did it talk to?

The name alone says nothing. Everyone can call a file `svchost.exe`. Attackers also use real tools of the system, such as PowerShell, `certutil` or `rundll32`. This is called living off the land. The tool is fine, its use isn't.

## Where the facts come from

An endpoint agent (EDR) records them for you. Without one, Windows writes event 4688 for a new process, and its command line if you turn that on. Microsoft's free tool Sysmon gives more:

| Sysmon event | Shows |
| --- | --- |
| 1 | A process started |
| 3 | It made a connection |
| 11 | It created a file |
| 13 | It changed a value in the registry |
| 22 | It asked for a name in DNS |

## What red does

Starts from something normal, uses tools that are already there, and leaves something behind that survives a restart: a Run key, a scheduled task, a service. Then the attacker looks around: which user am I, which computers are near?

## What blue does

- **Look for the way back in** before you clean. One forgotten scheduled task, and they return.
- **Isolate, don't switch off.** Isolation cuts the network and keeps the memory, where keys and hidden code may still be.
- **Search the others.** The same hash, the same path, the same address: on how many computers?

A single infected laptop is a task. Five laptops with the same entry are an incident.

## Practice

On your own Windows computer, open Process Explorer from Microsoft and find the parent of your browser. On Linux or macOS, use `ps -ef` or a process viewer. Choose three processes that you don't know, and find out what they are.

## Check yourself

**`svchost.exe` runs from a user's downloads folder. What do you think?**

- [ ] It belongs to Windows, so it is fine
- [x] The name is right and the place is wrong, so someone is hiding
- [ ] It is an old version

The real one lies in the system folder. Path, parent and signature are harder to fake than a name.

**Why isolate a computer and not turn it off?**

- [ ] It starts faster afterwards
- [ ] The user can go on working
- [x] Its memory stays, while the attacker loses the connection

Hidden code, keys and open connections exist only in memory. They are gone after a shutdown.

**PowerShell is a normal tool of Windows. When is it suspicious?**

- [x] When its parent, its user or its command doesn't fit
- [ ] Always
- [ ] Never, because Microsoft signs it

Administrators use it every day. A document that starts it with a hidden window is another matter.
