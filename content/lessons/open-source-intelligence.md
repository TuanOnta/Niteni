---
title: Open source intelligence
status: draft
attack:
  - T1593
  - T1591
  - T1589
animation: osint
sources:
  - name: "MITRE ATT&CK: Search Open Websites/Domains"
    url: https://attack.mitre.org/techniques/T1593/
  - name: "MITRE ATT&CK: Gather Victim Org Information"
    url: https://attack.mitre.org/techniques/T1591/
  - name: "MITRE ATT&CK: Gather Victim Identity Information"
    url: https://attack.mitre.org/techniques/T1589/
---

Before anyone touches your systems, they read about you. Everything they need for a good start is often public, put there by yourself and with good intentions.

## You will be able to

- Find out what a company tells about itself
- Work carefully and fairly with data about people
- Give away less, without hiding

## What can be found

| Source | Tells |
| --- | --- |
| Job offers | Products, versions, open positions |
| Talks and profiles | Who does what, who is new |
| Documents on the website | Names of authors, programs, internal paths |
| Photos from the office | Badges, screens, notes on the wall |
| Public code | Names of servers, sometimes keys |
| Registers | Owners, branches, partners |

One piece alone is harmless. **Together** they tell someone whom to write to, about what, in which tone.

This is called open source intelligence, OSINT. The word has nothing to do with open source software.

## How to work

1. **Begin with a question.** "Which remote access does the company use?" Otherwise you collect for days.
2. **Write down the source and the date** of each piece.
3. **Check it twice.** Old pages, similar names and jokes lead you astray.
4. **Stay passive.** Read what is public. Don't sign in, don't guess passwords, don't write to anybody under a false name, unless the rules allow it.

Your visit isn't invisible. Whoever looks at a profile or loads a page leaves an address there.

## People aren't targets of curiosity

You will find children, holidays, illnesses. **Leave them where they are.** Into the report belong roles and patterns, "three administrators name their product publicly", and not the life of a person. In many countries, collecting data about people needs a legal reason, even if everything is public.

## What red does with it

Chooses two or three people whose work fits, and a subject that they expect. Looks for the format of mail addresses and for products with known weaknesses. A good report names the pieces and shows how they fit together. It doesn't contain a ready letter to a real person.

## What blue sees

Almost nothing, and that is the difficult part. So turn it around: do the same search yourself, once a quarter. And watch what comes *after* it: domains that look like yours, false profiles with your company name, calls that ask for a certain colleague.

## Give away less

- Job offers name skills, and no versions.
- A program removes the hidden details from documents before they are published.
- Who posts photos from the office looks at the background first.
- Someone new hears on the first day: "You will soon get a strange mail."

You don't have to hide. A company that shows nobody will find no employees.

## Practice

Search for yourself for twenty minutes, as a stranger would. Write down five pieces, and what someone could do with them together. Remove one of them, or change its setting.

## Check yourself

**What makes public information dangerous?**

- [ ] It is always secret
- [x] Many harmless pieces together show whom to write to, and about what
- [ ] It costs money

Hardly any single piece is a problem. The picture that appears from them is.

**You find photos of an administrator's children. What do you do with them?**

- [ ] Put them into the report as an example
- [ ] Keep them for later
- [x] Nothing, they have no place in the test

Your question is about the company. Collecting private things harms people, and is often illegal.

**How does a company notice that somebody is reading about it?**

- [x] Hardly at all, so it should do the search itself
- [ ] By an alert in the firewall
- [ ] By the number of visitors

Reading looks like reading. Those who know what is public can reduce it, and expect what comes next.
