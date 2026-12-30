---
title: Forensics and malware
order: 9
side: blue
about: "Finding out what happened, and what a suspicious file does."
lessons:
  - digital-evidence
  - building-a-timeline
  - disk-forensics
  - memory-forensics
  - network-forensics
  - mobile-forensics
  - cloud-forensics
  - malware-analysis-without-running
  - malware-behaviour-analysis
  - document-malware
  - linux-and-macos-malware
  - yara-rules
  - reading-assembly
  - reverse-engineering
  - cybercrime-investigation
sources:
  - name: "British Library: what we learned from the attack"
    url: https://www.bl.uk/home/british-library-cyber-incident-review-8-march-2024.pdf
  - name: "RFC 3227: Guidelines for Evidence Collection and Archiving"
    url: https://www.rfc-editor.org/info/rfc3227
  - name: "NIST SP 800-86: Guide to integrating forensic techniques into incident response"
    url: https://doi.org/10.6028/NIST.SP.800-86
---

## Cheat sheet

**What fades first, comes first:** memory and connections, temporary files, disks, logs on other systems, backups and paper.

| A file begins with | It is |
| --- | --- |
| `MZ` | A Windows program |
| `7F 45 4C 46` | A Linux program |
| `%PDF` | A PDF document |
| `PK` | A zip archive, or a newer Office file |
| `89 50 4E 47` | A PNG picture |
| `FF D8 FF` | A JPEG picture |
| `SQLite format 3` | A database, as in many apps |

| Question | Where to look on Windows |
| --- | --- |
| Did this program run? | Prefetch, event log, registry |
| What starts by itself? | Run keys, tasks, services |
| Was a stick connected? | Registry |
| Which document was opened? | Link files, recent files |
| Where did it come from? | Browser history, mark of the web |

**Every line of a report** has a time in UTC, a source, and how sure you are. Facts on the left, opinions on the right.

**Never:** work on the original, open a suspicious file on your own computer, upload a file that could contain secrets.

## Words

- **Image:** a copy of every byte
- **Hash:** proves that a copy is unchanged
- **Chain of custody:** who had it, when and why
- **Artefact:** a trace that a system leaves by itself
- **Carving:** finding files by their content, without a name
- **Timestomping:** changing the times of a file
- **Sandbox:** a closed room for running unknown files
- **Packed:** the real program is hidden inside
- **Persistence:** how something survives a restart
- **IOC:** a trace that others can search for as well

## What really happened

On 28 October 2023, nobody at the British Library could sign in any more. The search for the beginning led back to 25 October, 23:29. In that night, there had been an alert. Someone looked at it, found nothing suspicious in the logs, changed the password and opened the account again.

Two nights later, 440 GB left the building at half past one in the morning. The provider of the internet line had this number, not the library. About 600 GB were stolen, and many servers were destroyed.

How the attackers got in can no longer be proven. They had removed traces, and what was left was lost with the servers. The first trace stood on a server for remote access without a second factor.

**What stays:** the best evidence was kept by others. Send your logs to a place that doesn't burn down together with the rest.
