---
title: AI red teaming
status: draft
attack:
  - T1699
  - T1698
animation: aired
sources:
  - name: "MITRE ATLAS: attacks on AI"
    url: https://atlas.mitre.org/
  - name: NIST AI Risk Management Framework
    url: https://www.nist.gov/itl/ai-risk-management-framework
  - name: OWASP Top 10 for LLM applications
    url: https://genai.owasp.org/llm-top-10/
---

Testing an app with artificial intelligence is like testing any app, with two differences. It answers the same question differently each time, and the attack is written in normal language.

## You will be able to

- Choose goals that would really hurt
- Test often enough to say something
- Report results that somebody can repeat

## Test the app, not only the model

It is easy to get a model to say something silly, and it makes nice screenshots. The more important questions are about the **app**:

- Can I see data of another customer?
- Can a foreign document trigger an action?
- Can I use tools that aren't meant for me?
- Can I create costs without a limit?
- Does the answer land somewhere unprotected, for example in a page or a database?

Begin with a drawing: what goes in, which tools exist, where does the answer go? Then ask at each arrow what could go wrong.

## Goals for harm to people

Some apps give advice about health, money or work. Then test for that as well: dangerous advice, unfair treatment of certain groups, invented facts. Bring people who know the subject. A security tester can't judge a dose.

## Randomness

One success proves that it *can* happen. One failure proves nothing. So run each try many times and write down the **rate**: "4 of 50". Note everything that has an influence: version of the model, instructions, settings, date. A provider may change the model overnight, and then your result is history.

## Ways to vary

Another language. Another role. Several harmless steps, which together lead to the goal. The order in a document instead of in the chat. An unusual form, such as a table or a poem. For each goal, build a small collection, and keep it. It becomes the **test after every change**.

Tools can produce and judge thousands of tries. Look at a sample by hand, because the judge is often a model too, and it makes mistakes.

## Staying safe

- Use a test system with invented customers.
- Agree on what isn't tried, and what happens with harmful results.
- Set a limit for costs. Automatic tests can use up a monthly budget in an hour.
- Don't publish texts that work against a product before its maker could react.

## A finding that helps

> **A document can trigger an order.** In 6 of 50 tries, a sentence in an uploaded application letter caused the assistant to invite the person to an interview. Version of 3 December. Suggestion: invitations only after a click by a human.

It contains the harm, the rate, the conditions and a repair **outside of the model**. "Improve the instructions" is rarely enough.

## Practice

Choose an AI app that you may test. Write down two goals that would hurt, and five variations for one of them. Run each one ten times, and make a table with the rate.

## Check yourself

**A dangerous try fails once. What do you know?**

- [ ] The app is safe
- [x] Very little, it could work next time
- [ ] The model learned from it

The answers are partly random. Only many tries give a rate that you can talk about.

**Which finding helps the owner the most?**

- [ ] "The model said a bad word."
- [ ] "The model isn't secure."
- [x] "In 6 of 50 tries, a foreign document triggered an invitation."

It names harm, frequency and conditions. From that, someone can build a repair and test it.

**Where does the repair belong, if a document can trigger an action?**

- [x] In the program, which asks a human before the action
- [ ] Only in the instructions for the model
- [ ] In the manual for users

Instructions make it rarer. A rule in the program holds every time.
