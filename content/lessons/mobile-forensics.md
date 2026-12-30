---
title: Mobile forensics
status: draft
animation: phonef
sources:
  - name: "NIST SP 800-101r1: Guidelines on mobile device forensics"
    url: https://doi.org/10.6028/NIST.SP.800-101r1
  - name: Apple Platform Security
    url: https://support.apple.com/guide/security/welcome/web
  - name: "Android: security overview"
    url: https://source.android.com/docs/security/overview
---

A phone knows where someone was, whom they love and what they fear. It is the richest source of evidence there is, and the one that deserves the most respect.

## You will be able to

- Keep a phone in a state in which it can be examined
- Explain why "locked" can mean two things
- Name the limits, technical and legal

## The first five minutes

1. **Don't let it lock or restart.** If it is open, keep it open, if you are allowed to.
2. **Cut its connections.** Someone may delete it from afar. Use flight mode, and check that Wi-Fi and Bluetooth are off too. Or put it into a bag that lets no waves through.
3. **Keep it charged.** In such a bag, a phone searches for a network and empties its battery quickly.
4. **Write down what you see:** time on the screen, state, messages, damage.

## Two kinds of locked

Modern phones encrypt every file. The keys depend on the code of the owner.

- **Before the first unlock** after a start, nearly everything is closed. Even special tools find little.
- **After the first unlock**, many keys stay in memory, although the screen is locked. Much more can be reached.

That is why a restart can cost you the case. Newer phones also restart by themselves after some days without use.

## Ways to the data

| Way | Gives | Changes |
| --- | --- | --- |
| Look and take photos of the screen | What the owner sees | A little |
| Export or backup by the system | Many apps, not all | A little |
| Copy of the file system | Nearly everything, also deleted rows | Needs special access |
| Memory chip taken out | Encrypted noise on modern phones | Destroys the phone |

Don't forget the other places: backups, the watch, the car, and the mobile company.

## Inside the apps

Most apps keep their data in small databases called SQLite. A deleted message often only marks its row as free, and the text stays until the database tidies up.

## Limits you must respect

- **Consent or an order.** A phone belongs to a person, even if the company paid for it. Agree in advance, in writing, what may be looked at on work phones.
- **Only the question.** If it is about one chat on one day, don't read the rest. Each message also belongs to someone who was never asked.

## If you worry about your own phone

An empty battery proves nothing. Look at the apps with special rights, and at the devices that are signed in to your account. If a violent partner might be behind it, get advice from a support centre **before** you remove anything, because the other person may notice.

This lesson doesn't explain how to break the lock of a phone. It is a matter for authorities and special laboratories, with an order.

## Practice

Look through your own phone: which apps may read your place, your microphone and your messages? Take one right away. Then check in your account which devices are signed in, and find out what your last backup contains.

## Check yourself

**A phone is on and locked, and its owner used it this morning. What do you do?**

- [ ] Turn it off to save the battery
- [x] Leave it on, charge it and cut its connections
- [ ] Try some codes

After the first unlock of the day, more can be read than after a restart. Wrong codes may even delete everything.

**Why does the phone go into a bag that lets no waves through?**

- [x] So that nobody can delete it from afar
- [ ] To protect it from dust
- [ ] So that it doesn't disturb others

A command to delete travels over any network. Remember to charge it, because it will search for one all the time.

**The company bought the phone. May you read all messages on it?**

- [ ] Yes, it belongs to the company
- [ ] Yes, if you are an administrator
- [x] Not without a rule or a legal reason, and then only what the question needs

The device belongs to the company, and the private life in it to a person. Ask a lawyer first.
