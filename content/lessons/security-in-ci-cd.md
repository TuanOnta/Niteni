---
title: Security in CI/CD
status: draft
attack:
  - T1677
  - T1195.002
  - T1552.001
animation: cicd
sources:
  - name: OWASP Top 10 CI/CD security risks
    url: https://owasp.org/www-project-top-10-ci-cd-security-risks/
  - name: "OWASP: CI CD Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html
  - name: "OWASP: GitHub Actions Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/GitHub_Actions_Security_Cheat_Sheet.html
---

The pipeline that builds and delivers your software may do nearly everything, and it does it without asking. Protect it like production, because it can change production.

## You will be able to

- Draw a pipeline with its secrets and rights
- Put security checks into it without stopping the team
- Explain how a pipeline itself is attacked

## Why it is so powerful

A build server reads all code, holds the keys for the cloud, signs the product and installs it for your customers. Whoever can tell it what to do doesn't need to attack anything else.

## Checks along the way

| Moment | Check |
| --- | --- |
| Commit | Secrets, simple mistakes |
| Pull request | Review by a person, static analysis, new packages |
| Build | Known weaknesses in packages, a list of parts (SBOM) |
| Before release | Tests of the running application, signature |
| At installation | Only signed results are accepted |

Start with few checks that are nearly always right. A pipeline that is red all day gets ignored, or switched off.

## Protecting the pipeline itself

1. **Untrusted code gets no secrets.** A change proposed by a stranger must not run with your keys. This is the classic mistake with public repositories.
2. **Pin foreign steps** to an exact commit and not to a name such as `v4`. In 2025, a popular action was changed, and thousands of pipelines printed their secrets into the log.
3. **Short-lived access.** Let the pipeline prove itself to the cloud with a signed statement instead of a stored key.
4. **A fresh machine for each run.** What one build leaves behind, the next one could use.
5. **The build file is code.** Who may change it? Changes need a review like any other.
6. **Separate** building from installing, with different rights.

## What red does

Looks for a pipeline that runs on every proposed change. Puts a command into the build file or into a test. Reads secrets out of old logs. This is called *poisoned pipeline execution*.

## What blue sees

A build that talks to an unknown address. A build file changed by someone who never did it before. A release without a matching commit. New keys or machines for builds. Collect the audit log of the platform in your SIEM. Most companies forget it.

## Practice

Look at the pipeline of an open source project you like (often `.github/workflows`). Which foreign steps does it use, and are they pinned to a commit? Which secrets could a proposed change reach?

## Check yourself

**Why pin a foreign build step to a commit?**

- [x] A name can later point to other code, a commit can't
- [ ] Commits are faster
- [ ] Names are forbidden

Whoever takes over the project can move the name. Your build would then run their code with your secrets.

**A pull request from a stranger starts a build with access to the cloud key. What can happen?**

- [ ] Nothing, the code isn't merged
- [x] The change can print or use the key
- [ ] The build becomes slower

The code runs before anyone has read it. That is why untrusted changes get no secrets.

**The security check fails in half of all builds because of false alarms. What do you do?**

- [ ] Tell the team to be patient
- [ ] Remove all checks
- [x] Keep the few rules that are nearly always right, and improve the rest outside

People stop looking at a check that cries wolf. Trust is worth more than the number of rules.
