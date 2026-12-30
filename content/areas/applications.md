---
title: Application security
order: 5
side: build
about: "How software is attacked, and how to build it so that it holds."
lessons:
  - threat-modelling
  - web-testing-method
  - broken-access-control
  - injection
  - cross-site-scripting
  - cross-site-request-forgery
  - server-side-request-forgery
  - file-upload
  - deserialisation
  - business-logic
  - race-conditions
  - api-and-oauth-security
  - mobile-app-security
  - desktop-apps
  - memory-safety
  - fuzzing
  - secure-code-review
sources:
  - name: "CISA: the attacks on MOVEit Transfer"
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-158a
  - name: OWASP Application Security Verification Standard
    url: https://owasp.org/www-project-application-security-verification-standard/
  - name: "OWASP: Secure Product Design cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html
---

## Cheat sheet

| Weakness | What stops it |
| --- | --- |
| Reading other people's data | The server asks for the object together with its owner |
| Injection | Separate the command from the values: parameters |
| Cross-site scripting | Encode for the place of output, plus a content security policy |
| Cross-site requests | `SameSite` cookies and a token |
| Requests through your server | A list of allowed targets |
| Dangerous uploads | Own names, own folder, checked content |
| Dangerous objects | Only plain data formats from strangers |
| Two at the same time | Let the database lock, or count |
| Secrets in the code | A secrets manager, and a new key |

**Five questions for each function:** Who may use it? Whose data is it? What does it do with my input? What if I skip a step? What does it tell me?

| Header | Does |
| --- | --- |
| `Content-Security-Policy` | Says where scripts may come from |
| `Strict-Transport-Security` | Only encrypted, from now on |
| `X-Content-Type-Options: nosniff` | Stops guessing of file types |
| `Set-Cookie: Secure; HttpOnly; SameSite` | Protects the session |

## Words

- **Input:** everything that comes from outside, also from your own app
- **Encoding:** making text harmless for the place where it is shown
- **Session:** how the server knows you again
- **API:** a door for programs
- **Same origin:** pages may only read what belongs to them
- **Border of trust:** where control changes
- **Threat model:** thinking about attacks before building
- **Dependency:** code from others in your program
- **Fuzzing:** trying very many strange inputs
- **Race condition:** the result depends on who is quicker

## What really happened

Many organisations use a product called MOVEit Transfer to exchange large files with others. From 27 May 2023, the group CL0P used a weakness in it that nobody had known: SQL injection, one of the oldest there is. The attackers put a small page on the server called `human2.aspx`. The real one was called `human.aspx`. Through it, they took data from the databases behind.

**What stays:** a place for exchanging files collects the data of many people. What was picked up can be deleted. And a file that looks almost like its neighbour deserves a second look.
