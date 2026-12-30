---
title: Password attacks
status: draft
attack:
  - T1110.001
  - T1110.002
  - T1110.003
  - T1110.004
animation: spray
sources:
  - name: "NIST SP 800-63B-4: authentication"
    url: https://pages.nist.gov/800-63-4/sp800-63b.html
  - name: "OWASP: Credential Stuffing Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Brute Force"
    url: https://attack.mitre.org/techniques/T1110/
---

There are only four ways to guess a password, and each leaves its own pattern. Once you know them, the logs start to talk.

## You will be able to

- Tell guessing, spraying, stuffing and cracking apart
- Recognise each one in sign-in logs
- Choose defences that help against all four

## Four ways

| Attack | How | What the log shows |
| --- | --- | --- |
| Guessing | Many passwords, one account | One account with very many failures |
| Spraying | One or two passwords, many accounts | Many accounts with one failure each |
| Stuffing | Pairs from old leaks | Many accounts, often unknown ones, and some hits at once |
| Cracking | Offline, against stolen hashes | Nothing |

**Spraying** exists because of lockouts. Three tries on each of 5,000 accounts lock nobody out, and somewhere someone uses the season and the year. **Stuffing** works because people use the same password in many places. **Cracking** happens on the attacker's own machine, so only the theft of the hashes can be seen.

## How long is long enough?

A fast graphics card tries billions of simple hashes each second. Every extra letter multiplies the work, while an exclamation mark at the end adds nearly nothing, because everyone puts it there. Length beats complexity: four random words are stronger than `P@ssw0rd1!`, and easier to type.

Today's advice from NIST fits this: allow long passwords, compare new ones with lists of known leaked ones, and don't force a change without a reason. Forced changes lead to `Summer2026`, then `Autumn2026`.

## What red does

Collects names first, from websites and social networks. The format of mail addresses gives the rest. Then tries slowly, from many addresses, through the door that asks for no second factor.

## What blue sees

Count in three directions: failures for each account, for each source, and for each *password* if your system can say whether two failures used the same one. The most important line in the log isn't a failure. It is the success that comes after many of them.

## What helps

1. A second factor, everywhere, including old protocols
2. A check of new passwords against leaked ones
3. Slowing down by source and by account, instead of hard lockouts that attackers can use to lock everyone out
4. Password managers, so that every password is different
5. For service accounts: long, random, and no person who knows them

## Practice

Take this invented log: 40 accounts, one failure each, within four minutes from three addresses, then one success. Write down what happened, which account you look at first, and three things you would check there.

## Check yourself

**3,000 accounts have exactly one failed sign-in each, within ten minutes. What is it?**

- [ ] Guessing
- [x] Spraying
- [ ] Cracking

Few tries on each account and very many accounts. Lockouts never start.

**Why does the log show nothing when hashes are cracked?**

- [x] The work happens on the attacker's own computer
- [ ] Logs are deleted first
- [ ] Cracking uses the right password at once

Look for the theft instead: who read the password store?

**Which rule makes passwords weaker in practice?**

- [ ] A minimum length of 15
- [ ] A check against leaked passwords
- [x] A forced change every 30 days

People change one letter or count up. Change a password when there is a reason to believe that it is known.
