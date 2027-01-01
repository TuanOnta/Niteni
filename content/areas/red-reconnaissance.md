---
title: "Red: reconnaissance"
order: 14
side: red
about: "What an attacker can learn before the first packet, and after it."
lessons:
  - open-source-intelligence
  - mapping-what-is-exposed
  - attack-surface-mapping
  - cloud-and-saas-discovery
  - leaked-credentials
  - scanning-responsibly
sources:
  - name: "Microsoft: one link that opened a storage account"
    url: https://www.microsoft.com/en-us/msrc/blog/2023/09/microsoft-mitigated-exposure-of-internal-information-in-a-storage-account-due-to-overly-permissive-sas-token
  - name: "MITRE ATT&CK: reconnaissance"
    url: https://attack.mitre.org/tactics/TA0043/
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
---

## Cheat sheet

| Without touching anything | Look here |
| --- | --- |
| Which names exist? | Public lists of certificates |
| Which mail service, which cloud? | DNS |
| Who owns this address? | Registers of domains and addresses |
| Which port was open last week? | Search engines for devices |
| Which products do they use? | Job offers, public code, documents |
| Are passwords going around? | Services that watch leaks, as the owner of the domain |

**Before you touch an address,** ask three things: Is it yours? May I test it? Who runs it?

| From quiet to loud | Question |
| --- | --- |
| 1 | Who answers? |
| 2 | Which ports are open? |
| 3 | Which product, which version? |
| 4 | Which known weakness? |

Take the next step only when the last one was fine. Printers, controllers and medical devices stay out, unless their owner is there.

| A port is | That means |
| --- | --- |
| Open | Something accepts connections |
| Closed | The machine is there, but nothing listens |
| Filtered | No answer. That isn't the same as "not there" |

**A key in public code:** don't try what it opens. Report it on the same day. First the owner makes the key invalid, and only then deletes it, because old versions stay readable.

## Words

- **OSINT:** open source intelligence, what public sources tell when you put them together
- **Passive:** nothing reaches the target, so nobody there can notice it
- **Active:** the target gets a question, and can write it down
- **Attack surface:** everything at which a stranger can have an effect
- **Certificate transparency:** public lists of nearly all certificates for websites
- **Fingerprint:** the signs that give away a product and its version
- **Metadata:** hidden details in a file, such as the author and the program
- **Shadow IT:** services that people use without telling anybody
- **Dangling entry:** a name in DNS that points to something that is gone
- **False positive:** an alert about something that isn't there

## What really happened

A researcher at Microsoft wanted to share models for artificial intelligence. So they put a link to a storage account into a public place for code. The link contained a token, and this token allowed far more than reading the models.

In June 2023, a security company found the link. In the same storage lay backups of the computers of two former employees, and internal messages that they had exchanged with colleagues. There was no customer data in it. The finders reported it on 22 June, and two days later the token was dead.

The most interesting part stands further down in Microsoft's own report. The company searches its public code for such things itself. That search **had found the same link before**. Somebody had marked the alert as a false alarm.

**What stays:** a link can be a key. Search your own public places before others do. And before an alert is closed as false, a second person takes a look.
