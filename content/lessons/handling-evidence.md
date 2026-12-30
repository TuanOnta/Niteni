---
title: Handling evidence
status: draft
animation: proof
sources:
  - name: "NIST SP 800-115: Technical guide to information security testing and assessment"
    url: https://doi.org/10.6028/NIST.SP.800-115
  - name: "RFC 3227: Guidelines for Evidence Collection and Archiving"
    url: https://www.rfc-editor.org/info/rfc3227
  - name: "EU: General Data Protection Regulation"
    url: https://eur-lex.europa.eu/eli/reg/2016/679/oj
---

A finding without proof is a claim. Proof with real customer data is a new problem. Between the two lies a good habit: collect enough to convince, and nothing beyond that.

## You will be able to

- Prove a weakness with as little data as possible
- Store evidence so that it doesn't become a leak
- Delete it, and be able to show that

## What convinces?

Somebody who wasn't there should understand it and be able to repeat it:

1. **What** did I do? The steps, the account, the address.
2. **When?** UTC, to the second.
3. **What came back?** The important part of the answer.
4. **How do I know** that it is what I think?

A picture alone is weak. It shows a window, but not how you got there. Text that can be copied is better for commands and answers. Best is both.

## As little as possible

| You want to show | Enough is | Too much |
| --- | --- | --- |
| Access to customer data | Number of rows, names of columns, one covered row | The table |
| A found password | Where it lies, its first two letters | The password |
| Access to a mailbox | The number of messages in the inbox | A letter |
| Rights of an administrator | The answer to "who am I?" | A new account |

Cover names **properly**. A blurred area can sometimes be calculated back, and a black bar in a document may only lie on top. Draw over it in the picture itself, and save it as a new one.

In Niteni, too, notes say where a secret is kept, and never the secret itself.

## Where does it live?

During the test, you carry the most dangerous collection that exists about this customer. So:

- Encrypted, also on the way
- Only those who work on it
- Never in a chat, a private cloud or a normal mail
- With a **hash** for important files, so that nobody can doubt them later
- One place. Whoever has five copies forgets the fourth

## If you see something you didn't look for

Private letters, a medical record, something forbidden. Close it. Don't copy it. Write down that you came across it, and tell the contact. For crimes, the rules of engagement say whom you call. You aren't the judge, and you aren't a collector.

## The end

Agree on a date by which everything is deleted: from laptops, servers, backups, chats, and the notes of the tools. Confirm it in writing. What the owner needs is in the report or was handed over. "We keep it for next year" is a sentence that later appears in the newspaper.

## What blue gets from it

Good evidence is also a present for blue: exact times, addresses and commands. With them, they can search their logs and build a rule. So hand over a list of steps as a file, not only a beautiful PDF.

## Practice

Take a picture of a harmless window on your computer that contains your name. Cover the name, save it, and try to get it back: by opening it in another program, or by looking at the clipboard. Then write the four points of a proof for this picture.

## Check yourself

**How do you prove access to a database with customers?**

- [x] With the number of rows, the column names and one covered example
- [ ] With a full export as a file
- [ ] With the sentence "we were in"

It convinces, and harms nobody. A full export would be a leak that you caused yourself.

**You find a password in a script. What goes into the report?**

- [ ] The full password, so that it is clear
- [x] Where it lies, what it opens, and its first two letters
- [ ] Nothing, that's too dangerous

The owner finds it at once. The report will be read by many people and lie in many places.

**The test is over. What happens with the evidence?**

- [ ] It stays on the laptop for the next test
- [ ] It goes into the team chat
- [x] It is deleted by the agreed date, and that is confirmed

What was useful is in the report. The rest is only a risk, for the customer and for you.
