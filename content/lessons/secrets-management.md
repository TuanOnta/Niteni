---
title: Secrets management
status: draft
attack:
  - T1552.001
  - T1552.004
  - T1555.006
animation: secret
sources:
  - name: "OWASP: Secrets Management cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Credentials In Files"
    url: https://attack.mitre.org/techniques/T1552/001/
  - name: "GitHub: secret scanning"
    url: https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning
---

Programs need passwords too. Where they keep them decides whether a small leak stays small.

## You will be able to

- Name the places where secrets hide
- Explain what a secrets manager does
- React in the right order when one leaks

## Where they are found

In code, in settings files, in old commits, in build logs, in images, in chat messages, in tickets, on shared drives, in the history of a shell, in environment variables that an error page prints. Testers find at least one in nearly every company.

A secret in a repository has a special problem. It is copied to every laptop, and it stays in the history when the file is deleted.

## What a secrets manager gives you

- **One place** instead of forty files
- **Rights** for each secret, for people and programs
- **A log** of who read what
- **Changing** without a new release
- **Short-lived secrets**: some can create a database password on request that works for an hour

The program still has to prove who it is to get the secret. On a cloud or in Kubernetes, the platform does this for it. Otherwise you only moved the problem: the password for the password store lies in a file.

## The best secret is none

Ask before storing one: can this work with a role or a workload identity? Then there is nothing to leak, to change or to forget.

## When one leaks

1. **Make it useless.** Change it at the place where it opens something. Do this first, and don't discuss it.
2. **Look at the log**: was it used, from where, for what?
3. **Look further.** What could be reached with it? Which other secrets lay there?
4. **Clean up** the place where it leaked.
5. **Prevent** the next one: a check before each commit, and a scan of the platform.

People often do number 4 first, because it is visible. It is the least important.

## What red does

Searches for words such as `password`, `BEGIN PRIVATE KEY` or the typical beginnings of access keys. On public platforms, programs do this within minutes after each commit.

## What blue sees

Reading of very many secrets by one identity. A secret that is read by a person although only a program needs it. Plant a **false key** that opens nothing and sends an alert when someone tries it. It costs nothing, and it is never wrong.

## Practice

Install a scanner for secrets, such as gitleaks or trufflehog, and run it over the history of one of your own repositories. For each hit: is it real, does it still work, and who has to change it?

## Check yourself

**A key was pushed to a public repository ten minutes ago. What is the first step?**

- [ ] Delete the commit
- [ ] Write to the people who follow the repository
- [x] Make the key invalid

Programs copy new keys within minutes. Everything else can wait.

**The password for the secrets manager stands in a file on every server. What did you gain?**

- [x] Little, because whoever has the file has all secrets
- [ ] Full protection
- [ ] Nothing can leak any more

The program should prove itself through the platform. Then no first password is needed.

**What is a planted false key good for?**

- [ ] It confuses scanners
- [x] Whoever uses it shows that they are searching for keys
- [ ] It replaces a real one

Nobody has an honest reason to use it, so each alert is worth looking at.
