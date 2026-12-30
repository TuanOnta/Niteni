---
title: Serverless
status: draft
attack:
  - T1648
  - T1546
  - T1190
animation: serverless
sources:
  - name: "OWASP: Serverless FaaS Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Serverless_FaaS_Security_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Serverless Execution"
    url: https://attack.mitre.org/techniques/T1648/
---

"Serverless" only means that the servers belong to someone else. You write a function, and the platform runs it when something happens. Patches disappear from your list. Rights and inputs don't.

## You will be able to

- Explain events, functions and roles
- Say which risks go away and which stay
- Limit what a function can do

## What changes

There is no server to patch, no port to close and no place to hide for months. A function starts, works for some milliseconds and disappears. The platform cares for the system below.

What stays is yours: **the code, its packages, its rights, its settings and its inputs.**

## Everything is an event

Functions are started by requests, files, messages, timers and changes in a database. Each of these is input from somewhere. A file name, a header of a mail or a field in a message can contain an attack just as a web form can. People forget this, because "it only comes from our own storage". But who puts files there?

## The role decides

A function that makes small pictures needs to read one folder and write another. In practice, one role with wide rights is often shared by fifty functions. Then a mistake in the smallest one opens everything.

So: **one role for each function**, with exactly what it needs. It is more work once and saves the most.

## Things that surprise

- **Memory between calls.** Platforms use the same environment again. Data from one user can still be in `/tmp` for the next.
- **Secrets in environment variables** can be read by whoever gets the function to print them.
- **Endless loops cost money.** A function that writes a file that starts the function again can cause a bill of thousands overnight. Set limits.
- **Forgotten versions** with old mistakes can often still be called.
- **Public function addresses** without any sign-in.

## What red does

Looks for functions that anyone may call, and for one with a powerful role. With enough rights, attackers create functions of their own: one that starts at each new user and adds a key is a quiet way to stay.

## What blue sees

New functions, changed code outside of the build pipeline, a function that uses rights it never used before, a function that suddenly runs much longer or talks to a new address. Every function writes logs, so make sure that they are kept, and that they contain a number that follows a request through all of them.

## Practice

Choose a small task, such as "send a mail when a file arrives". Write down the event, the function and the three rights that it needs. Then compare with an example from the internet. How many rights does that one ask for?

## Check yourself

**What does the platform no longer do for you in serverless?**

- [ ] Patch the operating system
- [x] Check your code, its packages and its rights
- [ ] Start the function

The shared responsibility moves, but it doesn't vanish. What you write and allow is still yours.

**Fifty functions share one role. What is the danger?**

- [ ] They become slower
- [ ] They can't run at the same time
- [x] A mistake in one of them opens what all of them may do

The rights of the weakest function are the rights of the attacker.

**Why must the content of an event be checked?**

- [x] It can come from a stranger, even if your own storage sends it
- [ ] Events are always broken
- [ ] The platform demands it

The storage only reports the name of a file. Someone else chose this name.
