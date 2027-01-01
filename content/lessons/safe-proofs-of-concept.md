---
title: Safe proofs of concept
status: draft
film: safe-proofs-of-concept
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: OWASP Web Security Testing Guide
    url: https://owasp.org/projects/web-security-testing-guide
---

A training application displays a private note to a guest. One invented word on screen can establish the error. Opening another person's real notes would add harm without answering a new question.

## You will be able to

- Choose a harmless observation for a specific weakness
- Use a normal case to make a failed check meaningful
- State exactly what a running demonstration establishes

## The smallest useful claim

A proof of concept shows that a particular outcome is possible under stated conditions. Begin with a rule and an observable result. Use an isolated teaching application, disposable accounts and synthetic records. Agree on the stopping point before starting. If an unexpected real record appears, stop and report the exposure without collecting more.

## What red does

An attacker benefits when a program makes the wrong decision about identity, input or state. A safe demonstration can show that decision directly without carrying the consequences further.

**Access control.** In a training app with a built-in account switcher, the owner and guest view the same fictional note. If the guest sees its private marker, information crossed the boundary. A visible menu entry alone would leave that uncertain.

**Input handling.** A preview is supposed to display all text literally. A harmless formatting sample from the lesson appears styled instead. This shows that text was interpreted. It leaves the possibility of executable content untested.

**Business rules.** A mock checkout accepts the same fictional voucher twice in a supplied replay exercise. Compare the final test balance with the promised single credit. Two success messages can appear even when only one credit was recorded.

**Session handling.** A training account signs out. A fresh request through the exercise's session checker still returns a private sample. A page left visible in history would only demonstrate a retained copy.

## What blue sees

Record the build, test roles, expected rule, time, request ID and outcome. Match the visible result with the server's authorisation decision, response or saved state. Keep credentials and unrelated records out of the evidence. A success status might accompany a page that contains only a denial.

Repair the decision where the server performs the work. Repeat both the allowed and denied cases after the fix. A blank application can make every negative test look successful while breaking normal use.

## Practice

In an offline training app with owner and guest views, save a private note marked ACORN. Verify that the owner can read it. Switch to the guest view and record whether the marker appears. Stop after that observation. Clear the sample and report only what those two views showed.

## Check yourself

**Why keep the owner check?**

- [x] It confirms the sample actually exists and can be displayed
- [ ] It grants access to the guest
- [ ] It replaces the denied case

A missing sample can make a broken test appear successful.

**What does unexpected styling establish?**

- [x] Interpretation of formatting
- [ ] Access to other accounts
- [ ] Code execution

The visible effect sets the limit of the claim.

**Which evidence confirms a duplicate credit?**

- [x] Two changes in the saved balance
- [ ] Two notifications
- [ ] Two clicks

The stored outcome determines the financial effect in the exercise.
