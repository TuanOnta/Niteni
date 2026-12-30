---
title: Responsible disclosure
status: draft
animation: disclose
sources:
  - name: "ISO/IEC 29147: vulnerability disclosure"
    url: https://www.iso.org/standard/72311.html
  - name: "OWASP: Vulnerability Disclosure cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html
  - name: "RFC 9116: A File Format to Aid in Security Vulnerability Disclosure"
    url: https://www.rfc-editor.org/info/rfc9116
---

You find a weakness in a product that isn't yours. If you stay silent, others will find it. If you publish it at once, you help the attackers. Between them lies a way that has worked for many years.

## You will be able to

- Report a weakness so that it can be repaired
- Agree on time limits, and react when nobody answers
- Set up a door for reports in your own company

## Before you report

Did you find it in a **permitted** way? Allowed is mostly: software on your own device, your own account, a programme that invites testers. Not allowed: trying things on foreign systems, also with good intentions. If you noticed something by accident, stop at the first sign. Don't "only check how far it goes".

## The report

1. **Where:** product, version, address.
2. **What:** the weakness in two sentences.
3. **How:** the steps to repeat it, as harmless as possible.
4. **What could happen**, without exaggeration.
5. **Who you are**, and what you plan: "I would like to publish this in 90 days".

Look for the right address in a file named `security.txt` on the website, at the maker, or in the programme for finders. Encrypt it, if they offer a key. Send no details to the general information address. Ask there first who is responsible.

**Never ask for money as a condition.** "I tell you more if you pay" is extortion, also when it was meant differently. Many companies pay voluntarily, by known rules.

## Time limits

Ninety days until publication are a common habit. It gives the maker time, and keeps a little pressure. Be flexible: if they work on it and speak to you, wait. If it is already being used for attacks, faster is better for everybody.

If nobody answers after two attempts, turn to the national centre for cyber security or a **coordinator**. They know people, and get answers. They also help when many makers are affected.

## Together on one day

Best is a common day: the repair is available, the description appears, and a **CVE number** gives it a name that everyone can search for. Write what users should do now. Give the details that are needed to understand it. A finished attack tool isn't one of them.

## If you are the company

People will find something, whether you want it or not. Make it easy for them:

- A `security.txt` with an address that somebody **reads**
- A page with rules: what may be tested, what not, and the promise not to sue honest finders
- An answer within three days, by a human
- A **thank you**, with their name if they like

Those who threaten finders with lawyers get no more reports. They get surprises.

## If the finder is wrong

It happens often. Explain it kindly. The next report from the same person may be the important one.

## Practice

Look at three websites that you use for the file `/.well-known/security.txt`. Is there an address, and is the date still valid? Write a short report about an invented weakness, with the five parts.

## Check yourself

**A maker hasn't answered after two letters. What do you do?**

- [ ] Publish everything the next morning
- [x] Turn to the national centre or a coordinator
- [ ] Forget about it

They have contacts and experience. You remain fair, and users are protected sooner.

**Which sentence must never stand in a report?**

- [ ] "I would like to publish this in 90 days."
- [ ] "This is how it can be repeated."
- [x] "I'll tell you the rest when you have paid."

That is extortion. Rewards come from the programme of the maker, and are never a condition.

**What does a company need first, so that finders come?**

- [x] An address that somebody reads, and a promise not to sue honest finders
- [ ] A large sum of money
- [ ] A secret form

Most finders only want it to be repaired. They need to know where to go, and that nothing happens to them.
