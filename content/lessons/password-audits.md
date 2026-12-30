---
title: Password audits
status: draft
attack:
  - T1110.002
  - T1003.003
animation: pwaudit
sources:
  - name: "NIST SP 800-63B-4: authentication"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
  - name: "OWASP: Password Storage cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Password Cracking"
    url: https://attack.mitre.org/techniques/T1110/002/
---

How good are the passwords in your company? You can ask people, or you can do what an attacker would do with a stolen file: guess, on your own machine, as quickly as possible. The second answer is honest.

## You will be able to

- Explain why guessing offline is so quick
- Handle the most dangerous file safely
- Turn the result into better rules, and not into a list of culprits

## Offline is different

At a sign-in page, someone can guess a few times per minute, and gets noticed. With the stolen **hashes** there is no page, no lock and no log. The computer calculates the hash of a guess and compares. Depending on the method, that is many billions of tries a second, or only a few thousand.

This is why the method counts so much. Old hashes for Windows sign-ins are made very quickly. Methods made for passwords, such as Argon2id or bcrypt, are slow on purpose.

## Why "complicated" isn't enough

Programs don't try everything. They try what people **do**:

1. Known passwords from old leaks
2. Words with a capital letter at the front and a number at the end
3. Seasons, football clubs, the company name
4. All of that with `@` for `a` and `!` at the end

`Winter2026!` fulfils every rule and falls within seconds. Four random words fulfil none of the old rules and hold.

## The rules for the audit

The file with all hashes is a key to the whole company. So:

- **Permission** in writing, also from the works council where there is one
- One copy, two people, a machine without a network
- **Nobody sees passwords next to names.** The program only says: guessed or not, and to which group it belongs
- No use for anything else, ever
- Destroyed at the end, together with the results

Passwords tell private things: names of children, belief, worries. Whoever reads them learns more than they should.

## What comes out

| Result | Consequence |
| --- | --- |
| Many with the name of the company | Put it on a list of forbidden words |
| Many from known leaks | Check every new password against leaked ones |
| Same password for several administrators | Separate accounts, manage them automatically |
| **Service accounts** guessed | Long random ones, changed by a machine |
| Seasons with years | End the forced change every 90 days |

The fourth is often the worst. These accounts have many rights, never sign in at a screen, and have had the same password since they were made.

Do the same again after a year. The difference is the real result.

## What red does

Needs the file first. It lies on the domain controllers, in their backups and sometimes in a forgotten copy. The theft is the loud part. Everything afterwards is quiet.

## What blue sees

Only the theft: someone copies the database of the directory, makes a snapshot of a domain controller, or asks for all passwords in the way that only controllers do among themselves. These three belong on every list of alerts.

## Practice

Take three passwords that you no longer use, and write next to each how a program would guess it: word, name, year, pattern? Then make a new one from four random words, chosen with dice or by a password manager.

## Check yourself

**Why does nobody notice when hashes are guessed?**

- [ ] The program deletes the logs
- [x] It happens on the attacker's own computer, without any sign-in
- [ ] It only happens at night

Only the theft of the file leaves traces. So watch the places where it lies.

**What does the report contain?**

- [ ] The ten worst passwords with names
- [ ] All guessed passwords as a warning
- [x] Shares and patterns, without names and without passwords

They lead to better rules. A list with names harms people, and would be a present for the next attacker.

**`Winter2026!` has capital letters, numbers and a sign. Why is it weak?**

- [x] It follows a pattern that programs try first
- [ ] It is too long
- [ ] It contains no umlaut

Rules for characters lead everybody to the same patterns. Length and chance protect better.
