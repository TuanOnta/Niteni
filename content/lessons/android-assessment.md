---
title: Android assessment
status: draft
film: android-assessment
sources:
  - name: OWASP Mobile Application Security Verification Standard
    url: https://mas.owasp.org/MASVS/
  - name: OWASP Mobile Application Security Testing Guide
    url: https://mas.owasp.org/MASTG/
---

A phone records an export while the owner is reading another app. The server sees a perfectly ordinary request from the signed-in user. What evidence could explain who started the export?

## You will be able to

- Read an Android package as a description of possible behaviour
- Explain how an intent can cross an app boundary
- Separate evidence from a standard phone and a rooted lab device

## What ships on the phone?

An Android application package (APK) contains compiled code, resources and a manifest. Unpacking a developer's own test build makes those parts available for inspection. The manifest describes components and permissions. Resources can reveal what a confirmation screen promises. Compiled code may include libraries shared by many apps.

This static review describes what could happen. A feature may be disabled in the installed build or depend on a server decision. Record the package name, build version and signing identity so that observations from two builds do not get mixed together.

## What red does

An intent is a message requesting an action. An explicit intent names a component. An implicit intent describes work that a matching app might handle. An exported component can receive requests from outside its app, subject to permissions.

An attacker-controlled app can ask a poorly protected component to do work using the owner's existing session. The component might trust a request because its own menu normally asks for confirmation. A caller entering elsewhere never saw that menu. Private results sent through a broadly addressed intent can also reach an unintended recipient.

A rooted device gives privileged software wider access to app files and running processes. An attacker with that control may see data unavailable to an ordinary neighbouring app. Keep that assumption visible in every conclusion.

## What blue sees

Watch a release-like test build run on a standard device. Match the activity start, intent action, permission decision and result to a server request ID. Where available, compare the caller's system identity with the expected app. A caller-supplied label is weak evidence. Keep message contents out of logs.

Make internal components private. For deliberate sharing, check the caller, requested object and recipient. Require confirmation at the point of export. Enforce ownership again on the server.

## Practice

In your own training app, export a fictional note through its normal share screen. Cancel once and approve once. Compare the activity history, recipient and server outcome. Identify which observation establishes a completed handoff. Keep any rooted-device observations in a separate column.

## Check yourself

**Why can a menu confirmation fail to protect an export?**

- [x] Another entry point can reach the same work
- [ ] The manifest stores all results
- [ ] Every app shares the same account

The component performing the work must enforce the decision.

**What does an exported activity establish?**

- [x] Outside callers may reach it subject to checks
- [ ] Its results are public
- [ ] The server accepted a request

Exposure alone says little about permission or outcome.

**Why repeat an observation on a standard device?**

- [x] Root privileges change what an observer can access
- [ ] To remove the need for evidence
- [ ] To change the app version

The ordinary app boundary matters to the claim.
