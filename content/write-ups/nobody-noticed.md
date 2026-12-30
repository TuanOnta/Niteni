---
title: "Nobody noticed this attack"
severity: medium
sources:
  - name: "CWE-778: Insufficient Logging"
    url: https://cwe.mitre.org/data/definitions/778.html
---

## What is wrong

The test was not prevented, and it caused no alert. Blue only learned about it from red.

## What can happen

A real attacker could do the same, and would have time for the next steps. The longer it stays unnoticed, the more expensive it gets.

## How to fix it

- Find out which log should have shown it, and whether that log arrives.
- Write a detection for it, and test it with the same steps.
- Write down what an analyst has to do when it alerts.
