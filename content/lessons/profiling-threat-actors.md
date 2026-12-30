---
title: Profiling threat actors
status: draft
animation: actor
sources:
  - name: "MITRE ATT&CK: groups"
    url: https://attack.mitre.org/groups/
  - name: "MITRE: adversary emulation library"
    url: https://github.com/center-for-threat-informed-defense/adversary_emulation_library
  - name: "MITRE ATT&CK: Gather Victim Org Information"
    url: https://attack.mitre.org/techniques/T1591/
---

Knowing your opponent sounds like spy films. In daily work it means one page: what they want, how they usually work, and which of their steps you would notice.

## You will be able to

- Describe a group by what it does and not by its name
- Say how sure an attribution is
- Turn a profile into tests

## Names are confusing

The same group may have six names, because each security company invents its own. Two reports about one name may also mean slightly different things. A "group" is really a **cluster**: a number of attacks that look alike to someone.

So don't build on the name. Build on the behaviour, and write the names next to it.

## Four kinds of opponents

| Kind | Wants | Typical way |
| --- | --- | --- |
| Criminals | Money | Quick, broad, whatever works |
| States | Information, influence, sometimes damage | Patient, well prepared |
| Activists | Attention | Loud: websites, leaks, overload |
| Insiders and rivals | Something very specific | With knowledge from inside |

For most companies, the first kind is the likely one. It is tempting to prepare for the most exciting opponent. Prepare for the most probable.

## The one page

1. **What do they want**, and do we have it?
2. **How do they get in?**
3. **What do they do then?** List techniques with their ATT&CK numbers.
4. **What do they leave behind?**
5. **Would we see it?** Seen, only logged, missed, unknown.
6. **Sources and dates.**

Point five makes the page worth something. The rest can be found on the internet.

## Who was it really?

Attribution, naming the people behind an attack, is hard. Tools are sold and stolen. Working hours and languages can be faked. Computers used for an attack belong to other victims.

Say how sure you are and why. Look actively for what doesn't fit, and write down a second explanation. **During an incident, you rarely need the answer.** Closing the way in is the same work, whoever came through it. Police, lawyers and insurers may need it later.

Be careful with public accusations. If you are wrong, you harm people who did nothing.

## What red does with it

Red teams use such a page to act like this opponent. That is adversary emulation. The test is then not "can somebody get in?" but "would we notice *these* steps?".

## What blue does with it

Take the techniques that several likely opponents share. If three groups all steal passwords from memory and use remote access, begin there. One good detection then helps against all three.

## Practice

Choose a group from the ATT&CK website that is interested in your branch. Fill the six points of the page. For point five, be strict: write "unknown" unless a test has shown it.

## Check yourself

**Two reports use different names. What do you compare?**

- [ ] The logos
- [ ] The countries in the headlines
- [x] The techniques, tools and targets that were seen

Names belong to the companies that give them. Behaviour can be compared.

**During an incident, someone asks which country is behind it. What do you answer?**

- [x] We don't know, and closing the way in comes first
- [ ] The country whose addresses we see in the log
- [ ] The usual one

Addresses belong to rented or hacked computers. A guess helps nobody, and may do harm.

**What makes a profile useful for your company?**

- [ ] A picture of a person with a hood
- [x] The answer whether you would notice each step
- [ ] The number of its pages

It turns a story into a list of tests. Everything else is only interesting.
