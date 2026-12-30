---
title: Security architecture
status: draft
animation: arch
sources:
  - name: "NIST SP 800-160v1r1: Engineering trustworthy secure systems"
    url: https://doi.org/10.6028/NIST.SP.800-160v1r1
  - name: "NIST SP 800-207: Zero trust architecture"
    url: https://doi.org/10.6028/NIST.SP.800-207
  - name: "OWASP: Secure Product Design cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html
---

You can repair a weak password in a minute. A system in which every part trusts every other one takes years. Architecture is about the decisions that are expensive to change. So look at those first.

## You will be able to

- Recognise decisions that deserve an hour of thought
- Ask one question of every part of a drawing
- Write down a decision so that others understand it

## What makes a decision big?

Three signs: it is hard to turn back, many others build on it, and it decides who trusts whom. Examples:

- Where do people sign in, and who knows the passwords?
- Do all customers share one database?
- Which way do changes take into the running system?
- What does a part see if another one is taken over?

The colour of a button isn't one of them. Neither is, mostly, the choice between two similar products.

## One question for each box

Draw the system on one page: people, programs, data, arrows. Then point at each box and ask:

> **If this one belongs to an attacker, what do they get next?**

If the answer is "everything", you have found the most important place. This isn't about preventing the break-in. It is about how far it goes. Good architecture turns a catastrophe into a bad Tuesday.

## Principles that help

- **Every request is checked**, also from inside. A place in the network is no proof of anything.
- **Few rights**, for people and for programs.
- **Separate** what has a different value: customers from each other, test from real, plant from office.
- **Fail closed.** If the check breaks, the answer is no.
- **Simple.** What nobody understands, nobody can protect.
- **See it.** Each part says what it does, in a log that somewhere else is kept.

They sometimes contradict each other. A pump that closes when the check breaks can be dangerous. Then you have to weigh, and write down why.

## The paved road

The best way to make 40 teams build safely isn't a book of rules. It is a **ready building block** that is easier than doing it yourself: a sign-in that works after ten lines, a template with logs and updates already in it. People like to walk on a paved road. Leave the others open, but let those who take them explain why.

## Write down the why

Half a page for each big decision: what was the situation, what did we choose, what did we *not* choose, and why, what follows. In two years, nobody remembers. Then either everything stays because nobody dares to touch it, or a good reason is removed by accident.

## One hour is enough

A review needs no committee. The team draws, somebody from outside asks. At the end there are three things to change and a decision about what stays open. Come early. When the building stands, you can only choose the curtains.

## Practice

Draw a system that you know on one page, such as your home network or a small app. Ask the question for each box. Where is the answer "everything"? Which one change would make the most difference?

## Check yourself

**Which decision deserves the most time?**

- [ ] The name of the server
- [x] Whether all customers lie in one database without separation
- [ ] The product for writing tickets

It is hard to change later, and it decides what a single mistake costs.

**How do you get many teams to build safely?**

- [ ] With a longer document
- [ ] With punishments
- [x] With ready building blocks that are easier than doing it yourself

People take the easy way. If the easy way is the safe one, you hardly need to check.

**Why do you write down what you decided against?**

- [x] Later, others see that it was considered, and why it didn't fit
- [ ] To make the document longer
- [ ] So that nobody asks questions

The reasons can change. Then a new decision is easy, and nobody has to guess.
