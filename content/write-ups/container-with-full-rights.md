---
title: "Containers run with too many rights"
severity: medium
technique: T1611
sources:
  - name: "CWE-250: Execution with Unnecessary Privileges"
    url: https://cwe.mitre.org/data/definitions/250.html
  - name: "OWASP: Docker Security"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
---

## What is wrong

The container runs as root, in privileged mode, or with access to the Docker socket or to folders of the host.

## What can happen

If an attacker takes over the application inside, they can break out of the container and control the computer below it, with all other containers.

## How to fix it

- Run as an ordinary user, and forbid new rights with `no-new-privileges`.
- Remove privileged mode and all capabilities that aren't needed.
- Never pass the Docker socket into a container.
