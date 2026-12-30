---
title: Business email compromise
status: draft
attack:
  - T1657
  - T1114.003
  - T1564.008
  - T1534
  - T1684.001
animation: bec
sources:
  - name: "FBI: Internet Crime Complaint Center"
    url: https://www.ic3.gov/
  - name: "MITRE ATT&CK: Financial Theft"
    url: https://attack.mitre.org/techniques/T1657/
  - name: "MITRE ATT&CK: Email Forwarding Rule"
    url: https://attack.mitre.org/techniques/T1114/003/
---

No malware, no link, no attachment. Only a polite mail that asks for a payment. This simple fraud costs companies more money than most kinds of malware.

## You will be able to

- Explain why filters rarely stop it
- Find the traces in a mailbox
- Build a payment process that holds

## How it works

There are two ways to begin. The attacker **imitates** someone, with a similar domain or only a similar name. Or they **take over** a real mailbox with a stolen password. The second is much harder to see, because the mail is real in every technical way.

Then comes patience. They read for days or weeks: who approves payments, how people write, when a large invoice is due. At the right moment, they answer in an existing conversation.

## The usual stories

- A supplier has "a new bank account".
- The managing director needs a quiet, urgent transfer.
- An employee wants the next salary paid to another account.
- A lawyer calls about a secret purchase.

All of them use the same three levers: **authority, hurry and secrecy**.

## What red does

After getting into a mailbox, attackers add a rule that forwards mails with words such as "invoice" to the outside, or hides the answers in a folder like "RSS feeds". The owner notices nothing. They also use this mailbox to write to its contacts, who trust it.

## What blue sees

- a sign-in from a new country or a new kind of device
- a new rule that forwards, moves or deletes mails
- an answer address that differs from the sender in one letter
- a new domain that looks like yours
- a changed bank account of a supplier, shortly before a payment

Forbid automatic forwarding to the outside for everyone. Few people need it, and attackers love it.

## The process is the defence

1. **Call back.** Every change of bank details is confirmed by phone, with a number that you already had. Never use the number from the mail.
2. **Two people.** One prepares a payment, another one releases it.
3. **No exceptions for bosses.** The managing director says publicly: "I will never ask you to skip this".

These rules cost a few minutes. They also hold against a perfect mail and against a cloned voice.

## When the money is gone

Hours count. Call your bank at once and ask them to stop or recall the transfer. Report it to the police, and in the United States to the Internet Crime Complaint Center. Keep the mails with their headers. Then look into the mailbox: who else got such a mail?

## Practice

Look at the rules in your own mailbox, and at the list of devices and apps that may read it. Then write three sentences that a colleague could use to politely refuse an urgent payment.

## Check yourself

**A mail from the real address of a supplier names a new bank account. What do you do?**

- [ ] Pay, because the address is right
- [ ] Answer the mail and ask whether it is true
- [x] Call the number that stands in the contract

The mailbox itself may be taken over. Then the attacker answers your question too.

**Why do attackers add a rule to the mailbox?**

- [x] So that the owner doesn't see the answers
- [ ] To save space
- [ ] To make the mailbox faster

The fraud works only as long as nobody notices the second conversation. That makes new rules a very good thing to watch.

**The transfer was made two hours ago. What comes first?**

- [ ] Find out who made the mistake
- [x] Call the bank and ask for a recall
- [ ] Change all passwords

The money moves on quickly, and only the bank can stop it. Everything else is important too, but not in the first minute.
