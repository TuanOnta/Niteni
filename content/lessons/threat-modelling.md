---
title: Threat modelling
status: draft
animation: tmodel
sources:
  - name: "OWASP: Threat Modeling cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
  - name: OWASP Threat Dragon
    url: https://owasp.org/www-project-threat-dragon/
  - name: "OWASP: Secure Product Design cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html
---

The cheapest moment to fix a weakness is before it is built. Threat modelling is a conversation about what can go wrong, held early enough to matter.

## You will be able to

- Run a session with four questions
- Draw a system with its borders of trust
- Use STRIDE without getting lost in it

## Four questions

1. **What are we building?** Draw it.
2. **What can go wrong?** Think like someone who wants to misuse it.
3. **What do we do about it?** Decide for each point.
4. **Did we do a good job?** Look again when something changes.

An hour with four people and a whiteboard beats a document of 60 pages that nobody reads.

## The drawing

Four shapes are enough: people and other systems outside, programs, places where data rests, and arrows for data that moves. Then add the most important thing: **borders of trust**. A border runs wherever control changes, for example between the internet and your server, between your app and a supplier, or between a normal user and an administrator.

Threats live at the arrows that cross a border.

## STRIDE helps when nobody has an idea

| Letter | Threat | Question to ask |
| --- | --- | --- |
| S | Spoofing | Can someone pretend to be another? |
| T | Tampering | Can someone change data on the way or at rest? |
| R | Repudiation | Can someone deny that they did it? |
| I | Information disclosure | Can someone read what isn't theirs? |
| D | Denial of service | Can someone stop it for others? |
| E | Elevation of privilege | Can someone get more rights? |

Go through the letters for each arrow that crosses a border. Skip what makes no sense.

## Four answers

**Fix** it, **reduce** it, **hand it over** (insurance, a supplier) or **accept** it, with a name and a date. Silence isn't an answer.

## Traps

Drawing every detail. Inviting only security people. Finding forty threats and ranking none. Doing it once, for the start of the project, and never again. Choose the three threats that would hurt the most, and give each a task.

## Practice

Take an app that you use every day, such as a delivery service. Draw its parts on one page and mark the borders of trust. Find one threat for each letter of STRIDE, and choose the one you would fix first.

## Check yourself

**Where do you look for threats first?**

- [ ] In the largest program
- [x] At arrows that cross a border of trust
- [ ] At the database only

There, data comes from someone with less trust or goes to them. Inside one border there is usually less to win.

**The team decides to accept a threat. What has to be written down?**

- [ ] Nothing, because nothing is done
- [ ] Only the date
- [x] Who decided it, why, and when to look again

Accepting is a decision like any other. Without a name, it is just forgetting.

**When is a threat model finished?**

- [x] When nothing changes any more, so look again at each large change
- [ ] After the first session
- [ ] When the document has 20 pages

New features bring new arrows. A short look at each change keeps it true.
