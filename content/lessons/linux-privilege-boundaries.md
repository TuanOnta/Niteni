---
title: Linux privilege boundaries
status: draft
attack:
  - T1548.003
  - T1548.001
film: linbound
sources:
  - name: "Linux manual: capabilities"
    url: https://man7.org/linux/man-pages/man7/capabilities.7.html
  - name: "Linux manual: how systemd runs a service"
    url: https://man7.org/linux/man-pages/man5/systemd.exec.5.html
  - name: "Docker: linux postinstall"
    url: https://docs.docker.com/engine/install/linux-postinstall/
  - name: "Linux manual: seccomp"
    url: https://man7.org/linux/man-pages/man2/seccomp.2.html
  - name: "MITRE ATT&CK: Sudo and Sudo Caching"
    url: https://attack.mitre.org/techniques/T1548/003/
---

On Linux, one account may do everything, and all others may do very little. Real work needs something in between. Most mistakes are made exactly there.

## You will be able to

- Say which groups and rights are as good as root
- Read a sudo rule and see what is wrong with it
- Lock up a service, so that a break-in stays small

## Root, and what equals root

For root, the kernel skips its questions about permissions. So the important question on every server is: **who can become root?**

- **sudo** lets a person run chosen commands as root. A rule for a text editor or for a scripting language is a rule for everything, because these can change any file and start any program.
- **setuid** makes a program run with the rights of its owner. `passwd` needs that. A home-made program with it is a risk.
- **Groups.** Members of `docker` can start a container that sees the whole disk. Docker's own manual says that the group gives rights like root. The group `disk` is similar.
- **What root starts.** If others may change a script that root runs every night, they give orders to root.

## Root in slices

Linux divides the power of root into about forty **capabilities**. A web server that only needs port 80 gets `CAP_NET_BIND_SERVICE` and nothing else. But the slices aren't equally big. The manual itself calls `CAP_SYS_ADMIN` "the new root".

Two more layers help. **SELinux** and **AppArmor** say which files a program may touch, even when it runs as root. **seccomp** says which questions it may ask the kernel at all.

## A small room for a service

systemd can lock up a service with a few lines:

```ini
[Service]
DynamicUser=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
```

The service gets an account that exists only while it runs. It can never gain more rights. It sees the disk, but can't write to it, and the home folders are gone. Someone who breaks in finds an empty room.

Containers work with the same parts. They still **share the kernel** of the machine, so a mistake in the kernel counts for all of them. A virtual machine has a kernel of its own.

## What red does

Asks what the account may do with sudo, looks for programs with setuid, for scripts that root starts, and for keys in files that everyone may read. Then compares the version of the kernel with known weaknesses.

This lesson leaves out how each of these is turned into root. For a finding, show the rule or the file, and who may use or change it.

## What blue sees

- sudo writes down who ran what, and also who was refused.
- The list of files with setuid hardly ever changes. Compare it every day.
- A shell that was started by a service account.
- The audit system can record every change to the sudo rules, and every program that an ordinary person starts with the rights of root.

Send all of this to another machine at once. Root can change what stays on this one.

## Practice

In a virtual machine or in WSL, list the files with setuid: `find / -perm -4000 -type f 2>/dev/null`. Find out for each what it is for. Then run `systemd-analyze security`, choose one service, and read which protections it doesn't use.

## Check yourself

**A colleague was put in the docker group, "only to read the logs". What did they get?**

- [x] Rights that are as good as root
- [ ] The right to read logs, and nothing else
- [ ] An account inside each container

A member of this group can start a container that sees the whole disk. For logs there are safer ways.

**Which sudo rule is the most dangerous?**

- [ ] Restart the web server
- [ ] Show the state of one service
- [x] Run a text editor on one settings file

Most editors can open other files and start programs. A safe rule names a command that can do only one thing.

**What does NoNewPrivileges change?**

- [ ] The service gets a new password
- [x] The service and everything it starts can never gain more rights
- [ ] The service can't use the network

Programs with setuid then lose their effect for this service. One line, and a whole way up is closed.
