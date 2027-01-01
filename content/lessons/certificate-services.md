---
title: Certificate services
status: draft
attack:
  - T1649
film: certificate-services
sources:
  - name: "Microsoft Learn: certificate security assessments"
    url: https://learn.microsoft.com/en-us/defender-for-identity/security-assessment-edit-misconfigured-enrollment-agent
  - name: "Microsoft Support: certificate-based sign-in on domain controllers (KB5014754)"
    url: https://support.microsoft.com/help/5014754
  - name: "Microsoft: securing Active Directory"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory
  - name: "MITRE ATT&CK: Steal or Forge Authentication Certificates"
    url: https://attack.mitre.org/techniques/T1649/
  - name: "MITRE ATT&CK: Name Resolution Poisoning and SMB Relay"
    url: https://attack.mitre.org/techniques/T1557/001/
  - name: "Windows Server: secure delegate audit certification authority"
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/secure-delegate-audit-certification-authority
---

A certificate issued to a print station appears in a sign-in investigation. The station's password changed yesterday. Why might the certificate still matter today?

## You will be able to

- Separate the applicant, certificate identity and mapped account
- Explain how template abuse, relay and key theft differ
- Connect a certificate sign-in to its original approval

## What the issuer promises

Active Directory Certificate Services issues signed statements that connect a public key with an identity. A certificate authority checks a request against a template. The template controls who can enrol, what the certificate may do and which approvals are required.

During authentication the holder proves control of the corresponding private key. The receiving system checks trust, validity, permitted use and how the certificate maps to an account. A password change alone usually leaves that separate proof intact.

## What red does

Security reviews group several weaknesses under ESC numbers. Each describes a different misplaced trust.

**ESC1** involves an authentication template that lets an applicant supply identity information under overly broad enrolment rules. An attacker claims another identity. Whether this succeeds also depends on mapping rules and other safeguards. Strong binding to the correct directory account can stop a misleading name from being accepted.

**ESC4** concerns control of the template itself. Someone allowed to change its rules can weaken restrictions for future applicants. Today's safe settings say little about a certificate issued under yesterday's settings.

**ESC8** concerns relay to web enrolment. An intermediary forwards a legitimate client's live authentication to an enrolment service that fails to bind it to the intended connection. The authority may see the genuine account even though its owner never requested a certificate.

**ESC9 and ESC10** both end in a weak link between a certificate and an account. Windows can write the account's permanent security identifier (SID) into a certificate. A name can be changed or reused. A SID can't.

**ESC9** begins at issue. The template tells the authority to leave the SID out, so a domain controller that accepts weak links has only the name to go by. **ESC10** begins at sign-in. The domain controller is set to accept weak links, whatever the template says. In both cases, someone who can change the name on an account they control may get a certificate that later matches a different account. Repair the template for ESC9 and the domain controller's settings for ESC10. Domain controllers with the September 2025 update or later refuse weak links in Kerberos sign-ins.

A stolen certificate with its usable private key presents another risk. The attacker can act as the holder without any new issue. A copy of the public certificate alone lacks that power.

## What blue sees

With certificate services auditing enabled, match Security events 4886 for receipt and 4887 for issue by request ID on the same authority. Compare requester, template, subject and alternative names in the issuer's records. Check the serial number and issuer against authentication records where available. Include web enrolment source addresses and template changes. Check which mapping mode the relying system enforces: that setting decides whether a properly issued certificate can still authenticate as the wrong account. On a domain controller, event 39 reports a certificate without a strong link to its account. Event 41 reports a SID that belongs to a different account.

Limit enrolment and edit rights separately. Enforce strong mapping, protect private keys and require protected enrolment connections with extended protection. Revoke compromised certificates and verify that relying systems enforce revocation.

## Practice

Compare two invented issue records for the print station. One permits printing only. The other permits client authentication. Match a later sign-in by issuer and serial number. Explain what still needs investigation about the private key.

## Check yourself

**Why review a former template version?**

- [ ] The current version shows every former owner
- [ ] Changing a template cancels all certificates
- [x] Its rules governed an earlier issue

Issued certificates can outlive the policy that allowed them.

**What makes a copied certificate dangerous for sign-in?**

- [ ] Knowledge of its expiry date
- [ ] A readable issuer name
- [x] Control of the matching private key

The holder must prove possession of the key.

**Why can a genuine requester appear in a relay case?**

- [ ] The certificate has expired
- [x] The service received genuine authentication through an intermediary
- [ ] The authority invented a user

Authentication alone may fail to establish the user's intended destination.
