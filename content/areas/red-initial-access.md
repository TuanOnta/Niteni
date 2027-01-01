---
title: "Red: initial access"
order: 15
side: red
about: "The ways in: people, passwords, radio, doors and edge devices."
lessons:
  - social-engineering-tests
  - password-audits
  - mfa-weaknesses
  - vpn-and-edge-devices
  - third-party-access
  - wireless-assessment
  - physical-assessment
sources:
  - name: "New York State Department of Financial Services: the attack on Twitter"
    url: https://www.dfs.ny.gov/reports-and-publications/other-reports/Twitter_Report
  - name: "MITRE ATT&CK: initial access"
    url: https://attack.mitre.org/tactics/TA0001/
  - name: "OWASP: Multifactor Authentication cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
---

## Cheat sheet

| Way in | How to test it safely | What helps most |
| --- | --- | --- |
| Call or mail | Does the process hold? Harmless requests, agreed limits | An easy way to report it, and a call back to a known number |
| Password | Guess offline, with permission and without names | Refuse known passwords, ask for a second factor |
| Second factor | Which door doesn't ask for it? | Passkeys and security keys |
| Device at the edge | Compare its version with the maker's page | Updates within days, administration not on the internet |
| Supplier | A test account with the same rights | Closed, until somebody opens it for one job |
| Radio | Your own network and your own devices | Certificates, and a separate network for guests |
| Door | With a letter, and never alone | Somebody who asks: "Can I help you?" |

**Never in a test**

- Private accounts and private phones
- Stories about accidents, illness or a dismissal
- Real passwords that you keep
- Known holes in a device that is in use
- The network of the neighbours

**When an account was taken over,** the order matters: end its sessions, set a new password, look at the registered second factors, find out since when, and find the computer where it began.

## Words

- **Phishing:** a false message that wants a sign-in or a click
- **Vishing:** the same by phone
- **Pretext:** the story that somebody tells to be believed
- **Password spraying:** one password, tried with many accounts
- **Credential stuffing:** stolen names and passwords, tried at other services
- **Prompt bombing:** asking for the second factor until somebody agrees
- **Session:** the proof that somebody has just signed in
- **Passkey:** a sign-in that works only at the real page
- **Edge device:** a machine between the internet and your network, such as a VPN
- **Evil twin:** a false access point with a name you know
- **Tailgating:** walking through a door behind somebody else

## What really happened

On the afternoon of 14 July 2020, several employees of Twitter got a call. It was the help desk, said the voice, because of the problem with the VPN. Everybody worked from home at that time, and such problems were common. The callers even knew personal details. They sent the employees to a page that looked exactly like the real one. Whatever was typed there went straight to the real page. That one asked for the second factor, and some confirmed it.

Some employees reported the calls. At least one believed them, and that was enough. The first account couldn't do much, but it could read internal pages. There, the callers learned whom to call next. The tools for managing accounts were open to more than 1,000 employees.

Within about a day, they had taken over 130 accounts. From 45 of them, some very well known, they asked for bitcoin. They got around 118,000 dollars.

**What stays:** a second factor that only asks "Is that you?" can be talked away. A security key would have stopped this, says the report of New York's financial regulator. And powerful tools need fewer people, and a second person for the important steps.
