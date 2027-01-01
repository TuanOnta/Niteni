---
title: Pipeline attack paths
status: draft
attack:
  - T1195.002
  - T1195.001
  - T1677
film: pipeline-attack-paths
sources:
  - name: "OWASP: CI CD Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Compromise Software Supply Chain"
    url: https://attack.mitre.org/techniques/T1195/002/
  - name: "MITRE ATT&CK: Compromise Software Dependencies and Development Tools"
    url: https://attack.mitre.org/techniques/T1195/001/
  - name: "MITRE ATT&CK: Poisoned Pipeline Execution"
    url: https://attack.mitre.org/techniques/T1677/
  - name: "OWASP: Software Supply Chain Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html
  - name: "SLSA: supply chain levels"
    url: https://slsa.dev/
---

A release contains code nobody approved. The application revision matches the review exactly. The next place to look is the machinery that turned that revision into a release.

## You will be able to

- Explain how a pipeline can run unreviewed work
- Identify when build credentials become exposed
- Trace a dependency from its source to a released file

## What actually runs?

A pipeline is a series of jobs that build, test and publish software. A runner is the machine or container that performs a job. It may receive source files, downloaded packages, saved build results and credentials. Each input has an owner. The person approving a release needs to know which of those owners could change the output.

## What red does

In **poisoned pipeline execution**, an attacker influences instructions a trusted runner follows. A reviewed workflow can still call a build script supplied by an untrusted change. If that job has release privileges, work intended only for testing inherits the power to affect a release.

**Secret theft** occurs when untrusted work gains access to a credential intended for a different step. A build token may allow publishing or access to private source. Copies can survive in diagnostic output or saved artifacts. Hiding a value in displayed logs does little to limit what the running process can do with it.

**Dependency confusion** occurs when a resolver accepts an unintended package under a familiar name. A project expects a private component, but source selection rules permit another publisher's package. A matching name and a successful test run cannot establish origin.

## What blue sees

Start with the run ID and triggering event. Compare the reviewed revision with the workflow revision, runner identity, resolved package source, version and digest. A digest identifies particular bytes. Compare it with an independently approved value.

Follow credential issue and use through the secret manager and destination service. Compare job times with publish events. A credential used after a short test job ended deserves review. Keep secret values out of the record.

Separate untrusted tests from publishing. Use short-lived credentials scoped to one job. Bind private package names to trusted sources and verify locked dependencies. Check signed build records that connect the release digest to its inputs and builder.

## Practice

Compare two fictional runs of the same revision. One resolves a package from the private registry. The second uses a different registry and digest. Identify which release to hold and what to check if both runners had publishing rights.

## Check yourself

**Why review scripts called by a trusted workflow?**

- [ ] Only workflow names affect execution
- [x] They can supply instructions under the runner's identity
- [ ] Tests always run without credentials

A trusted entry point can delegate work to changed files.

**What helps identify dependency confusion?**

- [ ] The application revision alone
- [x] The selected registry and package digest
- [ ] The number of successful tests

The same name can identify different components.

**Why limit a test job's credentials if logs are masked?**

- [ ] Masked logs prevent publication
- [x] The job can still use available credentials
- [ ] Masking invalidates tokens

Display rules do not constrain the running process.
