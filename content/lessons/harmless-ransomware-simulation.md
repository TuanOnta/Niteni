---
title: Harmless ransomware simulation
status: draft
attack:
  - T1486
  - T1490
film: harmless-ransomware-simulation
sources:
  - name: "CISA: StopRansomware guide"
    url: https://www.cisa.gov/stopransomware/ransomware-guide
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "MITRE ATT&CK: Data Encrypted for Impact"
    url: https://attack.mitre.org/techniques/T1486/
  - name: "MITRE ATT&CK: Inhibit System Recovery"
    url: https://attack.mitre.org/techniques/T1490/
  - name: "NIST SP 800-184: Guide for cybersecurity event recovery"
    url: https://doi.org/10.6028/NIST.SP.800-184
  - name: "NIST SP 800-34r1: Contingency planning guide for federal information systems"
    url: https://doi.org/10.6028/NIST.SP.800-34r1
---

The backup dashboard says every job succeeded. The team still cannot open yesterday's records. How can a harmless exercise tell whether recovery would work?

## You will be able to

- Describe a common sequence of ransomware activity
- Distinguish signs of encryption from ordinary bulk changes
- Measure recovery with disposable copies and a checked restore

## Why recovery is a separate target

Ransomware can deny access to information and demand payment. The pressure depends partly on how long the owner can operate without those records. A backup helps only if a usable copy survives, the team can reach it safely and the restored service actually works.

## What red does

A real incident may start with a compromised account or device. Activity can spread to other systems that trust that identity. Some attackers collect private data before disruption and later threaten disclosure. Others cause disruption without taking a copy. The order varies and several stages can overlap.

Attackers may interfere with recovery by deleting backups or reducing retention. If everyday administrators also control every recovery copy, one identity compromise can affect both. A successful backup job last night cannot prove its recovery point still exists today.

During encryption, readable contents become unusable without the necessary key. File names may change and a demand may appear. A name change alone leaves the contents intact. Conversely, an unchanged name can hide damaged contents. Restoring availability cannot settle a separate question about theft.

## What blue sees

Compare the rate of file opens, writes, replacements and renames across folders. Group changes by process, account, host and time. Check for unreadable sample contents, unfamiliar extensions and repeated new notices. A migration or backup job can also touch many files quickly. Check its expected scope and whether the originals still open.

Review backup audit records for deletion outcomes, changed retention, actor and recovery point ID. Compare the catalogue with a separate protected copy. Keep recovery administration separate, protect copies from alteration and rehearse restores into a clean location.

## Practice

Create two small invented notes with different markers in an empty local practice folder outside synchronised storage. Keep the originals untouched. Make separate working and recovery copies. Rename one working copy to indicate simulated unavailability. Do not encrypt anything or change real backups.

Start a timer. Restore both recovery copies into a new empty folder. Open each and compare the markers with the originals. Record elapsed time and any missing content. The rename tests recognition and recovery practice. It cannot validate an encryption detector or prove production recovery.

## Check yourself

**Why review backup deletion records after a successful job?**

- [ ] A successful job guarantees restoration
- [ ] The job encrypted every file
- [x] The recovery point may have disappeared later

Creation and continued availability are different facts.

**What strengthens a possible encryption alert?**

- [ ] Only a changed extension
- [ ] A planned folder rename
- [x] Rapid rewrites and previously readable files failing to open

Content changes add evidence beyond names.

**Why compare restored markers?**

- [x] To check that the intended contents returned
- [ ] To test an encryption key
- [ ] To prove no data left

A successful copy can still contain the wrong version.
