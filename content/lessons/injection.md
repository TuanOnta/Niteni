---
title: Injection
status: draft
attack:
  - T1190
  - T1059
  - T1505.001
animation: sqli
sources:
  - name: "OWASP: SQL Injection Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
  - name: "OWASP: OS Command Injection Defense cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
  - name: "CWE-89: Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')"
    url: https://cwe.mitre.org/data/definitions/89.html
---

Injection happens when a program mixes what it wants to do with what someone typed. The reader at the other end can't tell them apart, and obeys both.

## You will be able to

- Explain the one mistake behind every kind of injection
- Recognise it in code
- Say why cleaning the input is only the second best answer

## One mistake, many languages

A page builds a question for the database out of pieces of text:

```python
query = "SELECT * FROM users WHERE name = '" + name + "'"
```

If someone types a quote, the text ends early, and whatever follows becomes a part of the *command*. The database can't know which half came from the programmer and which from a stranger.

The same mistake exists wherever text becomes an instruction:

| Kind | The reader that is confused |
| --- | --- |
| SQL injection | The database |
| Command injection | The shell of the operating system |
| LDAP injection | The directory |
| Template injection | The template engine of the website |
| Cross-site scripting | The browser of another person |
| Prompt injection | A language model |

## The repair

**Keep the command and the data apart.** With a parameter, the database gets the question first and the value separately:

```python
db.execute("SELECT * FROM users WHERE name = ?", [name])
```

Now a quote is just a letter in a name. For commands, start the program directly with a list of arguments, and never through a shell. For everything else, use a library that knows the rules of that language.

Checking input is still good. A postcode has five digits, so refuse the rest. But a filter that removes "dangerous" characters is a game that the attacker plays longer than you.

Some things can't be a parameter, for example the name of a column to sort by. Then compare with a fixed list of allowed names.

## How bad is it?

The attacker gets what the *database account* may do. If it may only read products, they read products. If it is the owner, everything is gone. Depending on the product, even commands on the server are possible.

Sometimes nothing appears on the page, and attackers ask yes-or-no questions instead: "wait five seconds if the first letter is A". That is called blind injection. It is slow, and entirely enough.

## What blue sees

Database errors in the application log. Requests with quotes, `UNION` or long encoded texts. Queries that take exactly five seconds, many times. A web application firewall stops the simplest tries and shows you that someone is trying.

## Practice

Look for text in quotes that is joined with a variable in the code of a small project, for example `"SELECT` followed by a `+`, or an f-string. Rewrite one with a parameter. Check that a name such as O'Brien now works.

## Check yourself

**What is the common cause of all injections?**

- [ ] Missing encryption
- [x] Data and instructions are mixed in one text
- [ ] Slow databases

The reader can't tell which part came from whom. If they arrive apart, the problem is gone.

**A developer removes all quotes from the input. Is that enough?**

- [ ] Yes, because injection needs a quote
- [ ] Yes, if the filter is long enough
- [x] No, use parameters, because numbers and other encodings need no quote

In `WHERE id = 5` nobody needs a quote. Parameters solve every case at once.

**The page shows no data and no error. Can there still be an SQL injection?**

- [x] Yes, for example through the time an answer takes
- [ ] No, because nothing comes back
- [ ] Only in old databases

Blind injection gets its answers one bit at a time. The database still does what the stranger says.
