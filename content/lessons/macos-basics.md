---
title: macOS basics
status: draft
attack:
  - T1543.001
  - T1059.002
  - T1553.001
animation: edr
sources:
  - name: Apple Platform Security
    url: https://support.apple.com/guide/security/welcome/web
  - name: "MITRE ATT&CK: Launch Agent"
    url: https://attack.mitre.org/techniques/T1543/001/
  - name: "MITRE ATT&CK: Gatekeeper Bypass"
    url: https://attack.mitre.org/techniques/T1553/001/
---

Macs are common among developers and leaders, which makes them interesting targets. They are neither immune nor strange: underneath is a Unix system, with a few protections of its own.

## You will be able to

- Name the protections that macOS adds
- Find what starts by itself
- Know where macOS keeps its evidence

## A Unix system with its own rules

Files, users and permissions work much like on Linux, and `zsh` is the usual shell. Apple adds several layers on top:

- **Gatekeeper** checks that an app comes from a known developer and was scanned by Apple. That scan is called notarisation.
- **XProtect** looks for known malware.
- **System Integrity Protection** keeps even an administrator from changing the system itself.
- **TCC** is the system behind questions such as "Terminal would like to access files in your Documents folder". Without a yes, a program can't read them.
- **FileVault** encrypts the disk, and the **Keychain** holds passwords.

A file from the internet carries a mark called *quarantine*. Gatekeeper looks at files that have it.

## What starts by itself

macOS starts background programs from small settings files:

| Place | Runs as |
| --- | --- |
| `~/Library/LaunchAgents` | You, when you sign in |
| `/Library/LaunchAgents` | Every user, when they sign in |
| `/Library/LaunchDaemons` | Root, when the Mac starts |

Login items and profiles are two more places. Profiles come from device management, so a profile that nobody in your company made deserves attention.

## What red does

Few attackers break these protections. They ask the user to help: a fake update, a "cracked" app, or a web page that says "to continue, paste this line into Terminal". Whatever a person pastes there runs with that person's rights and never passes Gatekeeper. The usual goal is fast theft: browser cookies, the Keychain, crypto wallets and developer keys.

To stay, attackers write a launch agent with a name that sounds like Apple or Google.

## What blue sees

- new files in the launch folders, above all in the user's own
- `osascript` or `curl` started by an app that has no reason to
- a password window that isn't from macOS
- changes to the quarantine mark

The unified log (`log show`) holds a lot but not for long. A security agent that uses Apple's Endpoint Security framework records process starts and file changes as they happen.

## Practice

On a Mac, open System Settings, General, Login Items & Extensions. Find out which company made each background item. Without a Mac, write the three questions you would ask about an item called `com.google.update.plist` in somebody's own LaunchAgents folder.

## Check yourself

**A web page asks a user to paste a command into Terminal. Which protection does this avoid?**

- [ ] FileVault
- [x] Gatekeeper
- [ ] The password of the user

Gatekeeper checks downloaded apps. A command that the user types or pastes isn't a downloaded app. This is why such pages work.

**Where would malware put a program that should run as root when the Mac starts?**

- [ ] ~/Library/LaunchAgents
- [x] /Library/LaunchDaemons
- [ ] /Applications

Launch agents run as a user after signing in. Writing a daemon needs administrator rights, so a new one also says that someone gave them away.

**What does TCC protect?**

- [x] Private data, by asking before an app may use it
- [ ] The disk of a switched off Mac
- [ ] Apps from unknown developers

The other two are FileVault and Gatekeeper. Knowing which layer does what tells you which one failed.
