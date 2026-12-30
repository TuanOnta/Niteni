---
title: Privacy and data protection
status: draft
attack:
  - T1213
  - T1530
animation: privacy
sources:
  - name: "EU: General Data Protection Regulation"
    url: https://eur-lex.europa.eu/eli/reg/2016/679/oj
  - name: "OWASP: User Privacy Protection cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/User_Privacy_Protection_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Data from Information Repositories"
    url: https://attack.mitre.org/techniques/T1213/
---

Security asks: who may read this? Data protection asks before that: why do you have it at all? The best answer to both is often a delete key.

## You will be able to

- Recognise personal data, also hidden ones
- Apply six simple principles
- Handle people's questions and mishaps calmly

## What is personal?

Everything that leads to a living person, also in a roundabout way: name, address, number of a customer, voice, place, an IP address in a log. Data about health, belief, origin or love need special protection.

If you replace the name by a number and keep the list, it is still personal. This is called **pseudonymous**, and it is a good protection. **Anonymous** means that nobody can find the way back, also not by combining. That is much harder than it sounds. A postcode, a date of birth and a sex are often enough to find one person.

## Six principles

Most laws in the world share these ideas:

1. **Reason:** there is a permission or a law for it.
2. **Purpose:** collected for one thing, not used for another.
3. **Little:** only what the purpose needs.
4. **Right:** mistakes are corrected.
5. **Short:** with a date for deletion.
6. **Safe:** protected against loss and curiosity.

The third and fifth are also your cheapest security measures. What isn't there can't leak.

## Rights of people

People may ask what you know about them, correct it, and often have it deleted. This is only possible if you **know where it lies**: in the shop, the backup, the mail folder of a colleague, at the supplier. So a list of all uses is the beginning of everything. Check who is asking, too. A false request is an easy way to steal data.

## Security isn't automatically allowed

Your logs contain personal data. So do records of mails, videos and behaviour. Protecting the company is a good purpose, but it needs limits: how long, who may look, for what reason. **Data for security isn't data for measuring work.**

Never use real customer data for tests. A test system is badly protected, everyone has access, and nobody remembers what is in it.

## When something happened

Lost laptop, wrong recipient, open folder: stop it, write it down, and decide how dangerous it is **for the people**, not for the company. In the European Union, you have 72 hours to report it to the authority, if there is a risk. If the risk is high, the people concerned hear it from you as well.

## What red does

Looks for export functions, old backups, test systems and lists in shared folders. With a list of customers, one can put pressure on a company, or write very believable mails to all of them.

## What blue sees

An unusually large export. An account that opens thousands of customers, one after the other. A storage that suddenly answers everyone.

## Practice

Ask a company for a copy of your own data. In many countries, you have a right to it. Look at how long it takes, how they check who you are, and which of the data surprises you.

## Check yourself

**Customer numbers instead of names: is that anonymous?**

- [ ] Yes
- [x] No, as long as somebody can look up who has which number
- [ ] Only on paper

It is pseudonymous. That protects well, but the rules for personal data still apply.

**Marketing wants to use the addresses from deliveries. What do you say?**

- [ ] Of course, we have them anyway
- [ ] Only at the weekend
- [x] That is a new purpose, so we need a permission first

The address was given for a parcel. Whoever wants more has to ask.

**Why is deleting a security measure?**

- [x] Nobody can steal what no longer exists
- [ ] It makes the computer faster
- [ ] It confuses attackers

Every old record is a risk without a benefit. A date for deletion makes the decision before anyone has to think of it.
