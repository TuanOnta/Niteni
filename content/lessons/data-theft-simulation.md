---
title: Data theft simulation
status: draft
attack:
  - T1560
  - T1030
  - T1074
  - T1567
  - T1567.002
  - T1052.001
film: data-theft-simulation
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "MITRE ATT&CK: Exfiltration"
    url: https://attack.mitre.org/tactics/TA0010/
  - name: "MITRE ATT&CK: Archive Collected Data"
    url: https://attack.mitre.org/techniques/T1560/
  - name: "MITRE ATT&CK: Data Transfer Size Limits"
    url: https://attack.mitre.org/techniques/T1030/
  - name: "MITRE ATT&CK: Data Staged"
    url: https://attack.mitre.org/techniques/T1074/
  - name: "MITRE ATT&CK: Exfiltration Over Web Service"
    url: https://attack.mitre.org/techniques/T1567/
  - name: "MITRE ATT&CK: Exfiltration to Cloud Storage"
    url: https://attack.mitre.org/techniques/T1567/002/
  - name: "MITRE ATT&CK: Exfiltration over USB"
    url: https://attack.mitre.org/techniques/T1052/001/
---

A network monitor counts a large outbound transfer. The receiving system records only one small file. How much information actually left, and what can each side establish?

## You will be able to

- Distinguish collection, preparation and delivery
- Explain why archive sizes and transfer counts can mislead
- Use marked sample files to measure partial delivery safely

## Three different claims

Collection brings records together. Staging puts a copy somewhere ready for transfer. Exfiltration means information crosses a boundary without permission. A shared folder can cross that boundary even when the computers are in the same building. Define which audience is allowed to receive the material before interpreting traffic.

## What red does

An attacker may gather records from several sources and pack them into an archive. Packing keeps related files together. Compression can reduce the number of bytes while leaving all the original records recoverable. A large read followed by one small file can therefore represent considerable exposure.

A collection can also be split across multiple transfers. An interrupted transfer might resume, or a sender might retry the same piece. Five successful requests could represent five different parts or several copies of one part. Some incomplete sets still contain readable material.

Possible exit channels include a web upload, a cloud sync service, email or removable storage. A permitted application can deliver information to an unapproved account. A network-only view will miss a copy made to removable media.

## What blue sees

Match source file reads and archive creation to a process and user. Check destination account, upload ID, part number where available, response status and bytes sent. Compare those records with object creation, final size and recipient access logs. An accepted upload and a person opening the result are different events.

Deduplicate retries before adding totals. If the recipient's records are unavailable, state what was observed and what remains unknown. Limit export rights, restrict sharing destinations and review unusual collections as well as individual transfers.

## Practice

Use two empty local folders outside synchronised storage. Create two tiny text files containing only invented markers REED and MOSS in the first. List their names and sizes. Copy REED to the second folder twice, replacing only your own test copy. Leave MOSS behind.

Compare the number of copy attempts with the distinct markers present. Then copy MOSS and confirm both markers. This models receipt locally. It cannot establish whether a network control would detect an upload. Remove only the samples you created.

## Check yourself

**Why might a small archive represent many records?**

- [ ] Archives contain only file names
- [x] Compression changes size without removing the underlying information
- [ ] Each byte represents one record

Stored size is a poor measure of record count.

**Two receipts name the same part. What is known?**

- [ ] The full set arrived
- [x] One part may have been retried
- [ ] Nothing reached the receiver

Compare unique parts with the expected set.

**What establishes that a recipient opened a delivered object?**

- [ ] A source read
- [ ] A completed upload
- [x] A successful recipient read record

Delivery and later use need separate evidence.
