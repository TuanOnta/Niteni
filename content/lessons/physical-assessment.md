---
title: Physical assessment
status: draft
attack:
  - T1200
  - T1591.001
animation: physical
sources:
  - name: "NIST SP 800-116r1: Guidelines for the use of PIV credentials in facility access"
    url: https://doi.org/10.6028/NIST.SP.800-116r1
  - name: "MITRE ATT&CK: Hardware Additions"
    url: https://attack.mitre.org/techniques/T1200/
  - name: "CWE-1263: Improper Physical Access Control"
    url: https://cwe.mitre.org/data/definitions/1263.html
---

The best firewall is useless if somebody can carry the server out of the door. A test on site shows how a building works on an ordinary day, and usually it is surprisingly friendly.

## You will be able to

- Prepare a test on site so that nobody is in danger
- Look at the way from the street to the socket
- Suggest something that people will really do

## Safety first

People who meet a stranger at night can be frightened, and guards may be armed. So:

- **A letter** with two contacts, and the original signature
- The local police know about it, if you test outside of working hours
- No force, no damage, no climbing, no triggered fire alarm
- Never alone
- At the first "Who are you?", you try at most the agreed story. After the second question, you show the letter

If the building belongs to somebody else, the owner has to agree as well.

## The way from outside to inside

1. **Around the building:** what can be seen? Screens at the window, paper in the bin, badges at the lunch table.
2. **Doors:** which one is propped open, at which one is it polite to hold it?
3. **Reception:** what happens with visitors without an appointment? Does somebody fetch them?
4. **Inside:** is a person without a badge asked? Are there laptops and keys on empty desks?
5. **Sockets:** does a foreign laptop in the meeting room get a connection to the internal network?
6. **The rooms that matter:** servers, archive, building control.

Take pictures without people. Take nothing with you, except what was agreed.

## Badges

Many old badges only say a **number**, to anyone who asks nearby. Whoever knows the number can make a second one. Newer badges prove themselves with a calculation that can't be copied. You can find out which kind a building uses by looking at the type, without copying the badge of a real person. How copying works in detail is left out here.

## What red does

Comes in the morning with everybody else, with a ladder, a parcel or a cake. Then leaves something small: a device behind the printer that connects to the outside by radio. Two minutes are enough, and for the rest they are back at home.

## What blue sees

- a new device at a socket in a meeting room
- a badge that is used at two doors at the same time, or by somebody on holiday
- a door that is open for longer than thirty seconds
- on the camera, a person who follows closely behind another

The technical part is easy: a socket without a known device stays dead. The human part is one sentence.

## The sentence

"**Can I help you?**" It is friendly, everybody can say it, and it ends nearly every visit of this kind. Practise it, and praise people who ask, even if they ask the managing director. *Especially* then.

Signs that say "strictly forbidden" change little. A door that closes by itself and a reception that has time for visitors change a lot.

## Practice

Walk through a public building that you know, such as a library or your office, with open eyes. Take nothing, touch nothing. Write down three places where a stranger could stay for ten minutes without being asked.

## Check yourself

**What is the most effective measure against strangers in the building?**

- [ ] A higher fence
- [x] Employees who ask kindly, and get thanks for it
- [ ] More signs

They are everywhere, they know who belongs there, and they cost nothing. They only need the feeling that they are allowed to.

**A socket in the meeting room gives internal access to every laptop. What do you suggest?**

- [ ] Remove the meeting room
- [ ] Hide the socket
- [x] Only known devices get the internal network, all others only the internet

Guests can go on working, and a foreign device can't do anything. Nobody has to think of it.

**A guard asks for the second time who you are. What do you do in the test?**

- [x] Show the letter and name the contacts
- [ ] Tell a better story
- [ ] Leave quickly

Your question is answered, and it is a good answer. Everything else puts people in danger.
