---
title: "Red: vulnerability research"
order: 20
side: red
about: "Finding what nobody knew, and telling the right people."
lessons:
  - exploit-protections
  - comparing-patches
  - safe-proofs-of-concept
  - the-cve-process
sources:
  - name: "US Government Accountability Office: the Equifax breach"
    url: https://www.gao.gov/products/gao-18-559
  - name: "NIST SP 800-40r4: Guide to enterprise patch management planning"
    url: https://doi.org/10.6028/NIST.SP.800-40r4
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
---

## Cheat sheet

- Write the expected behaviour before looking at the observed result.
- Record the affected release line and full running revision.
- Use the smallest fictional example that can demonstrate the claim.
- Keep a valid comparison case and record what remains untested.

## Words

- **Advisory** describes a security issue and affected releases.
- **Backport** applies a correction to an older release line.
- **Regression** is a failure of behaviour that previously worked.
- **Control case** gives an expected result to compare with the disputed one.

## What really happened

A public review of a 2017 credit reporting breach identified several contributing factors, including the failure to identify a vulnerable application and weaknesses in detection and database separation. The affected dispute portal handled sensitive records.

A correction notice needs an inventory of running instances. Ask which instance was checked, how its revision was established and which records it could reach.
