---
title: Secure code review
status: draft
attack:
  - T1190
animation: review2
sources:
  - name: "OWASP: Secure Code Review cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html
  - name: "OWASP: Input Validation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
  - name: OWASP Application Security Verification Standard
    url: https://owasp.org/www-project-application-security-verification-standard/
---

Reading code finds what tests can't reach: the forgotten check, the wrong assumption, the key in line 40. You don't have to understand everything. You have to ask the right questions.

## You will be able to

- Follow foreign data from its entry to its effect
- Notice what is missing
- Write comments that get accepted

## Follow the data

Don't start at line 1. Start where strangers come in: requests, uploads, messages, files. From each entry follow the value until it *does* something:

| Ends in | Ask |
| --- | --- |
| A query or a command | Is it a parameter, or a part of the text? |
| A page | Is it encoded for this place? |
| A path of a file | Can it leave the folder? |
| An address that is fetched | Can it point inside? |
| An object with an ID | Does it belong to this user? |

## What isn't there

The hardest part is to see a missing line. Compare: twenty functions begin with a check of the user, and one doesn't. That one is your finding. Also ask what happens when something fails. Does the error let people in? Does it print too much?

## Quick looks that pay off

- names of secrets: `password`, `token`, `secret`, `key`
- switched off checks: `verify=False`, `nosec`, `skip`, `TODO`
- self-made cryptography
- new packages: who makes them, and are they needed?
- changes to permissions, build scripts and settings, which are often approved without reading

## Tools and people

**Static analysis** finds known patterns in seconds, on every change. It also cries wolf, so begin with few, strict rules that the team believes in. People find logic, missing checks and bad ideas. Use both, and turn every finding of a person into a rule for the tool if you can.

Code that an AI wrote needs the same review as any other. It looks tidy, and that makes people read less carefully.

## Comments that help

Say what can happen, not only what is wrong: "with `id=8` I get the invoice of someone else". Offer the better way. Praise good solutions. Mark clearly what has to change before release and what is only a wish.

A small change gets a real review. One with 3,000 lines gets a thumbs up. So ask for small changes.

## Practice

Choose a small open source project in a language you know. Pick one entry, such as a route of a web application, and follow a value to its end. Draw the path. Where is it checked, and by whom?

## Check yourself

**Where do you begin to read?**

- [ ] At the first line of the first file
- [x] Where foreign data enters the program
- [ ] In the tests

From there you follow it to a dangerous function. This finds most weaknesses in the shortest time.

**Nineteen of twenty functions check the user first. What do you do?**

- [ ] Nothing, 95 percent is good
- [ ] Check the nineteen again
- [x] Look closely at the twentieth

A missing line can't be marked as wrong by itself. Comparing makes it visible.

**Which comment helps the most?**

- [x] "With id=8 I see another customer's invoice. Ask for the owner too, like in orders.py."
- [ ] "This is insecure."
- [ ] "Please read the OWASP Top 10."

It shows the effect, the reason and a solution that already exists in the project.
