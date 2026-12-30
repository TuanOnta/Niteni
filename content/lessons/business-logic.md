---
title: Business logic
status: draft
attack:
  - T1190
animation: logic
sources:
  - name: "OWASP: Business Logic Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html
  - name: "OWASP: Abuse Case cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Abuse_Case_Cheat_Sheet.html
  - name: "CWE-841: Improper Enforcement of Behavioral Workflow"
    url: https://cwe.mitre.org/data/definitions/841.html
---

Some weaknesses contain no strange character and no broken rule. The program does exactly what it was told, and nobody noticed that this can be misused.

## You will be able to

- Find the assumptions behind a process
- Write an abuse case next to a use case
- Turn a business rule into a check

## Correct code, wrong result

Examples from real life, all without any "hacking":

- a coupon that works again after cancelling an order
- a transfer of a *negative* amount, which takes money instead of sending it
- step 3 of a form that can be opened without step 2, where the payment was
- a price that comes from the browser
- a free trial that starts again with `name+1@example.test`
- a refund to another card than the one that paid

No scanner reports these. The requests look normal. You have to understand what the business wants.

## Looking for assumptions

Every process rests on sentences that nobody wrote down: "They will pay first." "The amount is positive." "Nobody does this twice." "Only our app calls this."

Ask for each step:

1. What if it is **skipped**?
2. What if it is done **twice**, or in another order?
3. What if the value is **zero, negative, huge** or missing?
4. What if it comes from **another person**?
5. What if two people do it **at the same time**?

## Abuse cases

A use case says "as a customer I want to use a coupon". Write the other side next to it: "as a cheat I want to use one coupon a hundred times". Then the answer becomes a normal task for the team, with a test.

## Rules that must always be true

Checks at each step are good. Better is one more at the end, about the result: *the sum is never below the cost*, *the money that leaves equals the money that arrives*, *no order ships unpaid*. It also catches the trick that nobody thought of.

## What red does

Talks to the people of the business. The woman in customer service knows ten ways to get something for free. Then tries them, with the owner's permission and with test accounts.

## What blue sees

Technical logs show nothing special. Business numbers do: refunds without a purchase, 200 accounts with one address, orders with a sum of 0.00. Fraud teams and security teams look at the same thing from two sides, so bring them together.

## Practice

Take the return of goods in an online shop. Write five assumptions behind it. For each, describe how someone could break it, and which rule at the end would notice.

## Check yourself

**Why don't scanners find these weaknesses?**

- [ ] They are too slow
- [x] The requests are valid, only the meaning is wrong
- [ ] The pages are encrypted

A tool doesn't know that a coupon should work once. Someone has to know the business.

**The price of an item comes with the request from the browser. What is the repair?**

- [x] The server looks up the price itself
- [ ] Hide the field
- [ ] Encrypt the page

Everything that comes from the browser can be changed. The browser says *what* it wants, and the server says what it costs.

**What is an abuse case?**

- [ ] A complaint of a customer
- [ ] A test with very many users
- [x] A description of how someone would misuse a function

Written next to the normal use case, it turns "someone could" into a task that gets done.
