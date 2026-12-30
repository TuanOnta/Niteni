---
title: Linux basics
status: draft
attack:
  - T1059.004
  - T1053.003
animation: logs
sources:
  - name: "Linux manual: the file system"
    url: https://man7.org/linux/man-pages/man7/hier.7.html
  - name: "MITRE ATT&CK: Unix Shell"
    url: https://attack.mitre.org/techniques/T1059/004/
  - name: "NIST SP 800-123: Guide to general server security"
    url: https://doi.org/10.6028/NIST.SP.800-123
---

Most servers, cloud machines and security tools run Linux. You need surprisingly few ideas to find your way: files, users, processes and logs.

## You will be able to

- Find your way through the file system
- Read who may do what with a file
- Know where to look first when a server behaves strangely

## Everything is a file

Linux has one tree that starts at `/`. A few places tell you most of what you want to know:

| Place | Holds |
| --- | --- |
| `/etc` | Settings of the system and its services |
| `/var/log` | Logs |
| `/home` and `/root` | Files of people, and of the administrator |
| `/tmp` | Temporary files that everyone may write |
| `/usr/bin` | Programs |

## Users and permissions

Every file has an owner, a group and three sets of rights: for the owner, for the group and for everyone else. In `-rw-r-----` the owner may read and write, the group may read, and nobody else may do anything.

The user `root` may do everything. People should use their own account and ask for more with `sudo`, because then the log says who it was. A file with the **setuid** bit runs with the rights of its owner. If that is root, a mistake in the program is a way up.

## Processes, services and schedules

`ps aux` shows what runs, and under which user. Services are started by **systemd**; `systemctl list-units --type=service` lists them. Programs that run on a schedule are in **cron** or in systemd timers.

## Logs

Services write to the journal (`journalctl -u ssh --since today`) or to files in `/var/log`. Sign-ins are in `auth.log` or `secure`, depending on the distribution. A server that sends its logs somewhere else at once keeps them honest, because an attacker with root can change what is on the machine.

## What red does

Looks for a file with a password in it, a program with setuid, a schedule that runs a script which anyone may change, and an SSH key that opens the next server. To stay, an attacker adds a key to `authorized_keys`, a line to cron, or a new service.

## What blue sees

New files in `/etc/cron.d` and `/etc/systemd/system`, changed `authorized_keys`, a shell started by a web server, and programs that run from `/tmp`. The audit system (`auditd`) can record these as they happen.

## Practice

In a virtual machine or in WSL, find five places where a program can be started automatically. For each, write down the command that lists what is there now. This list is your first check on any suspicious server.

## Check yourself

**A file shows -rwxr-xr-x and belongs to root. Who may change it?**

- [ ] Everyone
- [ ] Everyone in the group
- [x] Only root

The first three letters are the rights of the owner. Only there is a `w`, for write. Everyone may read and run it.

**A web server suddenly starts /bin/sh. Why is that worth a look?**

- [x] Web servers rarely need a shell, but attackers do
- [ ] Shells are forbidden on Linux
- [ ] It means that the disk is full

It is one of the clearest signs that someone runs commands through a website. Some old applications do it on purpose, so find out what is normal.

**Why send logs to another machine?**

- [ ] It saves space
- [ ] It makes the server faster
- [x] Someone with root can change the ones on the server

A copy that the attacker can't reach is evidence. The original alone may tell a story that someone edited.
