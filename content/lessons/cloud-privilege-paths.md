---
title: Cloud privilege paths
status: draft
attack:
  - T1098.003
  - T1098.001
film: cloud-privilege-paths
sources:
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
  - name: "NIST SP 800-207: Zero trust architecture"
    url: https://doi.org/10.6028/NIST.SP.800-207
  - name: "MITRE ATT&CK: Additional Cloud Roles"
    url: https://attack.mitre.org/techniques/T1098/003/
  - name: "MITRE ATT&CK: Additional Cloud Credentials"
    url: https://attack.mitre.org/techniques/T1098/001/
  - name: IAM permissions for passing a role
    url: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html
  - name: CloudTrail management and data events
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-events.html
---

A developer cannot read the payroll archive. A scheduled report written by the same developer can. Reviewing only the developer's direct permissions misses the most important decision.

## You will be able to

- Explain why passing a role can change effective access
- Distinguish a policy edit from creation of a new key
- Connect a management action to later use of a resource

## Who chooses the worker?

A role describes permissions that another identity can assume under stated conditions. Its trust policy decides who may take the role. Its permissions decide what a session using that role may do. A job author, the service running the job and the role used during execution can be three different identities.

Passing a role means assigning it to a service for work on someone's behalf. The author can be allowed to make that assignment without being allowed to assume the role personally.

## What red does

An attacker who controls a job can benefit from an overly broad choice of roles. The job performs work under the assigned role. The damage depends on what the author can change, which roles the service trusts and where the results are delivered.

A policy change can widen an existing identity's reach. An editable policy shared by several teams can affect every attached role at once. A change to trust can instead admit a new caller while leaving the permission list untouched.

Creating access keys for another user can give someone a second way to act as that user. Existing applications may continue using the original key, so the legitimate owner sees no interruption. Removing a newly added role alone would leave this separate credential in place.

## What blue sees

Compare earlier and later policy versions, attachments and role trust. Record the actor, target, time and request ID for each successful management operation. In AWS, PassRole is a permission check within another operation. Inspect the event that created or updated the job for the assigned role.

For CreateAccessKey, distinguish the caller from the target user. Correlate the new key identifier with later activity without collecting the secret. Match job run times and role sessions to resource reads and output destinations. A grant can exist without ever being used.

Restrict role assignments by job and service. Separate policy approval from job editing. Prefer temporary credentials and alert on unplanned keys for existing accounts.

## Practice

Compare a fictional job history before and after a role change. Its input stays the same, its role changes and its output grows. Identify which record would confirm an archive read. Repeat with a changed policy on an unchanged role.

## Check yourself

**Why can a denied author still influence an archive read?**

- [x] The job acts under a separate role
- [ ] Every job runs as its author
- [ ] A denial expires immediately

Control of work and authority to perform it can belong to different identities.

**Where would you look for an assigned role?**

- [x] The job creation or update event
- [ ] A separate PassRole login
- [ ] The author's sign-in record

The assignment is part of the service operation.

**What needs review after an unexpected key appears?**

- [x] Who created the key and where it was used
- [ ] Only the last role change
- [ ] Only the user's password

The caller and credential owner can differ.
