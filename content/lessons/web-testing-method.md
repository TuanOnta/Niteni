---
title: Web testing method
status: draft
attack:
  - T1190
  - T1595.003
animation: webtest
sources:
  - name: OWASP Web Security Testing Guide
    url: https://owasp.org/www-project-web-security-testing-guide/
  - name: OWASP Application Security Verification Standard
    url: https://owasp.org/www-project-application-security-verification-standard/
  - name: OWASP Juice Shop
    url: https://owasp.org/www-project-juice-shop/
---

Good testers aren't the ones with the most tricks. They are the ones who look everywhere, in a fixed order, and can say afterwards what they looked at.

## You will be able to

- Work through an application in a fixed order
- Keep notes that let someone repeat your steps
- Say honestly what you didn't test

## Understand before you attack

Use the application like a customer for an hour. Which roles exist? Where does money or personal data move? What would hurt the owner the most? Record all traffic with an **intercepting proxy**, a program that sits between your browser and the site and shows every request.

At the end you have a list of functions. This list, not a tool, is your plan.

## One order for every function

For each function, ask the same questions:

1. **Who may use it?** Try it without signing in, and as another user.
2. **Whose data is it?** Change the number of the object.
3. **What does it do with my input?** Put in a quote, a tag, a long text, a negative number.
4. **What if I skip a step**, or do two at the same time?
5. **What does it tell me?** Look at errors, comments, headers.

The OWASP Web Security Testing Guide has the complete list. Its test IDs also make good references for a report.

## Tools and people

Scanners find missing headers, old versions and simple injections. They don't understand that a customer mustn't see another customer's invoice. Let the tool do the boring half, and spend your time on the other one.

## Staying safe

- Use test accounts and test data. If you need two customers, ask for two.
- Never submit a form without knowing what it starts. It may send 10,000 mails.
- Avoid automatic scans on functions that write or delete.
- Mark your requests, for example with a header, so that the owner can find them.

## The end of the report

Write what you *didn't* test, and why: no time, no account, forbidden. A clean report without this part is dangerous, because the reader believes that everything is fine.

## What blue sees

Requests with quotes and tags in them, many refused ones, numbers that count up, and a browser that never loads pictures. If nobody saw your test, that belongs into the report too.

## Practice

Install OWASP Juice Shop on your own computer. Walk through it as a customer and list its functions. Choose one, ask the five questions, and write down each try with what came back.

## Check yourself

**What should be your first step in a web test?**

- [ ] Start a scanner with all options
- [x] Use the application normally and list its functions
- [ ] Look for SQL injection

Without the list you don't know what you missed. The scanner comes later, for the simple things.

**A scanner found nothing. What can you say?**

- [ ] The application is secure
- [ ] The test is finished
- [x] The scanner found none of the things that it knows

Broken access control and wrong logic are the most common serious problems, and scanners hardly see them.

**You had no time for the payment function. What do you do?**

- [x] Write it into the report
- [ ] Say nothing, because you found nothing there
- [ ] Guess that it is fine

The owner has to know where nobody looked. That is a result too.
