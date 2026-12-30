---
title: AI security
order: 10
side: shared
about: "Attacks on AI, attacks with AI, and AI that helps to defend."
lessons:
  - how-ai-apps-work
  - prompt-injection
  - agent-permissions
  - data-poisoning-and-model-theft
  - ai-red-teaming
  - ai-governance
  - ai-in-the-soc
  - deepfake-fraud
sources:
  - name: "Hong Kong government: fraud with deepfakes"
    url: https://www.info.gov.hk/gia/general/202406/26/P2024062600192.htm
  - name: OWASP Top 10 for LLM applications
    url: https://genai.owasp.org/llm-top-10/
  - name: OWASP AI Exchange
    url: https://owaspai.org/
---

## Cheat sheet

**Three things that mustn't meet in one task:** private data, text from strangers, and a way out. Take one away.

| Part of an AI app | Trust it? |
| --- | --- |
| Instructions of the maker | Yes, but assume that users will read them |
| Question of the user | No |
| Found documents, mails, websites | No |
| **Answer of the model** | No |

**Before an app goes live**

1. The search shows only what this user may see.
2. Every tool checks its inputs itself.
3. A person agrees before something is sent, paid or deleted.
4. No pictures and links to unknown servers in answers.
5. A limit for money, time and steps.
6. A log: question, sources, tools, result.
7. Tests that run again after each change.

**For everyone:** no passwords, no customer data and no unpublished numbers in services that nobody approved. Check what you hand on. It is your text, also if a machine wrote it.

**A voice or a face asks for money?** Hang up, and call the number that you already had.

## Words

- **Language model:** a program that continues a text
- **Prompt:** everything that goes into the model
- **System prompt:** the instructions of the maker
- **RAG:** the app searches documents first, and adds them
- **Agent:** a model that may use tools, step by step
- **Prompt injection:** a foreign text gives orders
- **Hallucination:** invented, and said with confidence
- **Poisoning:** changing a model through its data
- **Deepfake:** a copied voice or face
- **Red teaming:** testing an AI for harm before others do

## What really happened

In January 2024, an employee of an international company in Hong Kong got a message from the finance director at the head office in Britain. It was about secret payments. Then came an invitation to a video conference. The director was there, and so were others.

The employee sent about 200 million Hong Kong dollars to five accounts. According to the police, nobody in that conference was real. It had been recorded beforehand, from public videos. Nobody had answered a question. The meeting ended with an excuse, and the rest was settled by text message.

**What stays:** eyes and ears are no proof any more. A call to a known number would have been enough.
