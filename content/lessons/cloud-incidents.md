---
title: Cloud incidents
status: draft
attack:
  - T1078.004
  - T1098.001
  - T1496
  - T1578
animation: cloudir
sources:
  - name: "NIST SP 800-201: NIST cloud computing forensic reference architecture"
    url: https://doi.org/10.6028/NIST.SP.800-201
  - name: "MITRE ATT&CK: Cloud Accounts"
    url: https://attack.mitre.org/techniques/T1078/004/
  - name: "MITRE ATT&CK: Additional Cloud Credentials"
    url: https://attack.mitre.org/techniques/T1098/001/
---

In the cloud you can't pull a cable. There is no cable. The attacker has a key and calls the same interfaces as you, from anywhere, at the speed of a script.

## You will be able to

- Cut off a stolen identity completely
- Save evidence before a machine disappears
- Know where to look for what was left behind

## What is different

| In your own building | In the cloud |
| --- | --- |
| Isolate the computer | Take rights from the identity |
| Take the disk | Make a copy, called a snapshot |
| The machine stands there tomorrow | It may be deleted within minutes |
| Logs are on many systems | One audit log has nearly everything |

The first line is the most important. Most cloud incidents are about a **stolen identity**, not about an infected machine.

## Cut it off, completely

1. **Turn off the key**, but don't delete it. You need its number for the search.
2. **End its sessions.** Short-lived credentials that were made with this key often stay valid until they run out. Turning off the key doesn't end them. Clouds have a function to refuse everything that was started before a certain time.
3. **Look for others.** Ask the audit log what this identity did: new keys, new users, new roles, new trust in a foreign account, new functions that run on a schedule.
4. **Follow each of them** in the same way.

Step three is where the incident is won. Attackers know that keys get found. A second way in is often made within minutes.

## Save before you clean

Copy the disk, the memory if possible, and the settings of the machine. Turn off anything that deletes or replaces machines by itself, because a "healthy" system may throw your evidence away. Send all copies to a **separate account** that only a few people can open. Prepare it today, not on the day.

## Where things hide

- in **regions** that you never use
- in small functions, images and automation
- in a changed rule that shares storage or a database with another account
- in the bill: a sudden rise often means that somebody mines coins at your cost

## Who is responsible?

The provider protects the buildings and the platform. You protect your identities, settings and data. The provider can help, but rarely sees inside your account. Know how to reach them, and which contract you have, *before* you need it.

## What red does

Asks "who am I?", lists rights, tries many calls, and adds a second key to an old user. Some turn off the audit log. Then they take data, demand money or start large machines.

## What blue sees

- many refused calls in a short time
- one key used from two countries
- a new key for a user who left long ago
- machines in an empty region
- a change to the logging itself

The last one should wake somebody up at any hour.

## Practice

In a cloud account of your own, find out three things: how you turn off a key, how you end its sessions, and in which log you see what it did. Write the steps on one page and save it outside the cloud.

## Check yourself

**The stolen key was turned off, but calls from the attacker continue. Why?**

- [ ] The log is slow
- [x] Sessions made with the key are still valid
- [ ] The provider ignores the change

Short-lived credentials live on by themselves. They have to be ended separately.

**Why turn a key off and not delete it?**

- [x] Its number is needed to find what was done with it
- [ ] Deleting costs money
- [ ] It may be needed again

With the number, the audit log shows every call. After that, it can go.

**The machine was replaced automatically during the night. What did you forget?**

- [ ] To buy a bigger machine
- [ ] To change the password
- [x] To stop the automation and to make a copy first

The cloud replaces machines that seem ill. For evidence, that is a shredder.
