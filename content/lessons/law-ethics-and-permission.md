---
title: "Law, ethics and permission"
status: draft
animation: scope
sources:
  - name: "Council of Europe: Convention on Cybercrime"
    url: https://www.coe.int/en/web/cybercrime/the-budapest-convention
  - name: "Nmap: legal issues"
    url: https://nmap.org/book/legal-issues.html
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
---

The same action is a crime or a service, and the difference is permission. Learn this before you learn any tool.

## You will be able to

- Say what a permission has to contain
- Recognise when you are about to leave the scope
- Explain why "I only looked" is no defence

## Permission makes the difference

Most countries punish access to a computer system without the right to it. The Convention on Cybercrime of the Council of Europe has shaped many of these laws, and Indonesia has its own in the Law on Electronic Information and Transactions (UU ITE). They rarely ask whether you broke anything. Entering is enough.

This lesson isn't legal advice. Laws differ, change and sometimes surprise, so ask a lawyer when something matters.

## What a permission contains

Written down, before the first packet:

- **Who** gives it. It must be someone who may decide for that system. An employee can't give permission for a cloud provider's hardware.
- **What** may be tested: names, addresses, accounts. And what may not.
- **When**, and from which addresses.
- **How far.** May you change data? Send messages to staff? Test at night?
- **Whom to call** when something breaks, on both sides.
- **What happens** to the data you find, and when it is deleted.

A system can belong to one company, run at a second and be managed by a third. Check all three.

## When you find more than you looked for

You test a website and suddenly see the documents of real people. Stop there. Don't open more to "prove" it. Write down how you got there, tell your contact at once and delete copies as agreed. One example proves the problem as well as a thousand.

If you find signs of a crime or of another attacker, stop, don't clean anything up, and call your contact. It may be evidence.

## Ethics beyond the law

Not everything that is legal is right. Reports name systems, not people to blame. Weaknesses in someone else's product go to its maker first. What you learn about colleagues in a phishing test stays with you.

## Practice

Write a one-page permission for testing a computer of your own, as if it belonged to a customer. Give it to a friend and ask: "What could I still do that you wouldn't like?" Add what they say.

## Check yourself

**Your colleague says: "Just try it on their server, we work with them." What do you need?**

- [ ] Nothing, you are partners
- [x] Written permission from someone who may decide for that server
- [ ] A promise not to change anything

A business relationship isn't a permission, and good intentions don't change the law.

**During a test you reach a folder with real medical files. What now?**

- [ ] Copy ten of them as proof
- [ ] Read enough to see how bad it is
- [x] Stop, write down how you got there, and tell your contact

Every further file harms someone's privacy. How you reached the folder is the finding.

**Who can allow a test of an application that runs at a cloud provider?**

- [x] The owner of the application, within the rules of the provider
- [ ] Any developer of the application
- [ ] Only the cloud provider

The owner decides about the application, and the provider's rules decide what may be done on its platform. Read both.
