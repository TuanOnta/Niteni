---
title: Fix workshop and retest
status: draft
animation: workshop
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "OWASP: Virtual Patching cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Virtual_Patching_Cheat_Sheet.html
  - name: OWASP Application Security Verification Standard
    url: https://owasp.org/www-project-application-security-verification-standard/
---

A finding is worth nothing until it is repaired, and a repair is a hope until somebody has tried it. The last part of a test is the least exciting one, and the only one that makes anything better.

## You will be able to

- Lead a conversation that ends with a repair
- Look for the cause instead of the symptom
- Do a retest that proves something

## Together at one screen

A report says *what*. For *how*, invite the people who build and run the system. One hour for three to five findings:

1. **Show it.** Do it together on a test system. Whoever has seen it doesn't discuss any more whether it is possible.
2. **Ask why it is like that.** There is always a reason: an old customer, a deadline, a copied example.
3. **Collect three ways** to repair it, also a quick one for this week.
4. **Choose** with the people who have to do it.
5. **Write down:** who, by when, and how we'll know that it holds.

Speak about the thing and never about the person. The author of the line often sits at the table.

## Cause and symptom

If one page forgets to check a right, you can repair this page. Better, ask: *how could it be forgotten?* Perhaps because every page has to do it by itself. A central check then repairs thirty pages, and also the ones that will be written next year.

Search for **siblings**: the same mistake in other places. If you found one, there are mostly more.

## If it takes longer

Some repairs need months. Then agree on something **in between**: a rule in front of the application, one function turned off, an alert for exactly this. It gets a date on which it ends. Otherwise the plaster stays, and the wound is forgotten.

## The retest

"It is repaired" is a message and no proof. The retest

- uses **the same steps** as in the report,
- tries **two or three variations**, because repairs are often too narrow,
- checks that **normal use** still works,
- and looks at whether blue would **notice** the attempt now.

The best person for it is somebody who didn't do the repair. Note date, version, steps and result.

In Niteni, a finding closes only after a passed retest, or as an accepted risk with a name and a date. There is no third way.

## If it fails

It happens in many first retests. No drama: show it again, understand why, and correct it. Leave the failed attempt in the history. It explains later why the solution looks the way it does.

## Closing the circle

At the end, ask three questions:

1. Which **rule or building block** prevents this for everybody?
2. Which **detection** would show it if it comes back?
3. Who should **learn** something from it?

Then the finding hasn't only disappeared. It has changed something.

## Practice

Take a finding from any report, or a mistake from your own work. Write down its cause in one sentence, a repair for this week, a repair for the cause, and three steps of a retest.

## Check yourself

**A page forgot to check a right. What is the best repair?**

- [ ] Add the check on this page
- [ ] Hide the page
- [x] A central check that no page can forget

It repairs all siblings and the pages of the future. The single line only helps until next time.

**The developer writes: "It's repaired." What do you do with the finding?**

- [x] Wait for the retest before closing it
- [ ] Close it
- [ ] Delete it

Many repairs are too narrow at first. Only trying the same way again shows that it holds.

**A repair needs six months. What do you suggest?**

- [ ] Wait
- [x] Something in between with an end date, and an alert for this way
- [ ] Turn the whole system off

The risk exists today. A temporary protection lowers it, and the date makes sure that it doesn't stay forever.
