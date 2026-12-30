---
title: Data loss prevention
status: draft
attack:
  - T1567.002
  - T1048
  - T1052.001
  - T1114.003
animation: dlp
sources:
  - name: "MITRE ATT&CK: Exfiltration Over Web Service"
    url: https://attack.mitre.org/techniques/T1567/
  - name: "MITRE ATT&CK: Exfiltration Over Alternative Protocol"
    url: https://attack.mitre.org/techniques/T1048/
  - name: "EU: General Data Protection Regulation"
    url: https://eur-lex.europa.eu/eli/reg/2016/679/oj
---

Data leaves a company every minute, and nearly always for a good reason. Data loss prevention tries to notice the few cases that aren't good, without standing in everyone's way.

## You will be able to

- Find out which data is worth protecting, and where it lies
- Choose between asking, blocking and watching
- Say honestly what such a system can't stop

## First know what you have

Nobody can protect "everything". Choose three kinds of data that would really hurt: customer records, designs, salaries. Then find where they lie. The answer is always surprising: in old mails, in test systems, in a folder from 2017.

Often the best protection is the cheapest: **delete what nobody needs**. What isn't there can't be lost.

## How it recognises data

| Method | Good for | Weakness |
| --- | --- | --- |
| Pattern | Card numbers, ID numbers | Many numbers look similar |
| Exact copy | Rows of your own customer list | Needs care when the list changes |
| Label | Files marked as confidential | Someone has to set the label |

For card numbers, a check digit helps. One in ten random numbers still passes, so ask for several in one file before you raise an alarm.

## Three places to look

**At rest:** on servers and in the cloud. **On the move:** in mails, uploads and messages. **In use:** copying, printing, USB sticks. Begin with mail and web uploads. Most accidents happen there.

## Ask, block or watch?

- **Watch** first, for some weeks. You will learn how people really work, and avoid stopping the payroll.
- **Ask** next. A window that says "This contains 400 customer numbers. Do you want to send it to an outside address?" stops most accidents.
- **Block** only what is never right, such as a customer list to a private mailbox.

If the approved way is slow, people find another one. Give them an easy way to share large files safely, before you close the bad ones.

## New exits

Chat services with artificial intelligence are an exit like any other. People paste contracts into them to get a summary. Offer an approved service, and say clearly what may go into it.

## What red does

Packs data with a password, so that nobody can look inside. Splits it into small pieces. Uses a service that the company uses too, so that the address looks fine. Sends it slowly through a way that nobody checks.

## What it can't do

It doesn't stop a determined person with a camera. It hardly sees into encrypted files. It is a seat belt and not a wall, and it doesn't replace narrow rights.

## What blue sees

Packed files with a password, uploads far above the usual size, a service that nobody else uses, and one person who clicks "send anyway" twenty times. The last one is a reason for a talk, not for an alarm.

## Practice

Search your own mailbox or cloud storage for one kind of sensitive data, such as copies of an identity card. How many places did you find? Delete what you don't need any more, and end the links that are still shared.

## Check yourself

**What should you do before turning on any rule that blocks?**

- [x] Watch for some weeks and learn how the data is really used
- [ ] Inform the press
- [ ] Encrypt all mails

Otherwise you stop honest work on the first day, and lose the support that you need later.

**Someone photographs a screen with a private phone. What does the system do?**

- [ ] It blurs the picture
- [ ] It blocks the phone
- [x] Nothing, it can't see that

Every tool has an edge. Here, only narrow rights help: whoever can't open the list can't photograph it.

**Why is a question often better than a block?**

- [ ] It is cheaper to build
- [x] Most cases are accidents, and the person can correct them at once
- [ ] Attackers always answer honestly

The sender knows best whether it is right. The question also reminds them of the rule, at the only moment when it matters.
