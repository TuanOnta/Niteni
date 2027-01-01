---
title: Comparing patches
status: draft
film: comparing-patches
sources:
  - name: "NIST SP 800-40r4: Guide to enterprise patch management planning"
    url: https://doi.org/10.6028/NIST.SP.800-40r4
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "NIST SP 800-218: Secure Software Development Framework (SSDF) version 1.1"
    url: https://doi.org/10.6028/NIST.SP.800-218
---

A vendor publishes a fix at breakfast. By lunchtime the update dashboard is green, yet a service still reports yesterday's build. Which version is protecting the records?

## You will be able to

- Explain what a binary comparison can establish
- Describe why disclosure changes the urgency of deployment
- Verify the running fix and its intended behaviour

## Two releases, many differences

A source comparison shows changes to the text developers maintain. A binary comparison looks at the compiled files that actually ship. A file digest can establish that two copies differ. It cannot explain why they differ or whether the security property changed.

Compilation can move code, change layout and include different libraries. Even a new build date can change bytes. A small source correction can produce a large binary difference. A different platform or build configuration makes the comparison harder to interpret.

Imagine a label printer that used to accept a job with no owner. The release note says unowned jobs are now refused. That is a claim about behaviour. A comparison showing a changed printing component supports the release history. It still takes a check of the running product to confirm the claim.

## What red does

A public patch gives attackers information about what the vendor considered dangerous. Even without source code, the difference between old and corrected releases can draw attention to a previously obscure weakness. Some attackers focus on organisations still running the affected release after the fix becomes public.

This creates a race. The announcement reaches everyone at once. Installation, restarts and verification take different amounts of time across a fleet. A machine that returns from storage can reopen a gap long after the main rollout. The defensive question is how long affected code remained in use.

## What blue sees

Keep the advisory identifier, affected versions, package source and signature result. Compare installation time, running build identifier, process start time and loaded component version. Check for failed restarts, rollback events and older copies inside another application.

During the exposure period, review application errors, access decisions and unusual activity described in the advisory. An installation event cannot rule out earlier misuse. Prioritise affected services by exposure and consequence. Apply approved temporary restrictions where an update must wait.

## Practice

Use two supplied training builds or their release records. Compare an approved print job and a fictional unowned job against the stated rule. Record expected and observed outcomes. If you only have release records, mark the behaviour unverified. Keep the comparison focused on the published fix.

## Check yourself

**What does a changed binary digest prove?**

- [ ] The security issue is fixed
- [x] The compared bytes differ
- [ ] Every function changed

Build details can change bytes independently of behaviour.

**Why does publication increase urgency?**

- [ ] The patch automatically starts all services
- [ ] Older copies disappear
- [x] Information spreads before every installation finishes

Attackers and defenders learn about the issue on different deployment schedules.

**What best confirms the service uses the fix?**

- [ ] A new package on disk
- [ ] A download receipt
- [x] The running version and a passing regression check

A process can retain an older component in memory.
