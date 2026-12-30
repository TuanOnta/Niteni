---
title: Blockchain security
status: draft
attack:
  - T1657
  - T1552.004
animation: chain
sources:
  - name: "Ethereum: smart contract security"
    url: https://ethereum.org/en/developers/docs/smart-contracts/security/
  - name: "CWE-841: Improper Enforcement of Behavioral Workflow"
    url: https://cwe.mitre.org/data/definitions/841.html
  - name: "FBI: Internet Crime Complaint Center"
    url: https://www.ic3.gov/
---

A blockchain is a public list that many computers keep together, so that nobody can change old entries. Most of the money is lost somewhere else.

## You will be able to

- Say what a key means here, and why there is no way back
- Explain two typical mistakes in smart contracts
- Decide whether a project needs a blockchain at all

## No bank to call

With a bank, you are a person. Here, you are **a key**. Lost means gone, stolen means gone. No help desk turns a payment back.

So key management becomes the main question:

- Small amounts on the phone, large ones on a device that is never online.
- For companies: **several signatures**, for example three of five people.
- The words for recovery belong on paper, in two places, never in a photo or in the cloud.

## Programs that hold money

A **smart contract** is a program on the list. Everybody can read it, everybody can call it, and often nobody can change it any more. A mistake is public, and it pays a reward to whoever finds it first.

**Order.** A contract sends money first and writes down afterwards that it did. The recipient is a program too, and calls again *before* the note is written. So it gets paid twice, or a hundred times. The rule: check, then write down, then pay.

**Who may do that?** A function that changes the owner has no check. Within seconds, everything is gone.

**Which price?** A contract asks one small market for the price. Someone moves this market for a moment with a borrowed fortune, and gives the money back a second later. All in one single step.

## Bridges and signatures

**Bridges** carry values between two lists. They hold huge sums in one place, and many of the largest thefts happened there.

For individuals, the danger is **the click on "confirm"**. A page asks for a signature that looks harmless. In truth, it allows a foreign program to take everything at any time. Read what you sign, and end old permissions.

## Before the money goes in

1. As little code as possible, and known building blocks.
2. Tests for things that must *never* happen, not only for the good case.
3. A look by people who didn't write it, and time to repair.
4. A limit at the beginning, an emergency stop, and a reward for finders.

## What blue sees

Everything, because the list is public. The path of stolen coins can be followed for years, often to the place where someone turns them into normal money.

## Do you need one?

Ask: *do several parties who don't trust each other have to write into one list, and is there nobody whom all of them accept?* If not, a normal database with a good log is quicker, cheaper, and can be corrected.

## Practice

Think of a process that somebody wanted to put "on the blockchain", for example certificates of a school. Answer the question from the last section in three sentences. What would a signed file do just as well?

## Check yourself

**A contract pays first and notes it afterwards. What can happen?**

- [ ] It pays too slowly
- [x] The recipient calls again before the note, and is paid several times
- [ ] The note gets lost

The order is the mistake. If it is written down first, the second call finds nothing left to pay.

**A company keeps a large sum. How does it protect the key?**

- [ ] One trusted employee has it on a laptop
- [ ] It lies in the cloud with a good password
- [x] Several people have to sign, with devices that aren't online

A single key is a single point at which everything can be lost, by theft or by accident.

**A page asks you to confirm a signature, and you don't understand the text. What do you do?**

- [x] Stop, because it may allow someone to take everything
- [ ] Confirm it, a signature costs nothing
- [ ] Try it with half of the amount

There is no way back and nobody to call. Not signing costs you a minute.
