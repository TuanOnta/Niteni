---
title: Cloud storage and encryption
status: draft
attack:
  - T1530
  - T1619
  - T1537
animation: bucket
sources:
  - name: "MITRE ATT&CK: Data from Cloud Storage"
    url: https://attack.mitre.org/techniques/T1530/
  - name: "OWASP: Cryptographic Storage cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
  - name: "OWASP: Secure Cloud Architecture cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html
---

More data has leaked from open storage than through clever attacks. Nobody broke in. The door was open, and someone read the sign.

## You will be able to

- Name the settings that make storage public
- Explain what encryption in the cloud protects against
- Share a file without opening the bucket

## Buckets and doors

Object storage keeps files in **buckets**. Each has a name that exists only once in the world, so anyone can try names. Who may read is decided in several places: the policy of the bucket, the rights of each file, the rights of the user, and a setting for the whole account.

With so many places, nobody can be sure by looking at one of them. That is why every large cloud has a main switch, **block public access**. Turn it on for the whole account. For the rare public file, such as pictures of a website, use a separate account or a content delivery network in front.

## What encryption does, and doesn't

Clouds encrypt everything on their disks. That protects against a stolen disk in the data centre. It does *not* protect against someone with your key, because for them the cloud decrypts politely.

It becomes more interesting with **your own key** in the key service:

- Reading a file now needs two rights: on the file *and* on the key.
- Each use of the key stands in a log.
- Without the key, a copy of the data is worthless.

## Sharing safely

- **A signed link** opens one file for a limited time.
- **A role for the partner** is right for regular exchange.
- Never send access keys.

## Not only reading

Attackers also delete, or encrypt and demand money. Turn on **versions**, so that an old state comes back. For backups, use a lock that doesn't allow deleting before a certain date, not even for administrators. Look at the rules that delete old files by themselves too. A changed rule can empty a bucket quietly.

## What blue sees

By default, reading single files often isn't logged, because it costs money. Turn it on for the buckets that matter. Then look for anonymous reads, for one identity that lists many buckets, and for copies to an account that isn't yours.

## Practice

List the storage of a cloud account of yours, or of a drive you share. For each folder: who can read it, how do you know, and when did you last look? Find one link of the kind "anyone with the link" and end it.

## Check yourself

**The disks are encrypted by the cloud. A key of an administrator is stolen. Does the encryption help?**

- [ ] Yes, the files stay unreadable
- [x] No, the cloud decrypts for everyone with the right to read
- [ ] Only for large files

It protects against stolen disks. Against stolen identities you need tight rights and a separate right for the key.

**You want to give a customer one file. What is best?**

- [x] A signed link that ends tomorrow
- [ ] Make the bucket public for a day
- [ ] Send them an access key

It opens exactly one file and closes by itself.

**How do you protect backups in cloud storage from an attacker with administrator rights?**

- [ ] With a secret name
- [ ] With more copies in the same account
- [x] With a lock against deleting, and a copy in another account

Names leak, and an administrator can delete all copies in the account. A lock holds even against them.
