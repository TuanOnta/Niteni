---
title: Login and session flaws
status: draft
attack:
  - T1539
  - T1550.004
  - T1110
  - T1606.001
animation: loginflaw
sources:
  - name: "OWASP: Authentication cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
  - name: "OWASP: Session Management cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
  - name: "OWASP: Forgot Password cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
---

The password check itself is rarely broken. The mistakes sit around it: in the way back for forgetful people, in what is answered, and in what happens after signing in.

## You will be able to

- Test the whole life of a sign-in, and not only the form
- Recognise weak reset functions and sessions
- Suggest repairs that developers can build quickly

## The whole life

**Register, sign in, stay signed in, forget, change, sign out.** Go through these six with two test accounts. At each one, ask: what if I change the order, use it twice, or take the value of the other account?

## What to look at

**Answers.** If the page says "unknown user" for one name and "wrong password" for another, it tells who has an account. For a shop, that is a small thing. For a clinic, it isn't. The *time* can tell it too, if only known users are really checked.

**Guessing.** What happens after 10, 50, 500 wrong passwords, for one account and from one address? A hard lock has a price: anybody can lock out others with it. Slowing down is better.

**Forgotten password.** The most common serious mistakes are here:

- The code in the link can be guessed or counts up
- It is valid for days, or more than once
- The page believes the address in the request when it builds the link
- After the change, old sessions stay open

**Session.** Is there a **new** number after signing in? If not, an attacker can give you one beforehand and wait until you sign in with it. Does the server end it when you sign out? How long does it live? Is it protected against scripts (`HttpOnly`), sent only encrypted (`Secure`), and not sent along from other sites (`SameSite`)?

**Second factor.** Is it checked by the server, or can you skip the page by opening the next address?

## Tokens that carry everything in themselves

Many applications give out a signed text, often a JWT. It says who you are, and the server only checks the signature. Test whether it **really** does, and whether it accepts only the agreed method. And ask how it can be ended early. Often the honest answer is: not at all. Then its life has to be short.

## Prove it harmlessly

Two accounts of your own are enough for all of this. "With account A, I could reset the password of account B" is the finding. For guessing, twenty tries show whether there is a brake. You don't need 100,000.

## What red does

Tries the way back first, because hardly anyone watches it. Then sessions, because they already include the second factor.

## What blue sees

Many different names with one try each. Resets for accounts whose owners didn't ask for them. A session that changes country within minutes. The use of a session that was signed out, if you write that down.

## Practice

Use an account of your own on any website. Sign in with two browsers, change the password in the first one, and look at whether the second is thrown out. Then sign out, go back in the history, and see what happens.

## Check yourself

**After signing in, the session number stays the same as before. Why is that bad?**

- [x] Someone could have given you that number, and is now signed in with you
- [ ] It is too long
- [ ] The server gets slower

A new number after each change of rights makes the old one worthless. One line of code repairs it.

**The link for a new password contains `id=1043`. What do you check?**

- [ ] Whether the number is pretty
- [x] Whether `1044` belongs to another account, using a second account of your own
- [ ] Whether all numbers up to 9999 work

One example with your own accounts proves it. More would touch strangers.

**What has to happen after a changed password?**

- [ ] The user gets a bonus
- [ ] The old password goes into the log
- [x] All other sessions are ended

Whoever changes it often does so because somebody else is inside. That person has to be thrown out.
