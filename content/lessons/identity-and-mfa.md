---
title: Identity and MFA
status: draft
attack:
  - T1078
  - T1621
  - T1556.006
animation: mfa
sources:
  - name: "NIST SP 800-63B-4: authentication"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
  - name: "OWASP: Multifactor Authentication cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Multi-Factor Authentication Request Generation"
    url: https://attack.mitre.org/techniques/T1621/
---

Attackers don't break in any more. They sign in. That is why the question "who is this?" has become the most important one in security.

## You will be able to

- Tell authentication and authorisation apart
- Rank second factors by what they really stop
- Explain two ways around MFA

## Two questions

**Authentication** asks: who are you? **Authorisation** asks: what may you do? A system can answer the first perfectly and fail at the second.

Proof comes in three kinds: something you **know** (a password), something you **have** (a phone, a key), something you **are** (a fingerprint). Two passwords are two times the same kind. That isn't a second factor.

## Not all factors are equal

| Factor | Stops a stolen password | Stops a fake website |
| --- | --- | --- |
| Code by text message | Mostly, but numbers can be moved to another SIM | No |
| Code from an app | Yes | No |
| Push with a number to type | Yes | No |
| Security key or passkey | Yes | **Yes** |

Codes can be typed into the wrong page, and a page in the middle passes them on within a second. A security key or passkey signs the *address of the website* together with the challenge. On a fake page there is simply nothing to sign. That is called **phishing resistant**.

Even the weakest second factor is far better than none. Start with what people will really use, and give administrators the strongest one at once.

## What red does

- **Prompt bombing:** asking again and again at night, until someone presses yes to make it stop.
- **A page in the middle:** it shows the real sign-in page, takes password and code, and keeps the session.
- **The help desk:** "I have a new phone". The weakest way to reset a factor is the real strength of all of them.
- **Old doors:** protocols that never ask for a second factor.

## What blue sees

Many refused prompts followed by one that is accepted. A new factor added minutes after a sign-in from a new place. One session used from two countries. A sign-in through an old mail protocol. After such an event, a new password isn't enough: end the sessions, and check which factors and app permissions were added.

## Practice

Go through your five most important accounts. Write down which factor each one uses, and what happens if you lose your phone. Save the recovery codes in a place that isn't your phone.

## Check yourself

**Which factor stops a page that passes everything on in real time?**

- [ ] A code from an app
- [ ] A code by text message
- [x] A security key or passkey

It signs the address of the page. The fake page has another address, so the real site refuses the answer.

**A user reports ten prompts at night. They accepted the last one. What do you do first?**

- [x] End all sessions, and reset password and factors
- [ ] Tell them to turn off their phone
- [ ] Wait for another report

Someone knows the password and is probably in. After that, look at what the session did and which factors were added.

**What is the difference between authentication and authorisation?**

- [ ] None, both mean signing in
- [x] Who you are, and what you may do
- [ ] One is for people, the other for computers

A shop that lets you see other people's orders after a perfect sign-in has a problem with the second one.
