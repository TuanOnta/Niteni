---
title: "Red: AI and devices"
order: 21
side: red
about: "Testing agents, circuit boards and machines without breaking them."
lessons:
  - ai-agent-abuse
  - hardware-interfaces
  - safe-ot-testing
sources:
  - name: "FTC: access to home camera recordings"
    url: https://www.ftc.gov/news-events/news/press-releases/2023/05/ftc-says-ring-employees-illegally-surveilled-customers-failed-stop-hackers-taking-control-users
  - name: "NIST: logical access to interfaces"
    url: https://pages.nist.gov/IoT-Device-Cybersecurity-Requirement-Catalogs/technical/logical/
  - name: "OWASP: AI Agent Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
---

## Cheat sheet

- Separate the user's instruction from documents an agent reads.
- Check authority at the tool that performs an action.
- Compare manufacturing, service and production access on the same device revision.
- Keep physical safety decisions with the equipment owner.

## Words

- **Agent** uses a model to select actions or tools.
- **Indirect instruction** reaches a model through material it reads.
- **Debug interface** supports diagnosis or testing of a device.
- **Secure boot** checks software against a trust policy before it runs.

## What really happened

In 2023 a consumer protection regulator alleged that a home camera provider had allowed overly broad staff and contractor access to private recordings. The complaint also raised concerns about monitoring that access.

A device review extends to the service holding its recordings. If a person or an automated tool can read them, record the purpose, scope and evidence of each access.
