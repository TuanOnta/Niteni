---
title: Metrics and leadership
status: draft
animation: metrics
sources:
  - name: "NIST SP 800-55v1: Measurement guide for information security volume 1"
    url: https://doi.org/10.6028/NIST.SP.800-55v1
  - name: NIST Cybersecurity Framework
    url: https://www.nist.gov/cyberframework
  - name: CIS Critical Security Controls
    url: https://www.cisecurity.org/controls
---

Leading means deciding with incomplete knowledge. Numbers should help with that. Many security reports do the opposite. They impress, and nobody knows afterwards what to do.

## You will be able to

- Choose numbers that lead to a decision
- Recognise numbers that only look good
- Write a page that is read by a manager

## The test for a number

Ask of each one: **if it doubles, what do we do differently?** If nobody knows an answer, drop it.

| Looks good | Says something |
| --- | --- |
| 4.2 million blocked attacks | Which important systems have no tested backup? |
| 98 percent finished the course | Minutes until the first report of a test mail |
| 1,200 weaknesses closed | How old is the oldest dangerous one, on the internet? |
| 40 new detections | Of 20 techniques we tested, how many did we notice? |

The right side has something in common. It can be **bad**. A number that is always green measures nothing.

## Side effects

As soon as a number becomes a target, people work for the number. If you count closed alerts, they will be closed quickly. If you count weaknesses, the easy ones are repaired first. So choose two that hold each other: *speed* together with *how many had to be opened again*. And never judge single people by them.

## Honest numbers

- **Say what you don't know.** "We can see 80 percent of our computers" is an important sentence. The other 20 aren't green, they are unknown.
- **Show the direction.** One value says little, five quarters say much.
- **Name the target**, and who set it.
- **The same way each time.** If you change the method, say so. Otherwise you compare apples with pears.

## One page for the management

They have eight topics and one hour. So:

1. **Where we stand.** Three numbers with their direction.
2. **What worries us.** One or two risks in the form "because, could, so that".
3. **What we need from you.** One decision, with two possibilities and their price.

Without the third point, it is entertainment. No technical words. If you can't say it in normal language, you may not have understood it yourself yet.

Bring bad news early and yourself. A manager who learns of a gap from you trusts you. One who learns of it from the newspaper doesn't.

## Leading a team

Numbers show where to look. Then you have to **go there and ask**. People who search for the worst at work every day need three things from you: priorities ("this can wait"), protection from blame, and time to rest. Whoever is on call all year makes mistakes and then leaves. Say thank you for incidents that didn't happen. Nobody else will, because nobody else sees them.

## Practice

Take a report that you write or get. Mark each number with "leads to a decision" or "is nice". Delete the nice ones. What is missing, so that the reader could decide something?

## Check yourself

**Which number helps the management?**

- [ ] 4.2 million attacks were blocked
- [x] 3 of 14 important systems have no tested backup
- [ ] 312 rules are active

It can be bad, and it leads to a decision: until when, by whom, for how much money?

**You see only 80 percent of the computers. How do you report the rest?**

- [ ] As secure, because no alert came from them
- [ ] Not at all, to avoid questions
- [x] As unknown, with a plan to make them visible

Silence isn't safety. Attackers like the part that nobody looks at.

**Closed alerts are the target now. What will happen?**

- [x] They are closed faster, and checked less
- [ ] They become more dangerous
- [ ] Nothing changes

People do what is measured. Put a second number next to it, such as how many had to be opened again.
