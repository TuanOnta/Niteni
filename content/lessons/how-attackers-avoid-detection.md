---
title: How attackers avoid detection
status: draft
attack:
  - T1685
  - T1685.005
  - T1027
  - T1218
film: how-attackers-avoid-detection
sources:
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "MITRE ATT&CK: Disable or Modify Tools"
    url: https://attack.mitre.org/techniques/T1685/
  - name: "MITRE ATT&CK: Clear Windows Event Logs"
    url: https://attack.mitre.org/techniques/T1685/005/
  - name: "MITRE ATT&CK: Obfuscated Files or Information"
    url: https://attack.mitre.org/techniques/T1027/
  - name: "MITRE ATT&CK: System Binary Proxy Execution"
    url: https://attack.mitre.org/techniques/T1218/
  - name: "Microsoft: Sysmon"
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
  - name: Defender Antivirus events
    url: https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus
---

A workstation stops sending alerts, but its user keeps working. The dashboard looks quiet. Did activity stop, did a rule miss it or did the evidence stop arriving?

## You will be able to

- Explain how familiar programs can perform unfamiliar work
- Distinguish obscured content from missing records
- Check monitoring health using an independent source

## Where evidence can disappear

An action happens on a device. A sensor observes it, a collector receives a record and a rule decides whether to alert. Each stage can fail independently. A search that returns no alerts tells you very little until you know which stages worked during the period in question.

## What red does

An attacker may misuse **built-in tools** intended for administration. The program has a familiar name and a valid signature. A rule that trusts the program alone can overlook who started it, what it handled and which systems it contacted.

**Obfuscation** changes how instructions look while leaving their purpose intact. A rule looking for one exact string may miss the changed form. The resulting activity can still produce the same file access, process relationships and network connections.

**Log clearing** removes earlier records from a local source. Copies already held by a separate collector can survive. **Disabling protection** changes what a sensor can block or report in the future. Either action can make an active machine appear quieter. An authorised maintenance window can produce some of the same evidence.

## What blue sees

For unexpected use of a trusted program, compare the parent process, account, signer, start time and destination with similar machines. On Windows, process creation event 4688 or Sysmon event 1 can help reconstruct the relationship. Avoid storing sensitive arguments in investigation notes.

Security event 1102 records clearing of the Windows Security log. Check the subject and logon ID. In the Defender operational log, event 5007 reports a configuration change. Compare the previous and new values with approved policy. A change can strengthen protection too.

Compare event time with arrival time and the last sensor heartbeat. Check independent network and identity records. Forward important events to separately protected storage, limit policy changes and alert on loss of coverage. Verify recovery using an approved benign health event.

## Practice

In an invented record, the last heartbeat arrives at 14:00. Network activity continues until 14:30. A collector backlog arrives at 14:35 with original event times throughout the gap. Decide how that changes the explanation. Leave real protection and logs untouched.

## Check yourself

**Why investigate a signed utility?**

- [ ] All built-in tools are unsafe
- [x] Its caller and effects may be unexpected
- [ ] Signing proves the caller's intent

The signature identifies the program's origin.

**What does event 5007 establish?**

- [x] A setting changed
- [ ] All logs were cleared
- [ ] Protection definitely failed

Compare the values before deciding the effect.

**What supports delayed delivery over lost events?**

- [ ] One missing alert
- [x] Later arrivals with original times inside the gap
- [ ] A blank dashboard

The events were produced while the collector appeared quiet.
