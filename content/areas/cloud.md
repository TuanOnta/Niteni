---
title: Cloud and platforms
order: 6
side: build
about: "Accounts, containers and pipelines that others run for you."
lessons:
  - cloud-identity
  - cloud-networking
  - cloud-storage-and-encryption
  - cloud-monitoring
  - secrets-management
  - containers-and-kubernetes
  - runtime-protection
  - serverless
  - infrastructure-as-code
  - cloud-posture-management
  - security-in-ci-cd
  - software-supply-chain
sources:
  - name: "Capital One: facts about the incident of 2019"
    url: https://www.capitalone.com/digital/facts2019/
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
  - name: "Kubernetes: security"
    url: https://kubernetes.io/docs/concepts/security/
---

## Cheat sheet

| The provider protects | You protect |
| --- | --- |
| Buildings, power, hardware | Identities and rights |
| The platform itself | Settings: what is public, what is encrypted |
| Its own services | Your data, your code, your keys |

**The first hour of a new account**

1. A security key for the first account, then don't use it any more.
2. No permanent keys for it.
3. The audit log on for all regions, stored in another account.
4. Public storage forbidden for the whole account.
5. A message for new keys, new administrators and changed logs.
6. A limit for costs, with a warning.

| Sign | Means |
| --- | --- |
| `"Action": "*"` | May do everything |
| `"Resource": "*"` | With everything |
| `0.0.0.0/0`, `::/0` | From the whole world |
| `privileged: true` | This container is nearly the machine |
| A key that is older than 90 days | Somebody forgot it |

**After a stolen key:** turn it off, end its sessions, look for what it created, look in every region.

## Words

- **Role:** rights without a password, for a short time
- **Policy:** the list of what is allowed
- **Region:** a place where the cloud runs
- **Bucket:** a container for files, with a public name
- **Metadata service:** where a machine asks for its own keys
- **Container:** a program with everything it needs, on a shared kernel
- **Cluster:** many machines that run containers together
- **Infrastructure as code:** settings as files, with a history
- **Posture:** how safe the settings are at this moment
- **Audit log:** who changed what, and when

## What really happened

On 22 and 23 March 2019, a stranger read applications for credit cards that the American bank Capital One kept in the cloud. A wrong setting made it possible. About 100 million people in the United States and 6 million in Canada were affected, among them 140,000 with their social security number.

The bank noticed it only on 19 July, two days after an outsider had written to the address that it had set up for such reports. Almost four months had passed.

**What stays:** one setting can open more than any burglar could carry. And an address for finders, with somebody who reads it, was the alarm that worked.
