---
title: Automating response
status: draft
animation: playbook
sources:
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
  - name: "Google SRE book: managing incidents"
    url: https://sre.google/sre-book/managing-incidents/
  - name: "OWASP: Webhook Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
---

Machines are fast, never tired, and wrong a thousand times in a row if you let them. Good automation takes away the searching and leaves the deciding to people, until it has earned more.

## You will be able to

- Turn a routine into a playbook
- Decide what may happen without a human
- Build in limits and a way to stop

## First by hand

A **playbook** is a list of steps for one kind of alert. Do it by hand ten times and write down each step. Only then you know which steps are always the same. Whoever automates a process that nobody understands gets the same confusion, only faster.

## Collect, ask, act

**Collecting** is safe. Look up the owner of a computer, the age of a domain, the last sign-ins. Most of the time in triage goes into this, so automate it first.

**Asking** is nearly safe. The system sends a message to a user: "Was this you?" But remember that the attacker may be the one who answers.

**Acting** changes something. For each action, ask two questions:

| Action | If it is wrong | Can it be undone? | So |
| --- | --- | --- | --- |
| Add facts to the alert | Nothing | Yes | Automatic |
| Isolate one laptop | One person can't work | Yes, quickly | Automatic at high certainty |
| Lock an administrator | Repairs may stop | Yes | Ask a person |
| Delete a mail everywhere | An important mail is gone | Partly | Ask, or only hide it |
| Block a large network | Customers are locked out | Yes, after damage | Person, with a second one |

## Limits save you

- **A maximum:** never lock more than five accounts in an hour without asking.
- **A list of things that are never touched:** domain controllers, medical devices, the accounts for emergencies.
- **An end:** a block runs out after a day, unless someone confirms it.
- **One switch** that stops everything, known to everyone on duty.

## The robot is a target

The automation can lock accounts, isolate computers and read mailboxes. Its key is worth more than that of most administrators. Give it only the rights for its playbooks, keep its key in a secrets manager, and watch it as closely as a person.

## What red does

Attackers who know your rules use them. They fail to sign in as every administrator until all of them are locked out. They fake the address of your own supplier, so that you block it. **Every automatic action is also a tool for whoever can trigger it.**

## What blue measures

How long until someone looks? How often did a person say no to the suggestion? If that never happens for one action over many weeks, let it run alone. If it happens often, the playbook is wrong.

## Practice

Choose a task that you did three times last week. Write its steps, and mark each as collect, ask or act. For each step that acts, write what happens if the machine is wrong.

## Check yourself

**What should be automated first?**

- [ ] Locking accounts
- [x] Collecting the facts for an alert
- [ ] Deleting mails

It saves the most time and can't harm anyone. Actions come later, one by one.

**Five wrong passwords lock an account automatically. How can an attacker use that?**

- [ ] Not at all
- [ ] They learn the password
- [x] They lock out all administrators on purpose

Each automatic action can be triggered from outside. A limit and an emergency account keep you able to work.

**Why does a block need an end date?**

- [x] Addresses change hands, and nobody remembers old blocks
- [ ] The firewall deletes it anyway
- [ ] The law demands it

In a year, the address belongs to a customer. A block that runs out has to be renewed by someone who still knows the reason.
