---
title: Virtualisation
status: draft
attack:
  - T1564.006
  - T1675
  - T1059.012
animation: k8s
sources:
  - name: "NIST SP 800-125: Guide to security for full virtualization technologies"
    url: https://doi.org/10.6028/NIST.SP.800-125
  - name: "MITRE ATT&CK: ESXi Administration Command"
    url: https://attack.mitre.org/techniques/T1675/
  - name: "MITRE ATT&CK: Run Virtual Instance"
    url: https://attack.mitre.org/techniques/T1564/006/
---

One strong computer can pretend to be fifty. That saves money, gives you a safe place to practise, and puts fifty eggs into one basket.

## You will be able to

- Explain the difference between a virtual machine and a container
- Say why the host is worth more to an attacker than any guest
- Build a lab that can't hurt anything else

## Pretending to be a computer

A **hypervisor** divides one physical computer, the **host**, into several **guests**. Each guest has its own operating system and believes that it is alone. There are two kinds:

- **Directly on the hardware:** VMware ESXi, Microsoft Hyper-V, KVM and Xen. Companies and clouds use these.
- **As a program:** VirtualBox or VMware Workstation, on your laptop.

A **container** is lighter. It shares the kernel of the host and only separates files, processes and networks. It starts in a moment, and the wall is thinner: a mistake in the shared kernel can be a way out.

## Snapshots and images

A **snapshot** freezes a machine so that you can return to it. For a lab this is perfect: infect, watch, go back. For a company it hides two dangers. An old snapshot brings old weaknesses back, and a snapshot of a domain controller holds every password hash, readable by whoever may read the file.

## What red does

Attackers go for the host. One account on the management console can switch off, copy or encrypt every machine at once, below the security tools in each guest. Several ransomware groups have programs made only for ESXi hosts. Others start a small virtual machine of their own on a victim's computer and work inside it, where the security agent doesn't look.

## What blue sees

- sign-ins to the management console from unusual places, or at unusual times
- many machines switched off within minutes
- SSH being turned on at a host where it is always off
- new virtual machines that nobody asked for
- large files read from the storage

## How to protect it

Keep the management network apart from the office network, and ask for a second factor. Don't join hosts to the same directory as everything else: then one stolen administrator doesn't open them too. Update hosts quickly, and keep backups where the console can't delete them.

## Practice

Install VirtualBox and create a small Linux machine. Set its network to "Host-only" or "Internal", check that it can't reach the internet, and take a snapshot. Change something, go back to the snapshot and see that the change is gone. This is the lab that other lessons use.

## Check yourself

**Why is a container a thinner wall than a virtual machine?**

- [ ] It has no files of its own
- [x] It shares the kernel with its host
- [ ] It can't have a password

A guest has a kernel of its own. A container uses the one of the host, so a weakness there can lead out.

**An attacker controls the management console of 40 virtual servers. What helps against losing all of them?**

- [ ] An antivirus program in every guest
- [x] Backups that the console can't reach
- [ ] Stronger passwords in the guests

The attacker works below the guests, so nothing inside them helps. Copies outside of their reach do.

**For malware practice, which network setting is right?**

- [ ] Bridged, so the machine is a full member of your home network
- [x] Host-only or internal, so nothing can leave
- [ ] It doesn't matter in a virtual machine

The wall between host and guest doesn't stop network traffic. Cut the network, and take a snapshot first.
