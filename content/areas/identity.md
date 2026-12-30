---
title: Identity and access
order: 4
side: build
about: "Who someone is, what they may do, and how to take it back."
lessons:
  - identity-and-mfa
  - password-attacks
  - passkeys
  - single-sign-on
  - access-governance
  - privileged-access
  - machine-identities
  - saas-permissions
  - active-directory-security
sources:
  - name: "US Cyber Safety Review Board: Lapsus$ and related groups"
    url: https://www.cisa.gov/sites/default/files/2023-08/CSRB_Lapsus%24_508c.pdf
  - name: "NIST SP 800-63B-4: authentication"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
  - name: "OWASP: Multifactor Authentication cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
---

## Cheat sheet

| Pattern in the sign-in log | Probably |
| --- | --- |
| Many failures, one account | Guessing |
| Many accounts, one or two failures each | Spraying |
| Many unknown accounts, some hits at once | Passwords from old leaks |
| Many refused prompts, then a yes | Someone was worn down |
| New factor, minutes after a sign-in from a new place | Someone is settling in |
| One session, two countries | A stolen session |

**When an account was taken over:** end its sessions, change the password, check its factors, look for new rules, apps and keys, then find out how it happened.

**When someone leaves:** account, sessions, keys, shared passwords, apps, devices, badges. On the same day.

**For administrators:** a second account only for this work, a factor that can't be phished, rights only for the time of the job, and nobody reads mail with it.

| Second factor | Holds against a fake page |
| --- | --- |
| Code by text message | No |
| Code from an app | No |
| Push with a number | No |
| Passkey or security key | **Yes** |

## Words

- **Authentication:** who are you?
- **Authorisation:** what may you do?
- **MFA:** two different kinds of proof
- **Passkey:** a key on your device that only answers the real website
- **Single sign-on:** one sign-in for many applications
- **Session:** the proof that you are already signed in
- **Token:** a short-lived pass for a program
- **Least privilege:** only the rights that the task needs
- **Service account:** an account for a program
- **Emergency account:** the last way in, locked away and watched

## What really happened

From late 2021 until late 2022, a loose group that called itself Lapsus$ got into dozens of well known companies and authorities. Some of its members were teenagers. An American review board looked at how they did it.

They had phone numbers moved to their own cards, to receive codes by text message. They sent prompts late at night until someone pressed yes. They pretended to be the help desk. And they offered employees money for access.

**What stays:** the board's advice was to leave codes by text message and phone behind, and to move to sign-ins without passwords that can't be phished. The group needed no secret weapons. It only knew the ways around.
