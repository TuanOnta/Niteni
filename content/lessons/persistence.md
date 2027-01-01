---
title: Persistence
status: draft
attack:
  - T1053
  - T1543
  - T1547.001
  - T1546.003
  - T1505.003
  - T1136
  - T1053.003
  - T1053.006
  - T1543.002
film: persistence
sources:
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "MITRE ATT&CK: Scheduled Task/Job"
    url: https://attack.mitre.org/techniques/T1053/
  - name: "MITRE ATT&CK: Create or Modify System Process"
    url: https://attack.mitre.org/techniques/T1543/
  - name: "MITRE ATT&CK: Registry Run Keys / Startup Folder"
    url: https://attack.mitre.org/techniques/T1547/001/
  - name: "MITRE ATT&CK: Windows Management Instrumentation Event Subscription"
    url: https://attack.mitre.org/techniques/T1546/003/
  - name: "MITRE ATT&CK: Web Shell"
    url: https://attack.mitre.org/techniques/T1505/003/
  - name: "MITRE ATT&CK: Create Account"
    url: https://attack.mitre.org/techniques/T1136/
  - name: "MITRE ATT&CK: Cron"
    url: https://attack.mitre.org/techniques/T1053/003/
  - name: "MITRE ATT&CK: Systemd Timers"
    url: https://attack.mitre.org/techniques/T1053/006/
  - name: "MITRE ATT&CK: Systemd Service"
    url: https://attack.mitre.org/techniques/T1543/002/
  - name: "Microsoft: Sysmon"
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
---

A responder stops an unfamiliar process. The next morning it returns as soon as someone signs in. Yesterday's process is gone. What survived?

## You will be able to

- Identify the lasting change behind a return to access
- Compare time, sign-in, event and request triggers
- Verify recovery through the event that once caused a return

## A change and a trigger

Persistence gives an attacker a way back after a session ends or a process stops. Some forms launch work automatically. Others leave a route that waits for someone to use it. A useful investigation separates when the route was created, when it could take effect and when it actually did.

## What red does

Windows **Run keys** hold startup instructions used at sign-in. An attacker can abuse this normal convenience to make an unwanted program return under a user's identity. A startup entry can survive a restart even if nobody has signed in yet.

On Linux, **cron** starts jobs according to a schedule. A **systemd** service can start when the machine reaches a particular state, and a timer can activate work later. The account running the work determines its reach. A monthly job can survive a brief observation period unnoticed.

A permanent **WMI event subscription** in Windows connects an event condition to a response. The response can run long after the original process has exited. Monitoring tools also use these subscriptions legitimately.

A **web shell** is server-side code that accepts remote instructions through web requests. It may sit idle between requests. A **new account** similarly preserves a route back without a constantly running process. Changing the original user's password leaves a separate account untouched.

## What blue sees

With appropriate collection, Sysmon event 13 records registry value changes. Events 19, 20 and 21 describe a WMI filter, consumer and their binding. Compare these changes with subsequent process creation. Windows Security event 4720 records account creation. Check who created it and whether later sign-ins were expected.

Compare Linux scheduler records and system journal entries with job owners, unit names and file changes. For a web server, join unexpected file changes to requests and unusual children of the server process. Review deployment history before assigning cause.

Restrict who can change startup settings, publish server files or create accounts. Preserve evidence, remove unauthorised access and observe the relevant trigger again.

## Practice

Compare a fictional process stop at 17:00, a restart at 18:00 and a sign-in at 08:00. The program returns at 08:01. Choose which startup evidence to review first. Explain why the quiet night was inconclusive.

## Check yourself

**Why can stopping a process fail to prevent its return?**

- [ ] The old process never existed
- [x] A lasting instruction can start another instance
- [ ] A reboot creates new accounts

The trigger can outlive the process.

**What links a WMI condition to its response?**

- [x] A subscription binding
- [ ] A browser request
- [ ] A password change

The binding connects the filter and consumer.

**Which check fits a suspected monthly job?**

- [x] Review its schedule and next expected run
- [ ] Only an immediate reboot
- [ ] Only the next sign-in

A quiet hour gives little evidence about a monthly trigger.
