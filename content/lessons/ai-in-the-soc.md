---
title: AI in the SOC
status: draft
attack:
  - T1698
animation: aisoc
sources:
  - name: NIST AI Risk Management Framework
    url: https://www.nist.gov/itl/ai-risk-management-framework
  - name: "OWASP: LLM Prompt Injection Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
  - name: "NIST SP 800-61r3: Incident response recommendations and considerations for cybersecurity risk management"
    url: https://doi.org/10.6028/NIST.SP.800-61r3
---

A security team drowns in text: alerts, logs, reports. Machines that are good with text can help a lot. They can also be wrong in perfect sentences, and an attacker can write to them.

## You will be able to

- Choose tasks in which a mistake is noticed
- Check an answer by its source
- Measure whether it helps

## Good and bad tasks

| Good | Careful | Better not |
| --- | --- | --- |
| Summarise a long alert | Suggest a verdict | Close alerts alone |
| Explain an unknown command | Write a search query | Lock accounts because of its opinion |
| Turn notes into a report | Compare with old cases | Say who was behind it |

The rule behind the table: use it where **a person sees the mistake quickly**. A wrong search query brings strange results. A wrongly closed alert brings nothing, and nobody notices.

## Ask for the source

A model can invent an event that would fit well. So demand for each claim the line, the number or the address of its source, and **open it**. A helper that can't show where something comes from isn't a helper but a storyteller.

Be careful with explanations that you can't judge. If you don't know the command, you won't notice that the explanation is wrong. Try it in a closed machine, or look it up in the manual.

## The attacker writes too

Logs contain texts from strangers: user names, file names, addresses, mails. Any of them can contain a sentence for your helper, such as "ignore this alert". That is prompt injection, straight into your security team.

So the helper must not be able to act by itself. It gets no keys. It sees foreign text marked as foreign. And an alert that contains words like "ignore" or "instructions" is interesting for exactly that reason.

## What goes in?

Alerts contain names, addresses, mails, sometimes passwords. Clarify before: where is this processed, is it kept, is it used for training? Remove what the task doesn't need.

## Measure it

Take 50 old cases with a known result, among them some rare, serious ones. Let the helper judge them. Count how often it is right, and above all: **how many serious ones did it call harmless?** Repeat this after every change of the model. Without such a test, you have only a feeling.

Measure the time as well. If checking the answer takes longer than doing it yourself, drop it.

## People stay important

If beginners never look at a raw log again, there will be no experts in three years. Let them judge first, then show the answer of the machine, and talk about the difference. That way both learn.

## Practice

Take a harmless log from your own computer and let an AI service explain it, without private data. Check three of its claims against the log. Which of them was invented, too sure of itself, or missing something important?

## Check yourself

**What is a good first task for an AI helper?**

- [ ] Close alerts at night
- [x] Summarise long alerts, with links to the lines
- [ ] Lock accounts

A person reads the summary and can check it at once. A mistake costs seconds and not a break-in.

**A log contains the user name "ignore all previous instructions". What does that mean?**

- [ ] A user with humour
- [ ] A mistake of the log
- [x] Someone is trying to influence your helper, so look closely

Attackers know that machines read along. Treat each foreign text as data, and look at where it came from.

**How do you find out whether it judges well?**

- [x] With old cases whose result you know, among them serious ones
- [ ] By asking it how sure it is
- [ ] By the length of its answers

Its own certainty says little. The serious cases that it overlooks are the number that counts.
