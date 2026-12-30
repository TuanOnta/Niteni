---
title: Working with a SIEM
status: draft
attack:
  - T1110.003
  - T1078
animation: siem
sources:
  - name: "NIST SP 800-92r1-ipd: Cybersecurity Log Management Planning Guide"
    url: https://doi.org/10.6028/NIST.SP.800-92r1.ipd
  - name: "OWASP: Logging Vocabulary cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Password Spraying"
    url: https://attack.mitre.org/techniques/T1110/003/
---

A SIEM collects the logs of many systems in one place, so that you can ask one question instead of forty. It doesn't think for you. It answers what you ask, and nothing else.

## You will be able to

- Explain what a SIEM does with a log line
- Build a search step by step
- Decide when a search should become an alert

## What it does

SIEM stands for security information and event management. Four things happen to every line:

1. **Collect.** It arrives from an endpoint, a firewall or a cloud.
2. **Translate.** One product writes `src`, another `ClientIP`. Both become the same field. This is called normalising.
3. **Keep.** It is stored so that a search takes seconds.
4. **Compare.** Rules look at each line, or count many of them.

The second step decides everything. When it fails, the line is there and your search doesn't find it.

## A search has a shape

Every product has its own language, but the steps are always the same: **filter, group, count, compare**. Here is a search for password spraying, in plain words:

```
sign-ins of the last hour
where the result is "failed"
group by source address
count the different accounts
keep those with more than 20
```

One address that fails on 20 accounts isn't a person who forgot a password. Now ask the more important question: did one of these addresses succeed afterwards?

## Work from wide to narrow

- Set the time first. A short window makes every search fast.
- Then choose the source, then the values.
- Look at ten raw lines before you trust a count. A wrong field gives a wrong number that looks right.
- Ask what is normal. "200 failures" means nothing until you know that yesterday had 190.

## From search to alert

A search is worth an alert when someone would get up for it. Write down four things: what it looks for, why it matters, what to do first, and who owns it. An alert without a first step gets closed without a look.

## What goes wrong

- **Time zones.** Two sources differ by an hour, and the story is told backwards.
- **Cost.** Many products charge by volume. Then the noisy logs push out the useful ones.
- **Missing fields.** An update of a firewall changes its format, and nobody notices for months.
- **Too many alerts.** When 400 arrive each day, none of them is read.

## Practice

Take the search for spraying from this lesson. Write it for a system that you know, or in plain words for sign-ins to a web shop. Then write one harmless reason why it could fire, and how you would tell the difference.

## Check yourself

**A search for an account finds nothing, but you know that it signed in. What do you check first?**

- [ ] Whether the account was deleted
- [x] Whether the source uses another field name or another time zone
- [ ] Whether the SIEM needs more memory

The line is probably there. It was translated wrongly, or it lies outside the window that you asked for.

**One address failed on 60 accounts. What do you ask next?**

- [x] Did it succeed on one of them?
- [ ] Which browser was used?
- [ ] How long is the password policy?

The failures show the attempt. The success shows whether you have an incident.

**A rule fires 90 times a day, and everyone closes it unread. What is right?**

- [ ] Keep it, because it is better than nothing
- [ ] Give it a higher severity
- [x] Repair it, or turn it off and write down why

It hides the alerts that matter and teaches people to close things. An honest gap is better than a false comfort.
