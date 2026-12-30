---
title: Race conditions
status: draft
attack:
  - T1190
animation: race
sources:
  - name: "CWE-362: Concurrent Execution using Shared Resource with Improper Synchronization ('Race Condition')"
    url: https://cwe.mitre.org/data/definitions/362.html
  - name: "OWASP: Transaction Authorization cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html
  - name: "CWE-367: Time-of-check Time-of-use (TOCTOU) Race Condition"
    url: https://cwe.mitre.org/data/definitions/367.html
---

Between looking and acting lies a short moment. If something changes in it, the decision rests on yesterday's news. Attackers are good at hitting this moment.

## You will be able to

- Explain "check, then act" and why it fails
- Find places where a double request pays off
- Repair it in the database and not with a pause

## Check, then act

```
if balance >= amount:        # check
    balance = balance - amount   # act
```

One person after another, this is correct. Two requests at the same time both pass the check before either has reduced the balance. The window lasts milliseconds. A script that sends 30 requests at once hits it.

The same pattern exists in files: a program checks whether it may write to a file, and in the moment before writing, the file is replaced by a link to another one. This is called **time of check to time of use**.

## Where it pays off

- gift cards, coupons, bonus points
- withdrawals and transfers
- "one vote for each person", "three tries for each code"
- the last ticket or the last room
- invitations that work once

Look for the words *once*, *limit*, *last* and *balance*.

## Repairs that work

**Let the database do both at once:**

```sql
UPDATE account SET balance = balance - 100
WHERE id = 7 AND balance >= 100;
```

If no row was changed, there wasn't enough money. Nothing can come in between.

**Lock the row** while a longer calculation runs.

**Make a rule in the database**: the pair of coupon and order may exist only once. The second try fails, however fast it is.

**Give every order a number**, chosen by the client. If the same number arrives again, answer with the first result. This also helps honest people who press twice. It is called an idempotency key.

A pause, or a check in the program's memory, doesn't repair anything. The next server doesn't know about it.

## What red does

Sends the same request many times in the same moment, with a test account, and looks at the result. Two successes where one was allowed is the proof.

## What blue sees

Several identical requests of one user within a few milliseconds. A balance below zero. The same coupon twice in one order. Write a daily check for each rule that must always be true.

## Practice

Write a small program with a balance of 100 and two threads. Each checks, waits for 10 milliseconds, and takes 100. Run it. Then repair it with a lock, and run it again.

## Check yourself

**What is the real cause of a race condition?**

- [ ] A slow server
- [x] Checking and acting are two steps, and something fits in between
- [ ] Too many users

A faster server only makes the window smaller. One step that can't be interrupted closes it.

**A coupon may be used once. What is the most reliable protection?**

- [ ] A hidden button after the first use
- [ ] A pause of one second
- [x] A rule in the database that allows this pair only once

The database decides in the end, for all servers and all requests together.

**What does an idempotency key do?**

- [x] The same order sent twice has the effect of one
- [ ] It encrypts the order
- [ ] It makes orders faster

It protects against attackers, and against a customer who presses the button twice.
