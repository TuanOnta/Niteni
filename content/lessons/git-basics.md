---
title: Git basics
status: draft
attack:
  - T1213.003
  - T1552.001
animation: cicd
sources:
  - name: Pro Git
    url: https://git-scm.com/book/en/v2
  - name: "MITRE ATT&CK: Code Repositories"
    url: https://attack.mitre.org/techniques/T1213/003/
  - name: "OWASP: Secrets Management cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
---

Git keeps the history of nearly all software, and more and more of rules, reports and infrastructure too. It never forgets, which is wonderful for evidence and terrible for passwords.

## You will be able to

- Explain commits, branches and remotes
- Review a change before it goes in
- Know what to do when a secret was committed

## The history of a folder

A **repository** is a folder with a memory. A **commit** is one saved step: what changed, who changed it, when and why. Each commit has an ID that is worked out from its content and from the commit before it, so nobody can change old history without changing every ID after it.

A **branch** is a line of work. People change things on their own branch and ask to add them to the main one, in a **pull request**. Someone else reads the change first. That small habit is one of the strongest controls in software.

A **remote** is a copy somewhere else, for example on GitHub or GitLab. `git push` sends commits there, `git pull` brings them back.

## Names prove nothing

Git believes whatever name you type. Anyone can create a commit "by" someone else. Signed commits prove who really made one, and platforms show a mark next to them.

## Git never forgets

Deleting a file removes it from the newest state, not from the history. A password that was committed for five minutes is still in the old commit, in every copy, and perhaps in a search engine. When that happens:

1. **Change the secret at once.** Nothing else really helps.
2. Look in the logs whether someone used it.
3. Clean the history if you must, knowing that copies stay.
4. Add a check that stops the next one before it is committed.

## What red does

Reads. A repository tells an attacker how a system is built, which packages it uses, what the servers are called and often how to sign in. A leaked `.git` folder on a web server gives away the whole source. Someone who can write to a repository can also change what the build produces.

## What blue sees

Platform logs show new access keys, changed permissions, repositories that became public, and one account that copies very many repositories. Protect the main branch: no direct changes, one review, and checks that have to pass.

## Practice

Create a repository, add a file with an invented password, commit it, delete the file and commit again. Now find the password with `git log -p`. Then read how secret scanning works on the platform you use.

## Check yourself

**A password was committed and removed in the next commit. Is it safe now?**

- [ ] Yes, the file is gone
- [x] No, it is still in the history, so change it
- [ ] Yes, if the repository is private

Everyone who can read the repository can read its past. Private repositories get copied, shared and leaked too.

**What proves who made a commit?**

- [ ] The name in it
- [ ] The email address in it
- [x] A signature that belongs to that person

The name and the address are only text that anyone can type.

**Why protect the main branch with a review?**

- [x] One stolen or careless account can't change the product alone
- [ ] It makes Git faster
- [ ] It keeps the history short

A second person is a control that works against mistakes and against attackers.
