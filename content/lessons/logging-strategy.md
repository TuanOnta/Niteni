---
title: Logging strategy
status: draft
attack:
  - T1685
  - T1685.005
  - T1070
animation: logplan
sources:
  - name: "NIST SP 800-92r1-ipd: Cybersecurity Log Management Planning Guide"
    url: https://doi.org/10.6028/NIST.SP.800-92r1.ipd
  - name: "OWASP: Logging cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Disable or Modify Tools"
    url: https://attack.mitre.org/techniques/T1685/
---

Nobody can keep every log. A strategy starts with the questions you must be able to answer on a bad day, and works backwards to the logs that answer them.

## You will be able to

- Choose log sources from questions, not from what is easy
- Set how long to keep each one, with a reason
- Notice when a log goes silent

## Start with questions

| Question | Log that answers it |
| --- | --- |
| Who signed in, and from where? | Identity provider, VPN, domain controllers |
| Which program ran, and what started it? | Endpoints, with the full command line |
| Who talked to whom? | Firewall, DNS, proxy |
| Who changed what? | Audit logs of the cloud and of important applications |
| Who read which data? | File servers, databases, storage |

If you have to start small, take sign-ins, processes on endpoints and changes by administrators. Most investigations begin with one of them.

## What a good line contains

Time with its time zone, who, what, on which thing, from where, and whether it worked. "Error in module 7" helps nobody. All clocks have to agree, or you will put events in the wrong order.

Some things never belong into a log: passwords, session keys, full card numbers. A log is read by many people and copied to many places.

## How long?

Break-ins are often found weeks or months later. A common start is three months that can be searched at once, and a year in a cheaper archive. Laws, contracts and privacy may ask for more, or for less. Write the reason next to each number, because someone will want to save money there.

## What red does

Attackers turn logging off, clear it, or work on a system that never had any. Some flood it with noise. The most careful ones do nothing special at all, because they know that nobody looks.

## What blue sees

Clearing a log leaves a trace of its own: Windows writes event 1102 when the security log is cleared. A source that sends half as many lines as yesterday is suspicious too. So watch the logs themselves:

1. Send lines away from the machine at once.
2. Keep the store out of reach of the administrators of those machines.
3. Report every source that goes silent.

## Test it

Take a test that blue missed. Was the event written at all? Did it arrive in the store? Could someone find it? The first "no" tells you what to repair.

## Practice

Write down five questions that you would have during an incident. For each, name the log that answers it, whether you have it, and how far back it goes. Then check one of them for real: find your own sign-in from last week.

## Check yourself

**A server hasn't sent any logs since yesterday. What does that mean?**

- [ ] Nothing happened there
- [x] You can't see what happens there, so someone has to look now
- [ ] It is only a problem for the next audit

Either something broke or someone turned it off. In both cases you are blind in that place.

**Where does a good logging plan begin?**

- [ ] With the systems that are easy to connect
- [ ] With the logs that cost the least
- [x] With the questions you must be able to answer

Easy logs fill the store and leave the important questions open. A question tells you which log is worth its price.

**Why should a line leave the machine immediately?**

- [x] Whoever controls the machine can change or delete what is stored on it
- [ ] The disk would be full otherwise
- [ ] The line is encrypted on the way

An attacker with administrator rights owns the local log. The copy elsewhere is the one you can trust.
