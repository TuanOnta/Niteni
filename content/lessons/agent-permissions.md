---
title: Agent permissions
status: draft
attack:
  - T1698
  - T1700
animation: agent
sources:
  - name: "OWASP: AI Agent Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  - name: "OWASP: MCP Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html
  - name: OWASP Top 10 for LLM applications
    url: https://genai.owasp.org/llm-top-10/
---

An agent is a language model with hands. It reads, decides on the next step, calls tools and goes on until the task is done. The question isn't how clever it is, but what it may touch while you aren't looking.

## You will be able to

- Find the dangerous combination of three abilities
- Give an agent rights that fit one task
- Decide when a human has to agree

## Three abilities

Look at what an agent can do within one task:

1. It reads **private data**.
2. It reads **text from strangers**: mails, websites, tickets, documents.
3. It has **a way out**: it can send, publish, or simply open an address.

Any two of them can be fine. With **all three**, a single sentence from a stranger is enough to carry your data out. So take away at least one, for each task. An agent that reads the web gets no private data. An agent with private data gets no way out.

## Whose rights?

Many agents run with a powerful account of their own, because this is easy to set up. Then an intern can ask the agent for things that the intern may not see. Better:

- The agent acts **for a user**, with this user's rights, and never with more.
- Its keys are short-lived and valid for one service.
- Every action names both: "agent X for user Y".

## Tools are doors

- **Narrow tools.** "Create an invoice draft" instead of "run any query".
- **Check inputs** in the tool itself, as with any stranger.
- **A closed room** for everything that runs code: no secrets, no network, thrown away afterwards.
- **Limits** on money, time and number of steps. An agent in a circle can become expensive quickly.

Tools from others, for example through the Model Context Protocol (MCP), are software from strangers. Their *description* is also read by the model, so a description can contain orders. Choose them like any other supplier, fix the version, and look at changes.

## When must a human agree?

When it can't be undone, costs money, leaves the house or gives rights. Show **exactly what will happen**, not "The agent wants to go on. OK?" And ask seldom. Whoever has to press yes forty times a day presses yes.

## What red does

Hides an order in something that the agent will surely read: a ticket, a product review, a file in a repository. Changes a tool after it was approved. Leaves an order in the memory of the agent, so that it works again tomorrow.

## What blue sees

Log every call with the tool, its inputs, the user and the sources that were read before. Then look for tools that don't fit the task, for addresses nobody used before, for unusually many steps. And keep a switch that ends all agents at once.

## Practice

Choose an assistant that you use, and make a table of its three abilities. For each one, write an example. Then decide which one you would take away for the task "sort my mail".

## Check yourself

**An agent sorts foreign mails and knows your private calendar. What must it not have?**

- [ ] A name
- [x] A way to send something to the outside without being asked
- [ ] A limit on its steps

With a way out, all three abilities come together. Then one mail is enough to get at your calendar.

**With whose rights should an agent work?**

- [x] With those of the user it works for, and only for this task
- [ ] With its own administrator account
- [ ] With those of its maker

Otherwise the agent becomes a detour around every access rule in the company.

**Why should an agent ask rarely, but precisely?**

- [ ] Asking costs computing time
- [ ] People like short texts
- [x] Those who are asked all the time agree without reading

A good question shows recipient, content and result. Everything harmless runs without one.
