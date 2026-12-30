---
title: Ransomware response
status: draft
attack:
  - T1486
  - T1490
  - T1489
  - T1657
animation: ransom
sources:
  - name: "CISA: StopRansomware guide"
    url: https://www.cisa.gov/stopransomware/ransomware-guide
  - name: "MITRE ATT&CK: Data Encrypted for Impact"
    url: https://attack.mitre.org/techniques/T1486/
  - name: "MITRE ATT&CK: Inhibit System Recovery"
    url: https://attack.mitre.org/techniques/T1490/
---

The message on the screen is the end of the attack and not its beginning. Whoever knows the days before it has several chances to stop it. Whoever has a backup out of reach has one more.

## You will be able to

- Recognise the steps before the encryption
- Do the right things in the first hour
- Decide about restoring and paying with a clear head

## The days before

1. **Entry:** a stolen password, phishing, or a device at the edge without an update.
2. **Rights:** the attacker looks for an administrator account.
3. **Copy:** data is stolen, to threaten with its publication.
4. **Backups:** everything that could help you is deleted.
5. **Encryption:** at night, at the weekend, everywhere at the same time.

Between the first and the last step lie hours or days, seldom weeks. Each step can be seen.

## What blue sees

- a sign-in from a new place to remote access
- tools for remote control that nobody ordered
- commands that delete shadow copies, the old versions Windows keeps
- a security tool that is switched off on many computers
- a large upload at night

The third one alone is a reason to wake people up. Hardly any normal work needs it.

## The first hour

1. **Disconnect** affected computers from the network. Turn one off only if you can't disconnect it, because its memory may hold keys.
2. **Protect the backups.** Disconnect them before you look at anything else.
3. **Stop shared access:** lock administrator accounts, close remote access.
4. **Talk on another channel.** The attacker may read your mail.
5. **Take a picture** of the message, and keep one encrypted file.
6. **Call for help:** the police, your insurer, a lawyer, a specialist.

Don't start restoring yet. If the way in is still open, you do everything twice.

## Pay?

This is a decision for the management, with a lawyer. The facts:

- Many who pay don't get everything back, and the tool is often slow.
- Nobody can check whether stolen data was really deleted.
- Paying may be illegal, if the group is under sanctions.
- It finances the next attack.

Before deciding, look at public projects that collect free decryption tools. For some old families, there is a way.

## Back to work

Start with what everything else needs: identity, network, DNS. If the attacker had the rights of a domain administrator, trust nothing in it. Build it new, change all passwords, and only then connect the rest. Restore into a clean network, check for the attacker's tools, and close the original way in.

The order of the systems should be written down before. In the crisis, everyone believes that theirs comes first.

## Before it happens

Three copies, on two kinds of storage, one of them **offline or unchangeable**. And test it: a backup that nobody ever restored is a hope.

## Practice

Find out about one system that is important to you: where is its backup, who could delete it, and when was it last restored? Then restore one file from it and measure the time.

## Check yourself

**What do you do with an infected computer first?**

- [ ] Format it
- [x] Disconnect it from the network and leave it on
- [ ] Pay the ransom

This stops the spreading and keeps the memory. Only if you can't disconnect it, turn it off.

**Which sign comes before the encryption?**

- [ ] A message with a countdown
- [ ] Files with strange endings
- [x] Commands that delete old versions and backups

The attacker removes your way back first. This is the last good moment to stop them.

**The backup is fine. Why don't you restore at once?**

- [x] The way in is still open, and they would come back
- [ ] Backups must rest for a day
- [ ] The police forbids it

Close the entrance and clean the identities first. Otherwise the new systems are encrypted next week.
