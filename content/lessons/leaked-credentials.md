---
title: Leaked credentials
status: draft
attack:
  - T1589.001
  - T1110.004
  - T1078
  - T1650
animation: leak
sources:
  - name: "MITRE ATT&CK: Credentials"
    url: https://attack.mitre.org/techniques/T1589/001/
  - name: "OWASP: Credential Stuffing Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
  - name: "NIST SP 800-63B-4: authentication"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
---

Every week, somewhere, a list of passwords gets into the wrong hands. It rarely comes from you. It concerns you anyway, because people take their passwords with them.

## You will be able to

- Tell three kinds of leaks apart
- Check passwords without giving them away
- React in the right order

## Three kinds

| Kind | From where | How fresh |
| --- | --- | --- |
| Hacked websites | Shops, forums, games | Often years old |
| **Infected computers** | Malware that empties the browser | Days or hours |
| Mistakes | Keys in public code, open storage | Until someone notices |

The second is the most dangerous. This malware doesn't only take passwords, but also **sessions**: the small proof that somebody has just signed in. With it, an attacker needs neither password nor second factor. A new password alone doesn't help then.

Some criminals live only from this. They collect access to companies and sell it to others.

## May I use that?

With permission, a red team may *search* whether addresses of the company appear in known leaks. Many services do that for a company that proves that it owns the domain. What is **not** fine:

- Buying stolen data. It pays criminals, and is illegal in many countries.
- Trying found passwords at **private** accounts of employees. Never.
- Trying them at company accounts without a line in the rules that allows it.
- Showing passwords in the report. "14 accounts, 3 of them administrators" is enough.

## Check without telling

You can ask whether a password is known without sending it. The computer calculates a hash and sends only its **first five letters**. The service answers with all hashes that begin like this, some hundreds. The comparison happens at home. Nobody learns which one you meant. Good password managers do it this way, and sign-in systems can do it for every new password.

## React in the right order

If an account of yours appears in fresh data:

1. **End the sessions.** Everywhere.
2. **New password**, second factor on or renewed.
3. **Look back:** what happened with this account since the date of the leak? New devices, rules in the mailbox, new keys?
4. **Find the computer** that is infected, and set it up again. Otherwise the new password is stolen too.
5. **Talk with the person.** It is often the private computer of the children on which someone "only quickly" read their mail.

## What red does

Sorts by value: names such as `admin`, `vpn` and `backup` first. Tries slowly, from addresses near the victim. In a test, one or two agreed accounts are enough to show that the way is open.

## What blue sees

A successful sign-in with a password that is right, from a new device. A session that goes on in another country without a sign-in before it. Hundreds of accounts tried once, some of them of people who left long ago.

## Practice

Check your most important mail address at a known service for leaks. Then let your password manager show which passwords are used twice, and change one of them today.

## Check yourself

**A computer was infected, and passwords were stolen from the browser. The user changes the password on the same computer. What is wrong?**

- [ ] Nothing, that was the task
- [x] The new one is stolen too, and old sessions are still open
- [ ] The password must have special characters

First another, clean computer. Then end the sessions, change the password and set the infected one up again.

**How can you check a password without revealing it?**

- [ ] By sending it encrypted
- [ ] By asking a colleague
- [x] By sending only the beginning of its hash, and comparing the rest at home

The service sees five letters that fit to hundreds of passwords. It doesn't learn yours.

**You find passwords of employees in an old leak. What goes into the report?**

- [x] How many accounts are affected, and which roles they have
- [ ] The list with names and passwords
- [ ] The private accounts of these people

The number leads to a decision. The list would be a second leak.
