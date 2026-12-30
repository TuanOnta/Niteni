---
title: Cloud forensics
status: draft
attack:
  - T1578
  - T1685.002
  - T1537
animation: cloudf
sources:
  - name: "NIST SP 800-201: NIST cloud computing forensic reference architecture"
    url: https://doi.org/10.6028/NIST.SP.800-201
  - name: "MITRE ATT&CK: Modify Cloud Compute Infrastructure"
    url: https://attack.mitre.org/techniques/T1578/
  - name: "MITRE ATT&CK: Disable or Modify Cloud Log"
    url: https://attack.mitre.org/techniques/T1685/002/
---

You can't take a cloud home. No disk, no cable, and the machine from this morning was deleted at noon. What you have instead is a very good diary, if somebody turned it on.

## You will be able to

- Collect evidence through an interface instead of a screwdriver
- Say what has to be prepared in advance
- Know what the provider can and can't give you

## The diary comes first

Every platform writes down calls that change something: who, what, from where, when, and whether it was allowed. For most cases, this **audit log** is the most important evidence. Save it at once, because many platforms keep it for only some weeks or months, and some extra logs exist only if you turned them on.

Copy it to an account that the affected one can't reach. Then calculate the hash.

## Machines, disks, containers

- **Disk:** make a snapshot. It is a copy at one moment, made without stopping the machine. Note its number, and share it with the account of the investigators.
- **Memory:** clouds rarely offer it. You need a tool inside the machine, prepared earlier.
- **Containers and functions:** they live for minutes. Only what they wrote to a central log remains.
- **Settings:** save rules, roles and network plans too. They show what was possible.

Before you begin, stop everything that deletes by itself: automatic scaling, rules that empty storage, expiry dates.

## Software as a service

For mail, files and customer systems, you don't even have a machine. You get what the supplier writes down. That may depend on your contract: some keep detailed logs only for customers who pay for them. Find out today what yours contain, and for how long.

## Whose data is it, and where?

The data may lie in another country, on machines that also serve other customers. The provider won't give you their disks, and won't tell you about other customers. For the police, there are special ways across borders, and they are slow. So your own logs count twice.

## The list of hands, in the cloud

You can't seal a bag. But you can show it in another way: who had access to the copy, taken from the audit log itself, plus the hash and a storage that doesn't allow changes. That is often stronger than a signature on paper.

## What red does

Turns off the audit log or limits it to one region, deletes snapshots, starts machines in a region that nobody looks at, and uses keys that belong to an honest program.

## What blue sees

The last line before the silence: "logging was stopped", with the name of the identity that did it. New snapshots that were shared with a foreign account. That is a way to steal a whole disk without reading a single file.

## Practice

Imagine that a virtual machine in your cloud behaves strangely. Write the six steps from the first alert to a safe copy of its disk. Mark each step that you couldn't do today, because a right, an account or a log is missing.

## Check yourself

**Which evidence do you save first in most cloud cases?**

- [ ] The invoice
- [x] The audit log of the platform
- [ ] A photo of the screen

It shows every change with identity and time, also for machines that don't exist any more. And it is deleted after a while.

**A snapshot of your database was shared with an unknown account. Why is that serious?**

- [ ] It costs money
- [ ] It makes the database slower
- [x] Someone can open a full copy there, and you won't see it

The reading happens in the foreign account. In your log stands only the sharing.

**What has to be prepared before an incident?**

- [x] A separate account for evidence, and logs that are kept long enough
- [ ] A contract with the attacker
- [ ] A second provider

On the day itself, nobody can turn on yesterday's logs. And copies in the affected account aren't safe.
