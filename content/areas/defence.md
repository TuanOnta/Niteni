---
title: Defence and response
order: 8
side: blue
about: "Seeing an attack, understanding it, and stopping it."
lessons:
  - logging-strategy
  - working-with-a-siem
  - alert-triage
  - phishing-analysis
  - business-email-compromise
  - endpoint-investigation
  - detection-engineering
  - behaviour-analytics
  - automating-response
  - threat-hunting
  - deception
  - insider-threat
  - data-loss-prevention
  - threat-intelligence
  - profiling-threat-actors
  - incident-response
  - cloud-incidents
  - ransomware-response
  - crisis-communication
sources:
  - name: "PwC for the Irish health service: the Conti attack"
    url: https://cyberireland.ie/wp-content/uploads/2022/02/conti-cyber-attack-on-the-hse-full-report.pdf
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "Microsoft: Sysmon"
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
---

## Cheat sheet

**Five questions for each alert:** What happened? Who and what is it about? Is it normal here? What came before and after? Did it work?

| Windows event | Means |
| --- | --- |
| 4624, 4625 | Sign-in worked, or failed |
| 4672 | Sign-in with special rights |
| 4688 | A process started |
| 4697, 7045 | A service was installed |
| 4698 | A scheduled task was created |
| 4720 | A user was created |
| 4728, 4732 | Someone was added to a group |
| 4740 | An account was locked |
| 1102 | **The security log was cleared** |

| Kind of sign-in | Means |
| --- | --- |
| 2 | At the keyboard |
| 3 | Over the network |
| 5 | A service |
| 10 | Remote desktop |

**Wake somebody up for:** deleted backups or old versions, a cleared log, a new administrator at night, a security tool that is switched off, a decoy that was touched.

**The first hour of an incident:** one leads, one writes, others investigate, one speaks. Look around before you clean. Talk on a channel the attacker can't read.

## Words

- **Alert:** a question, not an answer
- **False alarm:** the rule fired on something else
- **SIEM:** all logs in one place
- **EDR:** watches what happens on a computer
- **Triage:** deciding what comes first
- **Indicator:** a trace that can be searched for
- **Contain:** stop it from spreading
- **Playbook:** the steps for one kind of case
- **Decoy:** something that nobody has a reason to touch
- **Dwell time:** how long an attacker was there unnoticed

## What really happened

On 18 March 2021, someone in the Irish health service opened an Excel file from a mail. On 31 March, the virus scanner recognised two tools of attackers on this computer. It was set to watch only, so it didn't stop them. On 13 May, another company wrote that there were open alerts on at least 16 systems. The answer was to restart servers.

In the early hours of 14 May, everything was encrypted: more than 2,800 servers and 3,500 computers. Hospitals went on with pen and paper. The attackers gave out the key for free after six days, and still it took three months until every server could be read again.

The Department of Health had the same attackers in its network. **It acted on an alert, and was mostly spared.**

**What stays:** there were eight weeks and many alerts. One that is understood is enough.
