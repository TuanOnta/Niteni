---
title: Rules of engagement
status: draft
animation: roe
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "ECB: TIBER-EU"
    url: https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html
  - name: "Nmap: legal issues"
    url: https://nmap.org/book/legal-issues.html
---

The same action is a job with permission, and a crime without it. The rules of engagement are the paper that makes the difference. They protect the owner, the team, and the people who happen to be in the way.

## You will be able to

- Name what belongs into the rules
- Find out who may give the permission
- Decide what to do when reality isn't in the paper

## Who may sign?

Not everyone who says "go ahead" may say it. Ask for the person who is **responsible** for the system, and check three more:

- Does it run at a **provider**? Large clouds allow many tests on your own systems, but not all, and have rules on their websites.
- Does a **supplier** operate it? Then they have to agree too.
- Are **people** the target? Then the personnel office, and in many countries the works council, have a say.

## What belongs into it

| Part | Example |
| --- | --- |
| Aim | The question that is to be answered |
| Allowed | Addresses, accounts, buildings, one by one |
| **Forbidden** | Production database, overloading, private phones, the managing director's family |
| Time | Monday to Thursday, 9 to 17, until 30 January |
| Methods | Phishing yes, threats no, no locks opened by force |
| Data | Only look at it, never copy real customer data |
| Contacts | Two people for each side, with a number for the night |
| Stop | Who may stop, with which word |
| End | Clean up, delete data, report by when |

Be exact about the **forbidden** part. "Be careful" helps nobody at two in the morning.

## The letter

For tests in buildings or on the phone, everyone carries a letter: who they are, what they may do, whom to call. Two contacts, because one is always on holiday. If a guard stops you, the test is over at this point: hands visible, show the letter, stay friendly. A good guard is a result, and belongs into the report.

## When reality isn't in the paper

You find a password that opens a system which isn't on the list. It would be easy and very interesting. **Stop, write it down, ask.** The owner can extend the scope with one line. What counts is this line, with a time, before the step.

The same goes if you find traces of a real attacker, something illegal, or a danger for people. For these three cases, write into the rules beforehand whom you call.

## Traps

- An address on the list now belongs to somebody else. Check it on the first day.
- "All systems" sounds generous, and nobody can check it.
- The permission ended yesterday, and the scan is still running.
- The rules were signed, but the people doing the test never read them. Read them aloud together.

## Practice

Write the rules for a small test of your own home network, as if a stranger did it. What do you forbid? Whose permission do you need besides your own, for example that of your internet provider or your family?

## Check yourself

**You find a password for a server that isn't in the scope. What do you do?**

- [ ] Try it once, only to be sure
- [x] Stop, write it down, and ask the owner
- [ ] Leave it out of the report

Without a line that allows it, this step is no longer covered. That you found it is already a good result.

**The head of a department agrees to a test of a server in the cloud. Is that enough?**

- [ ] Yes, it is their server
- [ ] Yes, if they agree in writing
- [x] Only if they may decide that, and the rules of the provider allow it

Permission has to come from everybody who has a say. The provider's rules are public, so check them first.

**A guard stops you during a test in a building. What do you do?**

- [x] Show the letter, stay friendly, and let them call
- [ ] Run away, because the test isn't over
- [ ] Discuss until they give up

The guard did the job well. Running is dangerous for everyone, and what you wanted to know is answered.
