---
title: Cloud assessment
status: draft
attack:
  - T1530
  - T1552.005
  - T1552.001
film: cloud-assessment
sources:
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Data from Cloud Storage"
    url: https://attack.mitre.org/techniques/T1530/
  - name: "MITRE ATT&CK: Cloud Instance Metadata API"
    url: https://attack.mitre.org/techniques/T1552/005/
  - name: "MITRE ATT&CK: Credentials In Files"
    url: https://attack.mitre.org/techniques/T1552/001/
  - name: CloudTrail management and data events
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-events.html
  - name: IAM roles for compute instances
    url: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html
---

An export appears outside the team. Its storage location has a private label. Was the file actually public, did somebody borrow a key, or did a trusted workload make the request?

## You will be able to

- Find unintended public access in an owner's storage inventory
- Explain how a leaked key differs from a workload credential
- Identify the records needed to establish an object read

## Start with the effective audience

A cloud storage container can have rules of its own. An object inside it may have additional grants. Organisation restrictions can override a broad permission. A sharing link can permit one operation for a limited time even while general public access is blocked.

Use the owner's inventory and public access reports to identify unexpected grants. Compare each result with the intended audience and the combined policy decision. Permission to list names and permission to read contents are separate. A private listing can coexist with a readable object.

## What red does

An attacker can collect an exposed object if its effective policy permits anonymous reads. The request may look like an ordinary download. Public access becomes harmful when an export intended for a small group inherits a rule meant for public material.

A leaked access key from a build log or configuration file creates a different problem. Someone using it can act with its owner's permissions. The service may record a familiar identity even though the request comes from an unfamiliar environment.

A cloud instance metadata service supplies information to software on a machine. It may also provide temporary credentials for the machine's role. A compromised workload with inappropriate access to that service can act beyond its own intended duties. Short lifetimes limit exposure but leave the role's permissions in force during that time.

## What blue sees

Separate policy history from data activity. For example, a CloudTrail management event can record a policy change. An object read such as GetObject needs the relevant data event collection. Check eventName, userIdentity, sourceIPAddress, resource, time and error information. Compare the session issuer with the job schedule.

Review delivery records for actual bytes served. Missing object logs leave past access uncertain. Block unintended public grants, replace exposed credentials, restrict workload access to metadata and narrow the role. Preserve key identifiers for correlation without recording secret values.

## Practice

Compare an invented anonymous read, a failed request by a retired key and a successful job session outside its normal hours. Identify which suggests public exposure, which needs a credential review and which actually delivered data if only the first has a completed transfer record.

## Check yourself

**Why could a file be readable without a public listing?**

- [ ] All exports are public
- [ ] A failed listing deletes the policy
- [x] Listing and reading have different permissions

Check the decision for the object itself.

**Why investigate a familiar role at an unusual time?**

- [ ] Temporary credentials have no permissions
- [x] Another process may be using its grant
- [ ] Roles always identify a person

A role describes authority more reliably than operator identity.

**What does a policy change alone show?**

- [x] A change in possible access
- [ ] The recipient's identity
- [ ] A completed download

Delivery needs separate evidence.
