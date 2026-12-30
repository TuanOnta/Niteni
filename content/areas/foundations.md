---
title: Foundations
order: 1
side: shared
about: "How computers, networks and people work, before anything can be secured."
lessons:
  - networks-and-ports
  - dns
  - how-websites-work
  - databases
  - linux-basics
  - windows-basics
  - macos-basics
  - virtualisation
  - scripting-for-security
  - git-basics
  - security-design-principles
  - using-mitre-attack
  - law-ethics-and-permission
  - writing-findings-people-act-on
sources:
  - name: "RFC 1135: Helminthiasis of the Internet"
    url: https://www.rfc-editor.org/info/rfc1135
  - name: "RFC 6335: Internet Assigned Numbers Authority (IANA) Procedures for the Management of the Service Name and Transport Protocol Port Number Registry"
    url: https://www.rfc-editor.org/info/rfc6335
  - name: "MDN: HTTP"
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP
---

## Cheat sheet

| Port | Who listens there |
| --- | --- |
| 22 | SSH, a remote command line |
| 25 | Mail between servers |
| 53 | DNS, names to addresses |
| 80, 443 | Websites, without and with encryption |
| 88 | Kerberos, sign-in in Windows networks |
| 389, 636 | Directory, without and with encryption |
| 445 | Windows file shares |
| 3306, 5432 | Databases: MySQL, PostgreSQL |
| 3389 | Remote desktop |

| I want to know | Linux and macOS | Windows |
| --- | --- | --- |
| Who am I? | `id` | `whoami /all` |
| Which address do I have? | `ip addr`, `ifconfig` | `ipconfig /all` |
| Who listens here? | `ss -tlnp`, `lsof -i` | `netstat -ano` |
| What is running? | `ps aux` | `tasklist` |
| Which address has this name? | `dig name` | `nslookup name` |

| Web answer | Means |
| --- | --- |
| 200 | Here it is |
| 301, 302 | It is somewhere else |
| 401, 403 | Sign in first, or: not for you |
| 404 | There is nothing here |
| 500 | The server made a mistake |

## Words

- **Asset:** something that is worth protecting, such as a server or a list of customers
- **Weakness:** a gap that somebody could use. Also called a vulnerability
- **Threat:** somebody or something that could use it
- **Risk:** what could happen to you because of it, how likely, and how bad
- **Exploit:** a way to use a weakness
- **Patch:** a repair from the maker
- **Host:** any computer in a network
- **Protocol:** the rules by which two computers talk
- **Log:** the diary of a system
- **CVE:** a public number for a known weakness

## What really happened

On the evening of 2 November 1988, a small program began to copy itself from one Unix computer to the next. It had four ways in: a test function that was forgotten in the mail program, an input that was longer than the space for it, computers that trusted each other without asking, and passwords from a list of 432 words.

It destroyed no data. But it copied itself so often that the machines came to a standstill. Experts at Berkeley and MIT took it apart and passed on repairs by mail and by phone. After two to three days, most computers were free of it.

**What stays:** all four doors still exist. Forgotten functions, inputs without a limit, trust without a check, and simple passwords.
