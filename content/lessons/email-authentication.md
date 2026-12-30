---
title: Email authentication
status: draft
attack:
  - T1684.002
  - T1566
animation: mailauth
sources:
  - name: "RFC 7208: Sender Policy Framework (SPF) for Authorizing Use of Domains in Email, Version 1"
    url: https://www.rfc-editor.org/info/rfc7208
  - name: "RFC 6376: DomainKeys Identified Mail (DKIM) Signatures"
    url: https://www.rfc-editor.org/info/rfc6376
  - name: "RFC 9989: Domain-Based Message Authentication, Reporting, and Conformance (DMARC)"
    url: https://www.rfc-editor.org/info/rfc9989
  - name: dmarc.org
    url: https://dmarc.org/
---

Mail was built without any proof of who sent it. Three small records in DNS repair that, if you finish the job.

## You will be able to

- Explain what SPF, DKIM and DMARC each check
- Read a DMARC record and a report
- Move a domain to "reject" without losing mail

## Two senders in every mail

A letter has a sender on the envelope and another one on the paper inside. So does a mail. The **envelope** address is for the servers. The **From** line is what people see. Without extra checks, both can be invented.

## Three checks

**SPF** is a list of servers that may send for a domain. The receiver looks at the envelope address and at the server that knocked. SPF breaks when a mail is forwarded, because the new server isn't on the list.

**DKIM** is a signature. The sending server signs the mail with a private key, and the public key stands in DNS. A valid signature shows that the mail wasn't changed on the way. It survives forwarding.

**DMARC** ties both to what people see. At least one of the two has to pass *for the domain in the From line*. It also tells the receiver what to do if none does, and asks for reports:

`v=DMARC1; p=reject; rua=mailto:dmarc@example.test`

The policy `p` can be `none` (only report), `quarantine` (spam folder) or `reject` (don't accept).

## Getting to reject

Most domains stop at `p=none`, which protects nobody. The way further takes some weeks:

1. Publish `p=none` with an address for reports.
2. Read who sends in your name. There is always a forgotten shop system or newsletter service.
3. Give each real sender a DKIM key or a place in SPF.
4. Go to `quarantine`, then to `reject`.
5. Set domains that never send mail to `reject` at once.

## What red does

Looks for domains without a policy and sends in their name. If yours is protected, attackers register one that looks alike, such as `examp1e.test`, with perfect SPF and DKIM. Or they send from a real account that they took over. All three checks then pass, and the mail is still a trap.

## What blue sees

In the headers of a mail, the line `Authentication-Results` shows what the receiver found. In the reports you see every server that used your domain. A pass means "this really came from that domain". It never means "this is safe".

## Practice

Look up the DMARC record of three companies you know with `nslookup -type=TXT _dmarc.example.com`. Which of them only watch? Then open the headers of a mail in your own inbox and find the three results.

## Check yourself

**A mail passes SPF for mailer.example, but the From line says ceo@example.test. What does DMARC say?**

- [ ] Pass, because SPF passed
- [x] Fail, unless DKIM passed for example.test
- [ ] DMARC doesn't look at SPF

The passed domain has to belong to the one that people see. That link is the whole point of DMARC.

**A company has p=none for two years. What does it gain?**

- [x] Reports, and no protection
- [ ] Full protection
- [ ] Faster delivery

With "none", receivers deliver forged mail as before. It is only the first step.

**A mail passes all three checks. What do you know?**

- [ ] The content is harmless
- [ ] The sender is who you think
- [x] It was sent by a server that may speak for that domain

The domain may be a lookalike, or the account may be stolen. Look at the name of the domain and at what the mail wants.
