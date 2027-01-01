---
title: iOS assessment
status: draft
film: ios-assessment
sources:
  - name: OWASP Mobile Application Security Verification Standard
    url: https://mas.owasp.org/MASVS/
  - name: OWASP Mobile Application Security Testing Guide
    url: https://mas.owasp.org/MASTG/
---

A statement flashes on screen after the previous reader signs out. The service has refused every new request. Where else could the image have come from?

## You will be able to

- Locate the declarations and resources in an iOS test build
- Follow a private record from download to local copies
- Explain how a jailbreak changes the strength of a finding

## Start with the build

An IPA is an archive used to distribute an iOS application. Unpacking a development archive you own reveals an app bundle inside its Payload folder. The bundle contains the executable, resources and an Info.plist file. That file describes settings such as supported link schemes and explanations for permission requests.

Signed entitlements describe capabilities the app can use, such as access to a shared container. A declared capability tells you what to investigate. It cannot establish that a statement was ever saved there. Match the bundle identifier and build number to the running app.

## What red does

An attacker with access to an unlocked shared device can take advantage of private information that outlives a session. An app might remove its sign-in token yet leave a preview in a history list. A background snapshot can briefly show the previous screen when switching apps. A shared extension may keep its own copy.

The app sandbox normally separates one application's files from another's. A jailbroken device can weaken that isolation and give privileged software access to files or running memory. A copy visible only under those conditions supports a different claim from a preview visible during ordinary use.

The Keychain can protect small secrets under specific access conditions. It cannot protect a second copy that the app has already written to a document, a log or a backup.

## What blue sees

Watch a test build through download, backgrounding, sign-out and a change of account. Compare application lifecycle messages, local file creation and removal times, protection settings and service request IDs. Use a marker in place of statement text. Check the backup policy separately from live storage.

A visible preview with no fresh network request points towards a local copy. Distinguish a brief system snapshot from an image that reopens inside the app. Cover sensitive screens before backgrounding, shorten cache lifetimes and clear account-specific copies when the session ends.

## Practice

On a standard test device with your own sample build, display an invented statement marked PINE. Switch apps, sign out and reopen the reader. Record where the marker appears and for how long. Repeat with a blank statement to distinguish old content from a normal placeholder.

## Check yourself

**What establishes that a shared container received data?**

- [ ] A permission explanation
- [x] An observed write linked to the sample
- [ ] A capability alone

A declaration cannot establish actual use.

**Why might a preview survive Keychain cleanup?**

- [ ] Keychain stores every screen
- [x] The image has a separate lifetime
- [ ] A server must still be signed in

Each stored copy needs its own cleanup rule.

**What makes the exposure relevant to an ordinary shared phone?**

- [ ] The archive size
- [x] The next reader sees the marker on a standard device
- [ ] Only a privileged memory observation

The observation matches the access assumed in the finding.
