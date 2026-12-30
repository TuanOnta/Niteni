---
title: Cloud identity
status: draft
attack:
  - T1078.004
  - T1098.001
  - T1098.003
  - T1528
animation: cloud
sources:
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Cloud Accounts"
    url: https://attack.mitre.org/techniques/T1078/004/
  - name: "NIST SP 800-145: The NIST definition of cloud computing"
    url: https://doi.org/10.6028/NIST.SP.800-145
---

In the cloud there is no wall around the building. Whoever has the right key can change everything from anywhere, and every action is a request that someone has to be allowed to make.

## You will be able to

- Explain users, roles and policies
- Say why long-lived keys are the main danger
- Read a policy and find what is too wide

## Everything is a request

Starting a server, reading a file, deleting a database: in the cloud, each is a call to an API. For each call, the platform asks: who is it, and does a policy allow this? So **identity is the new border**, and a leaked key is a leaked company.

## Users, roles, policies

- A **user** is a person or a program with permanent credentials.
- A **role** has rights, but no password. People and programs put it on for a short time, like a jacket.
- A **policy** lists what is allowed: which actions, on which things, under which conditions.

Prefer roles. People sign in through your normal identity system and take a role for some hours. Programs get one from the platform. Then there are no keys that could lie in a file.

## Reading a policy

```json
{ "Effect": "Allow", "Action": "s3:*", "Resource": "*" }
```

The two stars say: everything about storage, everywhere. Three questions help:

1. Is a star really needed for the action?
2. Which things exactly?
3. Under which condition: from which network, with a second factor?

Some rights look small and are huge. Whoever may *change policies*, *pass a role on* to a machine, or *create keys for others* can give themselves the rest. The lesson on cloud privilege paths shows how.

## The account that owns everything

The first account, called root or global administrator, can't be limited. Give it a hardware key, don't use it in daily work, and send an alert at each sign-in.

## What red does

Finds a key in a repository, an image or on a laptop, asks first "who am I?", then lists what it may see. To stay, attackers add a second key to an existing user, or trust their own account in a role. That survives a new password.

## What blue sees

- a key used from a new country or a new kind of program
- many refused calls within a few minutes, because someone tries what is allowed
- new keys, new trusts, new users
- calls in regions where you have nothing

## Practice

In a free cloud account of your own, create a role that may only read one storage bucket. Use it, and try to delete a file. Then read the error message. It tells you exactly which right is missing.

## Check yourself

**Why are roles better than keys for programs?**

- [ ] They are faster
- [x] Their credentials end by themselves, so stealing them is worth little
- [ ] They need no policy

A key in a file works until someone remembers it. Credentials of a role are gone within hours.

**Which right is the most dangerous one?**

- [ ] Reading a list of servers
- [ ] Starting a small server
- [x] Changing policies

Whoever may write the rules can allow themselves everything else.

**A key was leaked and deleted. Is the incident over?**

- [x] No, look for keys, users and trusts that were added meanwhile
- [ ] Yes, the key doesn't work any more
- [ ] Yes, if nobody noticed anything

Attackers know that keys get deleted. The first thing they do is to create another way in.
