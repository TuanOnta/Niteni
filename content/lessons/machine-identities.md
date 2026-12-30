---
title: Machine identities
status: draft
attack:
  - T1528
  - T1552.001
  - T1098.001
animation: workload
sources:
  - name: "SPIFFE: identities for services"
    url: https://spiffe.io/docs/latest/spiffe-about/overview/
  - name: "OWASP: Workload Identity Federation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Workload_Identity_Federation_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Steal Application Access Token"
    url: https://attack.mitre.org/techniques/T1528/
---

For every person in a company there are many more programs that sign in somewhere. They never forget their password, never go on holiday, and hardly anyone looks after them.

## You will be able to

- List the kinds of identities that aren't people
- Explain how a program can prove itself without a stored secret
- Bring order into old service accounts

## Who else signs in?

Service accounts, API keys, access tokens, certificates, build pipelines, bots and AI agents. They share three problems:

- **No owner.** The person who made them left.
- **Too much power**, because "it didn't work otherwise".
- **No second factor.** A program can't look at its phone. Whoever has the key is the program.

## Better than a stored key

The best secret is one that doesn't exist. On most platforms, a program can prove what it is because the platform knows what it started:

- On a cloud, a machine or function has a **role** and gets short-lived credentials.
- In Kubernetes, a pod gets a token for its **service account**.
- A build pipeline shows a signed statement ("I am this repository, on this branch") and swaps it for access. This is **workload identity federation**.
- **SPIFFE** describes a name and a short certificate for services on any platform.

All of them have the same gain: credentials live for minutes, so stealing one is hardly worth it.

## Cleaning up the old ones

1. **Find** them. Look for accounts with a password that never expires and for keys that are older than a year.
2. **Ask** who owns each one. If nobody answers, watch what it does for some weeks.
3. **Reduce** its rights to what it really used.
4. **Limit** from where it may sign in. A backup account has no business on a laptop.
5. **Replace** the stored key by one of the ways above.
6. **Turn off** what stays silent. Turn off first, delete later.

## What red does

Looks for keys in repositories, scripts, build logs and old images. A program's key is better than a person's: nobody notices that it is used at night, because programs work at night.

## What blue sees

Programs are boring, and that helps you. The same calls, from the same place, every day. A service account that signs in interactively, that comes from a new address or that suddenly lists all storage is an alert you can trust.

## Practice

In a lab, a repository or a cloud account of your own, make a list of every key and token that a program uses. Give each an owner, a purpose and an end date. How many of them could be replaced by a role?

## Check yourself

**Why is a service account attractive to attackers?**

- [ ] It always has a weak password
- [x] It often has much power, no second factor and nobody who watches it
- [ ] It can sign in to social networks

Nobody misses it, and nobody is surprised when it works at three in the morning.

**How can a program on a cloud machine sign in without a stored key?**

- [x] The platform knows which machine it is and gives it short-lived credentials
- [ ] It uses the password of the administrator
- [ ] It can't

The platform started the machine, so it can vouch for it. Nothing has to be written into a file.

**You found 40 service accounts without an owner. What is a careful first step?**

- [ ] Delete all of them today
- [ ] Give them stronger passwords
- [x] Watch what each one does, then turn off the silent ones

Turning off can be undone in a minute. Deleting the account that runs the salaries can't.
