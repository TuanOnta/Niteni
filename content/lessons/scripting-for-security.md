---
title: Scripting for security
status: draft
attack:
  - T1059.006
animation: logs
sources:
  - name: The Python tutorial
    url: https://docs.python.org/3/tutorial/
  - name: "OWASP: Input Validation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Command and Scripting Interpreter"
    url: https://attack.mitre.org/techniques/T1059/
---

Security work is full of long lists: hosts, logs, findings, accounts. A few lines of code turn an afternoon of copying into a minute, and give the same answer every time.

## You will be able to

- Read a file, pick out what matters and count it
- Write a script that others can trust
- Avoid the usual dangers of quick scripts

## Which language?

Use what is already there. **Python** is the common language of security tools and easy to read. **PowerShell** is best for Windows and Microsoft clouds. **Bash** is good for gluing commands together, and stops being fun after thirty lines.

## A first useful script

This counts failed sign-ins for each address in an SSH log:

```python
from collections import Counter
import re

pattern = re.compile(r"Failed password .* from (\S+)")
failed = Counter()

with open("auth.log", encoding="utf-8", errors="replace") as log:
    for line in log:
        if match := pattern.search(line):
            failed[match.group(1)] += 1

for address, times in failed.most_common(10):
    print(f"{times:6} {address}")
```

It reads one line at a time, so a log of ten gigabytes is no problem. It survives strange characters. And it gives an answer you can check by hand: search the log for one address and count.

## Habits that make scripts trustworthy

- **Look before you change.** First print what would happen. Change things only when someone adds a flag such as `--apply`.
- **Fail loudly.** A script that skips an error silently gives a wrong answer with a straight face.
- **Never put a password in it.** Read it from a secrets manager or an environment variable. Scripts get copied.
- **Treat every input as hostile.** A file name, a log line or an answer from a website may have been chosen by an attacker. Never paste it into a shell command. Pass it as a separate argument.
- **Note what you ran.** Keep the script, its version and its output with the assessment.

## Both sides write scripts

Attackers script for the same reasons as you do. Python or PowerShell on a machine where nobody develops anything is worth a question. So is a script that downloads another one and runs it at once.

## Practice

Take a log file of your own computer, or invent one of twenty lines. Write a script that answers one question about it, for example "which program wrote the most lines?". Then check the answer by hand for one of the results.

## Check yourself

**A script builds the command "ping " + name from a list of host names. What is wrong?**

- [ ] Nothing, host names are safe
- [x] A name such as "x; rm file" could run a second command
- [ ] Ping is too slow

Text that becomes a part of a command can become a command. Pass the name as an argument in a list, and check that it looks like a host name.

**Your script skipped 200 lines that it couldn't read. What should it do?**

- [ ] Nothing, 200 are few
- [ ] Stop without a message
- [x] Say that it skipped 200 lines

The number may be fine, or it may hide the answer. Only the reader can decide that, so they have to know.

**Why start with a mode that only prints?**

- [x] You see mistakes before they touch anything
- [ ] It is faster
- [ ] Printing is safer for the terminal

A wrong filter that lists 5,000 accounts is embarrassing. The same filter that disables them is an incident.
