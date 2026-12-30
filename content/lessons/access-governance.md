---
title: Access governance
status: draft
attack:
  - T1098
  - T1078
  - T1136
animation: review
sources:
  - name: "NIST SP 800-53r5: Security and privacy controls for information systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-53r5
  - name: "OWASP: Access Control cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Account Manipulation"
    url: https://attack.mitre.org/techniques/T1098/
---

Access grows quietly. People change jobs, projects end, helpers leave, and their rights stay behind. Access governance is the habit of taking them back.

## You will be able to

- Plan the life of an account from the first to the last day
- Run a review that managers take seriously
- Find combinations that let one person cheat

## Joiner, mover, leaver

Every account has three moments:

- **Joiner:** rights come from the role, not from "the same as my neighbour".
- **Mover:** the most forgotten one. The new rights arrive on the first day, and the old ones never leave.
- **Leaver:** everything ends on the last day: accounts, sessions, keys, tokens, building card, shared passwords.

Tie these to the HR system. If HR knows that someone left and IT hears it three weeks later, the gap is where trouble lives.

## Roles, and their limits

With **role-based access**, a role such as "accountant" has rights, and people have roles. It works until every person needs an exception. Then you have more roles than people. A second idea helps: decide by facts such as department, device and time (**attribute-based access**).

## Reviews that aren't theatre

A manager who gets a list of 600 lines presses "approve all". Better:

1. Ask only about sensitive rights.
2. Say in plain words what each one allows.
3. Show when it was last used.
4. Make "remove" as easy as "keep".
5. Ask small questions often, not one big question a year.

## Dangerous combinations

Someone who can create a supplier *and* approve a payment can pay themselves. This is called a **conflict of duties**. Write these pairs down with the business, then let the system refuse them.

## What red does

Loves accounts that nobody misses: the student from last summer, the external consultant, the test user with real rights. Later, attackers add rights to an account they already have, because a change is less visible than a new account.

## What blue sees

Accounts without a sign-in for 90 days, rights given outside of the normal process, a member added to a powerful group on a weekend, two people with one account. Each of these is a list that a script can make every morning.

## Practice

Think of a person who has been in your organisation or club for a long time. List everything they can open, including keys, shared passwords and mailing lists. Which of these do they still need? Who would know if they misused one?

## Check yourself

**Which moment is forgotten most often?**

- [ ] The first day
- [x] The change to another team
- [ ] The last day

Nobody complains about too many rights. The old ones pile up, year after year.

**A manager approves 600 lines in two minutes. What should change?**

- [x] Ask about fewer, sensitive rights, in plain words
- [ ] Ask the manager to do it again
- [ ] Ask twice a year

The list was the problem, not the person. Nobody can judge 600 lines called GRP_FIN_RW_07.

**Why may nobody create and approve the same payment?**

- [ ] It takes too long
- [ ] Computers don't allow it
- [x] One dishonest or stolen account would then be enough

With two roles, both would have to fail at the same time.
