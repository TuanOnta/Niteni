---
title: Telecom security
status: draft
attack:
  - T1111
  - T1557
  - T1684.001
animation: telecom
sources:
  - name: "GSMA: security"
    url: https://www.gsma.com/solutions-and-impact/technologies/security/
  - name: "RFC 8224: Authenticated Identity Management in the Session Initiation Protocol (SIP)"
    url: https://www.rfc-editor.org/info/rfc8224
  - name: "NIST SP 800-63B-4: authentication"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
---

We treat a phone number like an identity card. But it belongs to a mobile company, can be moved in a shop, and can be faked by anyone who calls. This lesson shows what a number really proves.

## You will be able to

- Explain three ways to get at someone's text messages
- Say what the number on the screen is worth
- Choose better factors, for yourself and for customers

## A network built on trust

Mobile companies all over the world exchange messages so that your phone works abroad. The older part of this network, called SS7, comes from a time when only a few state companies took part. It believes what others say. Whoever gets access can ask where a phone is, or have its texts sent elsewhere.

## The moved number

It is much easier to **move the number**. The attacker pretends to be you, reports a lost card and gets a new one. Sometimes they bribe an employee. Your phone shows "no service", and all codes arrive somewhere else. This is called SIM swapping.

## The false antenna

A phone chooses the strongest antenna. In 2G, the oldest network still in use, the phone proves who it is, but the antenna doesn't. A small device can pretend to be one and send texts to everybody nearby. From 3G on, both sides prove themselves. With 5G, the permanent number of the card is encrypted too. Many phones let you **turn 2G off**.

## Who is calling?

The number on the screen is only what the caller's system writes there. It can be your bank's, and the call still comes from a cellar. Some countries now sign numbers between the companies, but this works only as long as every network on the way takes part. So: **hang up and call back yourself.**

## What follows from this

- A code by text is better than nothing, and the weakest second factor. NIST lists it as restricted: use it only if you know the risk and offer something better.
- Never use a number *alone* to reset an account.
- Set a password at your mobile company for changes, if they offer that.
- Use passkeys or an app for mail, bank and administrators.

## What red does

Collects name, date of birth and customer number from leaks, then moves the number shortly before the weekend. The mail account comes first, because it can reset all others.

## What blue sees

A customer whose card was changed yesterday, who asks for a new password today, from a new device. Some mobile companies tell banks whether a card was changed recently. And for employees: a silent phone is a reason to call the security team at once, from another phone.

## Practice

Write down which of your accounts can be opened with your phone number alone. Begin with your mail. For the most important one, replace the text message by an app or a passkey, and remove the number.

## Check yourself

**Your phone suddenly shows "no service", although you are at home. What do you do?**

- [ ] Wait until tomorrow
- [x] Call the mobile company from another phone, and check your mail and bank
- [ ] Buy a new phone

It may be a fault, or someone has moved your number. In the second case, minutes count.

**The number of your bank stands on the screen. What does it prove?**

- [ ] That your bank is calling
- [ ] That the line is encrypted
- [x] Nothing, the caller's system can write any number there

Hang up and call the number on your card. A real employee won't mind.

**Why is a code by text weaker than a passkey?**

- [x] It follows the number, and the number can be moved
- [ ] It is too short
- [ ] It arrives too late

The passkey is bound to your device and to the real website. Nobody can move it in a shop.
