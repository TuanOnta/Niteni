---
title: Hybrid identity
status: draft
attack:
  - T1078.004
  - T1606.002
  - T1550.001
film: hybrid-identity
sources:
  - name: "Microsoft Learn: hybrid identity"
    url: https://learn.microsoft.com/en-us/entra/identity/hybrid/whatis-hybrid-identity
  - name: "MITRE ATT&CK: Cloud Accounts"
    url: https://attack.mitre.org/techniques/T1078/004/
  - name: "MITRE ATT&CK: SAML Tokens"
    url: https://attack.mitre.org/techniques/T1606/002/
  - name: "MITRE ATT&CK: Application Access Token"
    url: https://attack.mitre.org/techniques/T1550/001/
---

The local directory shows an account disabled at noon. The cloud application records a download at 12:07. Was the directory change lost, or did the application still trust an earlier decision?

## You will be able to

- Distinguish synchronisation from federation
- Explain how three kinds of identity compromise reach cloud data
- Reconcile directory changes with sign-ins and resource use

## Three decisions on different clocks

Synchronisation copies selected identity information between directories. A connector might update a cloud account when a local group changes. The connector runs on a schedule and has its own permissions. A completed run can include errors for individual objects.

Federation lets one identity provider speak for a user to another system. A signed Security Assertion Markup Language (SAML) statement describes who signed in and for which audience. The receiving service trusts a particular issuer and its signing key.

Applications can then receive access tokens. A token has an intended resource, a lifetime and permissions. Some resources can react quickly to revocation. Others continue to honour a previously issued grant until it expires.

## What red does

An attacker who controls a sync account can misuse its directory privileges or introduce unauthorised changes that a trusted connector carries forward. The effect depends on the direction of synchronisation, the objects in scope and the rights actually assigned.

With a compromised federation signing key, an attacker can forge a SAML assertion. A service that trusts the signature may accept false claims about the account or how it authenticated. The real provider may have no matching authentication event.

With a stolen cloud bearer token, the attacker presents an existing grant. A resource that accepts possession as proof may serve requests without a new password or second factor. The token can work even while the identity provider is unavailable.

## What blue sees

Follow the stable object ID through connector export results and directory audit records. Check the initiating identity, target and changed properties. Compare cloud sign-in time, application ID, resource, device, IP address and correlation ID with federation logs. A resource may assign its own request ID.

Compare actual download times with token issue and expiry where available. Never copy raw tokens into investigation notes. Gaps can come from retention or existing sessions. Protect connector hosts and signing keys separately, limit connector rights and confirm revocation at the affected resource.

## Practice

Use a fictional timeline with a grant at 11:50, disable at noon, successful export at 12:02 and read at 12:07. Add one case with a new sign-in and one without. Choose which records would distinguish them.

## Check yourself

**Which result best confirms a disable reached the cloud?**

- [x] The target object shows the updated state
- [ ] The local account changed
- [ ] The sync job started

A run can finish with errors for one object.

**Which compromise can make false federation claims appear authentic?**

- [x] Loss of the signing key
- [ ] A stale address book
- [ ] A delayed sync job

Relying services verify the issuer's signature.

**Why could a download lack a fresh sign-in?**

- [ ] The connector issued a password
- [x] The service still accepted a bearer token
- [ ] The file must be public

Resource use and initial authentication occur at different times.
