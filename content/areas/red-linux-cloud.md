---
title: "Red: Linux, networks and cloud"
order: 18
side: red
about: "Boundaries on servers, between networks and in the cloud."
lessons:
  - linux-privilege-boundaries
  - pivoting
  - protocol-weaknesses
  - cloud-assessment
  - cloud-privilege-paths
  - kubernetes-attack-paths
  - container-escape
  - pipeline-attack-paths
sources:
  - name: Uploader security update
    url: https://about.codecov.io/security-update/
  - name: "OWASP: CI CD Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html
  - name: "NIST SP 800-190: Application container security guide"
    url: https://doi.org/10.6028/NIST.SP.800-190
---

## Cheat sheet

- Mark which machine, workload or job holds each permission.
- Compare intended network routes with relay and destination records.
- Separate namespace permissions from host access and shared mounts.
- Tie deployment approval to the artifact that actually ran.

## Words

- **Relay** carries communication for another party.
- **Binding** connects a Kubernetes role to its subjects.
- **Mount** exposes a filesystem location to a workload.
- **Provenance** records the origin and build history of an artifact.

## What really happened

In 2021 a coverage reporting service disclosed unauthorised changes to a script used in build pipelines. A customer noticed that the downloaded copy differed from the expected checksum. The service investigated and warned affected users about information available to their build jobs.

An independent record of the approved artifact made the discrepancy visible. Limiting what each job can read also limits the impact of an unexpected change.
