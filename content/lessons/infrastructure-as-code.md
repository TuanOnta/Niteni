---
title: Infrastructure as code
status: draft
attack:
  - T1578.005
  - T1525
animation: iac
sources:
  - name: "OWASP: Infrastructure as Code Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Infrastructure_as_Code_Security_Cheat_Sheet.html
  - name: OpenTofu documentation
    url: https://opentofu.org/docs/
  - name: Open Policy Agent documentation
    url: https://www.openpolicyagent.org/docs
---

When servers, networks and rights are written in files, a good idea can be used a hundred times. So can a bad one. The good news: you can read both before they exist.

## You will be able to

- Explain plan, apply and state
- Put checks where they cost the least
- Handle changes that were made by hand

## Writing it down

Tools such as Terraform, OpenTofu, CloudFormation or Ansible read a description and build what it says:

```hcl
resource "aws_security_group_rule" "database" {
  type        = "ingress"
  from_port   = 5432
  to_port     = 5432
  protocol    = "tcp"
  cidr_blocks = ["0.0.0.0/0"]   # everyone on the internet
}
```

The last line is a finding, and you can see it *before* the database exists. A review of ten lines replaces a test of a hundred servers.

The tool compares the files with the real cloud, shows a **plan** of the changes, and carries them out with **apply**. What it knows about the cloud is kept in the **state** file.

## Checks where they are cheap

1. **In the editor:** a hint while typing
2. **At each change:** a scanner such as Checkov or Trivy, and a second person
3. **At the plan:** your own rules, for example "no storage without encryption". Open Policy Agent can do this
4. **In the cloud:** a policy that refuses what must never happen, whoever tries

The last one also counts for people who change things by hand.

## Modules

Give teams ready-made parts that are safe from the start: "a database, as we want it". The easy way then is also the right one. That works better than any list of rules.

## Three traps

- **The state file contains secrets** in plain text. Encrypt it, and limit who may read it.
- **The pipeline is very powerful.** It may change everything, so whoever can change its files can, too. Protect the main branch and the credentials of the pipeline.
- **Drift.** Someone repairs something by hand at night. The next day, the tool turns it back, or the files describe a world that no longer exists. Compare daily, and bring good changes into the files.

## What red does

Reads repositories to learn how a company is built. Looks for state files in open storage. Changes one line in a module that a hundred projects use.

## What blue sees

Every change in the cloud that didn't come from the pipeline. If people work through the pipeline, this list is short, and each line on it is either an emergency or an attacker.

## Practice

Take the example above and write it so that only the web servers may reach the database. Then run a free scanner over both versions, and compare its messages with what you saw yourself.

## Check yourself

**Where is a check the cheapest?**

- [x] Before anything is built, in the file
- [ ] After a year, in an audit
- [ ] After an incident

Changing a line takes a minute. Moving a running database takes a weekend.

**Why is the state file sensitive?**

- [ ] It is very large
- [x] It often contains passwords and keys in plain text
- [ ] It can't be saved

It describes everything the tool knows, including the secrets it created.

**An alert shows a change that didn't come from the pipeline. What do you do?**

- [ ] Nothing, the next run repairs it
- [ ] Forbid the pipeline
- [x] Ask who it was, then either bring it into the files or investigate

It may be an honest emergency. If nobody knows about it, you may have a visitor.
