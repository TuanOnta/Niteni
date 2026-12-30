---
title: Writing findings people act on
status: draft
animation: vuln
sources:
  - name: "FIRST: CVSS 4.0"
    url: https://www.first.org/cvss/v4.0/
  - name: "OWASP: Vulnerability Disclosure cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
---

A finding that nobody understands is a finding that nobody fixes. Writing is the part of the job that turns a weakness into a change.

## You will be able to

- Write a title that says what is wrong and where
- Separate what you saw from what you conclude
- Choose a severity you can defend

## Five questions, one page

Every finding answers these, in this order:

1. **What is wrong?** One sentence that a manager understands.
2. **What can happen?** The consequence for *this* organisation, not in general.
3. **How do I see it?** The steps, so that someone else sees the same.
4. **How is it fixed?** A concrete change, and who can make it.
5. **How do we know that it is fixed?** The test to repeat.

## Titles do half of the work

| Weak | Strong |
| --- | --- |
| TLS issue | Three public servers still accept TLS 1.0 |
| Weak password policy | One password opens the backup account on all 40 servers |
| Information disclosure | Every visitor can download the customer list |

The strong ones say what, where and how much. A busy person decides after the title.

## Evidence and conclusions

"Port 3389 answered from the internet on 12 December at 14:05" is evidence. "An attacker can take over the server" is a conclusion. Both belong in the finding, but never mix them. If you didn't try something, write that you didn't. A finding that claims too much costs you the trust you need for the next ten.

Say where a secret is, never what it is.

## Severity

Severity answers "how bad would it be?", and it depends on the place. A missing update on a test machine without a network and the same one on the payment server aren't the same finding. CVSS gives a common start for the technical part. Then ask: who can reach it, what is behind it, and does anyone use it in attacks right now?

Write down why you chose the level. In three months someone will ask.

## Fixes people can do

"Improve security" isn't a fix. "Turn off TLS 1.0 and 1.1 on the load balancer, which affects the three servers below" is one. If the full fix takes months, offer a first step that helps this week.

## Practice

Take one weakness in your own home, such as an old router or a shared password. Write it as a finding with the five answers, and give it to someone without technical knowledge. Fix every sentence they have to read twice.

## Check yourself

**Which title is best?**

- [ ] Critical vulnerability found
- [ ] CVE-2099-10001 on several hosts
- [x] Anyone on the internet can read files on web01 (CVE-2099-10001)

It names the consequence, the place and the reference. The first gives no information, the second needs a specialist.

**You could read one customer's data by changing a number in the address. You tried one more number. How do you write it?**

- [ ] "All customer data was exposed"
- [x] "The address with another number showed another customer. We tried two."
- [ ] "There may be a problem with customer data"

Say exactly what you saw and tested. The reader can see that all of it is probably at risk, and nobody can call you wrong.

**Why does a finding need a retest step?**

- [x] So that "fixed" means that someone looked
- [ ] Because reports need five parts
- [ ] So that the finding becomes longer

Fixes fail, and sometimes only half of the servers get them. The same test as before shows it in minutes.
