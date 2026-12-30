---
title: "Kubernetes can be controlled without signing in"
severity: critical
technique: T1609
sources:
  - name: "CWE-306: Missing Authentication for Critical Function"
    url: https://cwe.mitre.org/data/definitions/306.html
  - name: "OWASP: Kubernetes Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Kubernetes_Security_Cheat_Sheet.html
---

## What is wrong

The API, the dashboard or the kubelet of the cluster can be reached, and answers without a sign-in.

## What can happen

Anyone who can reach it can start containers, read secrets and take over the whole cluster.

## How to fix it

- Block access from outside, and switch off anonymous access.
- Give accounts only the rights they need, with RBAC.
- Look for containers and accounts that nobody knows.
