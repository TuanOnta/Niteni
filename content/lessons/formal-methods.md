---
title: Formal methods
status: draft
animation: formal
sources:
  - name: TLA+
    url: https://lamport.azurewebsites.net/tla/tla.html
  - name: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3"
    url: https://www.rfc-editor.org/info/rfc8446
  - name: "NIST SP 800-160v1r1: Engineering trustworthy secure systems"
    url: https://doi.org/10.6028/NIST.SP.800-160v1r1
---

Tests show that mistakes exist. They never show that none exists. For some systems, that isn't enough. Formal methods use mathematics to look at *every* case, and they are less scary than their name.

## You will be able to

- Explain the difference between testing and proving
- Write down a rule that must always hold
- Say what a proof does not promise

## Two questions about a lock

A lock for ships has two doors. A test asks: "I press this button, then that one. Is everything fine?" A **model checker** asks: "Is there *any* order of events after which both doors are open?" It builds all states that the system can reach and looks at each of them. If it finds a bad one, it shows the way there, step by step.

This is worth most where many things happen **at the same time**. People are bad at imagining that, and tests rarely hit the right moment.

## Three kinds

| Kind | You write | You get |
| --- | --- | --- |
| Types and automatic checks | Normal code, with a little more information | Whole classes of mistakes disappear |
| Model checking | A small model and rules | A counterexample, or "holds in this model" |
| Proof | A detailed argument, checked by a machine | Certainty for exactly this sentence |

From top to bottom, effort and certainty grow. You already use the first line, if your language checks types.

## The most useful part

It is the first step: **writing down what must always hold**. For example:

- Nobody gets a key without a valid sign-in.
- The sum of all accounts stays the same.
- A closed finding always has a passed retest or an accepted risk.

Many mistakes are found while people argue about this sentence. You can start today, with normal tests that try thousands of random inputs and check one of these rules each time.

## Where it is used

For the rules by which computers talk to each other: TLS 1.3 was examined like this *before* it was finished, and mistakes were found in time. For large cloud services, where a rare order of events would lose data. For aircraft, trains and smart contracts.

## What a proof doesn't promise

- **That the rule is the right one.** If you forgot to demand something, it isn't checked.
- **That the program is like the model.** Between them lies the work of humans.
- **That the world behaves.** Someone can cut the cable, or read the key off a note.

And there is a limit in practice. With every switch, the number of states doubles. Twenty switches make more than a million. So models must be small, and leaving things out is the real art.

## When is it worth it?

When a mistake is very expensive or dangerous, or when nobody can repair it later. For a normal website, good tests are the better choice.

## Practice

Choose a machine from daily life, such as a lift. Write three rules that must always hold, for example "it never moves with an open door". Then look for an order of events that could break one of them.

## Check yourself

**What can a model checker do that a test can't?**

- [ ] Run faster
- [x] Look at every state that the model can reach
- [ ] Find spelling mistakes

A test shows single ways. The checker visits them all, also the one that nobody thought of.

**A proof says: "The rule holds." What can still go wrong?**

- [ ] Nothing
- [ ] The computer forgets it
- [x] The rule was incomplete, or the real program differs from the model

The certainty belongs to exactly one sentence about exactly one model. Everything around it still needs care.

**How can a team begin without new tools?**

- [x] By writing down what must always hold, and testing it with many random inputs
- [ ] By proving the whole program
- [ ] By buying a faster computer

The sentence is worth the most. It also finds mistakes when nobody ever proves it.
