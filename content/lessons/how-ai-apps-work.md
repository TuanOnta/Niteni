---
title: How AI apps work
status: draft
animation: aiapp
sources:
  - name: OWASP AI Exchange
    url: https://owaspai.org/
  - name: OWASP Top 10 for LLM applications
    url: https://genai.owasp.org/llm-top-10/
  - name: "OWASP: RAG Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html
---

A chat with a language model feels like talking to someone. Under the surface, it is a program that continues a text. If you know what goes into this text, you understand nearly every security problem of these apps.

## You will be able to

- Name the parts of an AI app
- Explain why a model can't tell orders from data
- Draw the borders of trust

## One long text

A language model has learned from very many texts which word is likely to come next. When you ask something, the app builds **one long text** out of several parts:

1. **Instructions** from the maker of the app, often called the system prompt
2. **Earlier messages** of this chat
3. **Found pieces** of documents that seem to fit your question
4. **Your question**

The model reads all of it and continues. It has no separate door for orders. Everything is text, and a sentence in a found document looks to it just like a sentence from the maker. **This is the root of most problems.**

## Finding pieces of documents

The model knows nothing about your company. So many apps search first, and add the best pieces to the text. This is called RAG, retrieval augmented generation. Two questions decide whether it is safe:

- May **this user** read the found document? The search has to check that, not the model.
- Who may **write** into these documents? Whoever can, has a say in the answer.

## Tools

A model alone only writes. To act, it writes something like "call the calendar with these values", and a normal program carries it out. An **agent** does this many times in a row until a task is done.

So the program around the model is the place for every rule. The model may *ask* for anything. It may not *decide*.

## Why it is wrong with such confidence

The model chooses what sounds likely, not what was checked. If it doesn't know something, it often invents it, in perfect sentences. Names of laws, of files, of functions: check them. Its answer can also change when you ask the same question twice.

## Where the borders are

| Part | Trust |
| --- | --- |
| Instructions of the maker | Yours, but assume that users can get to read them |
| Question of the user | Foreign |
| Found documents, websites, mails | Foreign, even if they lie in your own system |
| Answer of the model | **Foreign too** |

The last line surprises many people. The answer may contain what somebody put into a document. So never run it as a command, never paste it into a page or a database query without the usual protection, and never put a secret into the instructions.

## Practice

Take an AI app that you use, and draw its parts: which texts go in, which tools it has, who can write into its sources. Mark every arrow that brings something from strangers.

## Check yourself

**Why can a sentence in a document change what the app does?**

- [ ] The model has a virus
- [x] For the model, instructions and data are one text
- [ ] The document is too long

There is no line between them that it could rely on. The program around it has to draw that line.

**Where do you check whether a user may see a found document?**

- [ ] In the instructions, with "show only allowed documents"
- [ ] Nowhere, the model notices it
- [x] In the search, before the text reaches the model

What never gets into the text can't come out of it. A request to the model is no access control.

**How do you treat the answer of the model?**

- [x] Like input from a stranger
- [ ] Like the output of your own program
- [ ] Like the word of an expert

It may carry text from foreign documents, and it may be invented. Both need the usual checks.
