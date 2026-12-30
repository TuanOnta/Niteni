---
title: Prioritising fixes
status: draft
attack:
  - T1190
  - T1588.006
animation: priority
sources:
  - name: "FIRST: EPSS"
    url: https://www.first.org/epss/
  - name: "CISA: known exploited vulnerabilities"
    url: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  - name: "FIRST: CVSS 4.0"
    url: https://www.first.org/cvss/v4.0/
---

If everything is critical, nothing is. The art is to say "this one today, these next week, and these with the next normal update", and to be right most of the time.

## You will be able to

- Combine score, use and place into one decision
- Explain why CVSS alone isn't enough
- Group by cause and save months of work

## Three questions beat one number

**CVSS** describes the weakness, not your situation. About half of all new ones are rated high or critical. If you sort by score alone, you work on hundreds of things that nobody will ever use.

Ask three questions:

1. **Is it used?** Look at the KEV list. If it isn't there, look at EPSS. Above ten percent is already unusual.
2. **Can they reach it?** From the internet, from the office, or only with an administrator's account?
3. **What is behind it?** The canteen menu or the customer database?

| Used by attackers | Reachable | Important | When |
| --- | --- | --- | --- |
| Yes | Yes | Any | Now |
| Yes | No | Yes | This week |
| No | Yes | Yes | Within two weeks |
| No | No | Any | With the normal update |

Write your own table and let the business agree to it. Then nobody has to argue about each single case. A well-known method of this kind is **SSVC**, which leads through a few questions to *act*, *attend* or *track*.

## Reasons to move something up

Someone published how an attack works. Many systems have it. It stands at the beginning of an attack path. It gives administrator rights in one step.

## Reasons to move something down

The dangerous part isn't used or not installed. Something in front stops it, *and someone tested that*. It needs a user to do five unusual things.

## Group by cause

900 weaknesses can come from ten causes: one old base image, one forgotten server, one team without an update routine. Whoever removes a cause removes a hundred lines. Show managers causes, not lines.

## Honest limits

EPSS and KEV look at the whole world. An attacker who wants *you* may use something rare. And an estimate of one percent is still not zero. Order your work, but don't cross anything out.

## In Niteni

The page for a CVE does the same sum and shows every reason. If you don't agree with it, you are probably right, because you know the place.

## Practice

Take these three: a critical weakness in a tool on a laptop, a medium one on your web server that is in the KEV list, a high one in a library that your application doesn't call. Put them in order and defend it in three sentences.

## Check yourself

**Two weaknesses: score 9.8, not reachable and never used, and score 6.5, in the KEV list, on your public website. Which first?**

- [ ] The one with 9.8
- [x] The one with 6.5
- [ ] Both at the same time

Attackers use it, and they can reach yours. The score describes how bad it could be, not whether it happens.

**What does an EPSS value of 0.5 percent mean?**

- [ ] It is safe
- [ ] Half of all systems have it
- [x] An attack within 30 days is unlikely, but possible

It is an estimate for the whole internet. It helps to order the work and doesn't replace it.

**300 findings come from the same old base image. What is the best task?**

- [x] One: update the image, and build everything again
- [ ] 300 single tasks
- [ ] None, because it is old

One change removes them all. The number of findings says little about the work.
