---
title: Broken access control
status: draft
attack:
  - T1190
  - T1213
animation: idor
sources:
  - name: "OWASP: Authorization cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
  - name: "OWASP: Insecure Direct Object Reference Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
  - name: "OWASP API Security: broken object level authorization"
    url: https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/
---

The application knows who you are, and forgets to ask whether this is yours. No other weakness is so simple and so common. It stands at the top of the OWASP list of web risks.

## You will be able to

- Find missing checks with two accounts
- Explain why hiding a button protects nothing
- Describe a design in which forgetting is hard

## Two directions

**Sideways:** customer A opens the invoice of customer B, by changing `/invoices/1042` into `/invoices/1043`. This is called an insecure direct object reference, or in APIs broken object level authorisation.

**Upwards:** a normal user calls a function for administrators, such as `/admin/export`. The menu didn't show it. The server never checked.

## Why it happens so often

Signing in is one place in the code. Permission has to be checked in every single function, for every object, forever. One forgotten line is enough. Nobody notices, because everything works fine for honest users.

## False friends

- **Hidden buttons.** The address still works.
- **Long random numbers.** Better than counting up, but they leak through mails, logs and links. They don't replace the check.
- **Checks in the browser.** They belong to the user.
- **"Only our app calls this API."** Everybody can call it.

## A design that helps

1. Deny by default. A function without a rule answers nobody.
2. Ask for the object *together with its owner*: "the invoice 1042 **of this customer**". If it isn't theirs, it doesn't exist.
3. Keep the rules in one place, and let every request pass it.
4. Write a test for each role: "customer B gets 404 for A's invoice". Run it with every change.

## What red does

Takes two accounts and a proxy. Records a request as user A, sends it again with the session of user B, and compares the answers. It takes minutes for each function and finds what no scanner finds.

## What blue sees

One user who requests hundreds of numbers in a row. Many 403 or 404 answers for one session. The log has to say *which object* was asked for by *which user*, or nobody can answer the question that comes first after a leak: how many people are affected?

## Practice

In Juice Shop, sign in, put something into your basket and look at the requests with the developer tools. Find a number that belongs to you. What do you expect when you change it, and what happens?

## Check yourself

**An API uses random IDs of 32 letters. Is a check of the owner still needed?**

- [x] Yes, because IDs leak through links, logs and mails
- [ ] No, nobody can guess them
- [ ] Only for administrators

The random ID makes guessing hopeless. It doesn't help when someone gets the ID in another way.

**How do you test for it most quickly?**

- [ ] With a port scan
- [ ] By reading the privacy policy
- [x] With two accounts, by sending the request of one with the session of the other

If the answer is the same, the check is missing. Two ordinary accounts are all you need.

**What should the server answer when an invoice belongs to someone else?**

- [ ] The invoice without the name
- [x] The same as for an invoice that doesn't exist
- [ ] The name of the real owner

"Forbidden" already tells that the number exists. Not found gives nothing away.
