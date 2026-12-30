---
title: "The AI assistant follows instructions in documents"
severity: high
sources:
  - name: "CWE-1427: Improper Neutralization of Input Used for LLM Prompting"
    url: https://cwe.mitre.org/data/definitions/1427.html
  - name: "OWASP: LLM Prompt Injection Prevention"
    url: https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
---

## What is wrong

The assistant reads text from emails, files or websites. When that text contains instructions, it may follow them as if they came from the user. This is called prompt injection.

## What can happen

An attacker writes a document that makes the assistant pass on private data, or use its tools in a harmful way.

## How to fix it

- Give the assistant only the rights of the person who uses it, and as few tools as possible.
- Ask a person before it sends, buys or deletes anything.
- Treat everything it reads and everything it answers as untrusted.
