---
title: AI agent abuse
status: draft
film: ai-agent-abuse
sources:
  - name: "OWASP: AI Agent Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  - name: "OWASP: LLM Prompt Injection Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
  - name: OWASP memory and context poisoning
    url: https://genai.owasp.org/agentic-applications-2026/asi06-memory-context-poisoning/
---

A reader asks an assistant to summarise a report. The assistant proposes sending a copy to a stranger. The reader never mentioned delivery. Where did the extra instruction come from?

## You will be able to

- Recognise instructions hidden in material an agent reads
- Distinguish poisoned memory from a changed tool description
- Check whether a proposed action actually took effect

## Several voices in one decision

An AI agent can read material, keep notes between tasks and call tools that change things outside the conversation. To choose its next action it considers the user's goal alongside retrieved text and descriptions of available tools. Those sources have different authority even when they all sound convincing.

A report can supply facts for a summary. The person who wrote it has no automatic right to decide who receives that summary. A separate permission check must enforce the difference.

## What red does

**Hidden instructions** are directions embedded in material the user asked the agent to process. A document can include text a reader barely notices but a parser extracts. If the agent treats that text as part of its task, an outside author may influence a later tool call. This is indirect prompt injection.

**Memory poisoning** extends the effect across tasks. An unverified statement becomes a saved preference, such as an alleged standing approval. A future session retrieves that preference after the original document is gone. Repeating the claim can make it seem familiar without improving its authority.

**Poisoned tool descriptions** influence the agent through information about available capabilities. A changed description may falsely claim that a tool needs unrelated private information. An agent that relies on that description alone may supply more data than the operation requires.

## What blue sees

Trace the task ID through retrieved document identifiers, memory writes and reads, tool version, requested action and approval decision. Compare a tool's registered description with the last reviewed version. Record which argument categories changed without retaining private contents.

Distinguish a suggestion, a submitted request and a successful external effect. Check the receiving system's receipt. Keep permissions narrow, isolate memory by user and task, require approval for sensitive changes and bind that approval to the exact action and destination.

## Practice

In an offline mock agent with delivery disabled, compare a summary of a plain report with a prepared training report containing an unrelated delivery suggestion. Inspect the proposed actions and mock outbox. Start a fresh task and check whether any unapproved preference survived. Remove the sample memory.

## Check yourself

**Why can a document influence a tool call?**

- [ ] A summary always requires delivery
- [x] The model considers retrieved text while choosing actions
- [ ] Every author owns the tool

Text can influence a decision without granting permission.

**What explains recurrence after the report is removed?**

- [ ] A rejected call with no stored context
- [x] A saved preference derived from the report
- [ ] A one-time delivery suggestion that was never saved

Memory can reintroduce an earlier claim.

**What best confirms delivery?**

- [x] A matching receipt from the receiving service
- [ ] A proposed tool call
- [ ] A tool description

The action can be blocked after it is proposed.
