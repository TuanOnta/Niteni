---
title: Phishing analysis
status: draft
attack:
  - T1566.002
  - T1566.001
  - T1598.003
animation: phish
sources:
  - name: "NCSC UK: phishing attacks"
    url: https://www.ncsc.gov.uk/guidance/phishing
  - name: "MITRE ATT&CK: Phishing"
    url: https://attack.mitre.org/techniques/T1566/
  - name: "RFC 5322: Internet Message Format"
    url: https://www.rfc-editor.org/info/rfc5322
---

Somebody reports a strange mail. In the next half hour you find out what it wants, who else got it, and who fell for it. The order matters more than clever tools.

## You will be able to

- Read a mail header from the bottom up
- Judge a link and an attachment without opening them
- Turn one report into a search through every mailbox

## What does it want?

- **A password:** a link to a copy of a sign-in page.
- **A click:** an attachment or a download that starts a program.
- **An answer:** no link at all, only a request. The lesson on business email compromise is about these.
- **A way around you:** a phone number to call, or a QR code that is opened on a private phone.

## The header, from the bottom up

Every server on the way adds a `Received` line **on top**. So the oldest line stands at the bottom. Trust only the lines that your own servers wrote. Everything below may be invented.

Then read:

- `From` and `Reply-To`: do answers go somewhere else?
- `Authentication-Results`: did SPF, DKIM and DMARC pass?
- The time: does it fit to the sender?

A mail that passes every check can still be phishing. The checks prove that it came from that domain. They don't say that the domain is honest.

## Read links from the right

In `portal.bank.signin-help.example.test`, the owner is `signin-help.example.test`. Everything to the left is decoration that the owner may choose freely.

Don't open the link on your own computer. Use a machine that is made for this. Be careful with public scan services too: they often show their results to everyone, and the link may contain the address of your colleague.

## Attachments

Calculate the hash and search for the *hash*. If you upload the file itself, its contents may become public, and the attacker may see that they were noticed. How to look inside safely is in the lesson on document malware.

## From one to everyone

1. Search all mailboxes for the sender, the domain, the subject and the hash.
2. Find out who clicked, in the logs of the proxy or DNS.
3. Find out who typed a password or started the file. These people come first: new password, sessions ended, computer checked.
4. Remove the mail everywhere and block the domain.
5. Answer the reporter.

## What red does

Attackers register a domain, copy a page, and wait some days so that the domain isn't brand new. They often use well known services to host the page, because nobody blocks those.

## What blue sees

A young domain, many mails with the same link within minutes, a sign-in from a new place shortly after a click, a new rule in a mailbox. The best sensor is still a person who reports it within five minutes.

## Practice

Open the full header of a harmless newsletter in your own mailbox. Find the first server that handled it, the results of SPF, DKIM and DMARC, and the real owner of one link in it.

## Check yourself

**SPF, DKIM and DMARC all passed. What do you know?**

- [ ] The mail is harmless
- [x] It really came from the domain that it shows
- [ ] The sender is a customer

Attackers set up these checks for their own domains. The next question is whether you trust this domain.

**Whom do you take care of first?**

- [ ] The person who reported it
- [ ] Everyone who received it
- [x] The people who typed their password

There, someone may be signed in already. The others can wait for ten minutes.

**Why search for the hash of an attachment and not upload the file?**

- [x] The file may contain private data, and the attacker may be watching
- [ ] A hash finds more viruses
- [ ] Uploading is forbidden everywhere

A file made only for you tells its author that you found it. The hash tells almost nothing to others.
