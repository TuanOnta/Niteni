---
title: Medical device security
status: draft
animation: medical
sources:
  - name: "FDA: cybersecurity in medical devices"
    url: https://www.fda.gov/medical-devices/digital-health-center-excellence/cybersecurity
  - name: "NIST SP 1800-8: Securing wireless infusion pumps in healthcare delivery organizations"
    url: https://doi.org/10.6028/NIST.SP.1800-8
  - name: "NIST SP 800-82r3: Guide to operational technology (OT) security"
    url: https://doi.org/10.6028/NIST.SP.800-82r3
---

In a hospital, security has another first question. Not "is it safe from attackers?" but "is the patient safe?". Often both lead to the same answer. When they don't, the patient wins.

## You will be able to

- Explain why medical devices often can't be updated
- Protect a device without changing it
- Plan treatment for the day without computers

## Why it is difficult

- **Approval.** A device is tested and approved as a whole. The hospital may not simply change its software.
- **Life.** A scanner costs a million and runs for fifteen years. Its operating system was supported for ten.
- **Always in use.** There is no quiet night in an intensive care ward.
- **Many owners.** The ward uses it, the technicians maintain it, IT gives it a network, the maker has remote access. Who is responsible?

## What really happens

Attacks on single patients are mostly found in films. In real life, **extortion hits the whole hospital**. Files, laboratory and operating plan are gone, ambulances drive on to the next town. The devices themselves often still work, but nobody gets their pictures.

So the most important protection for patients is a hospital that can go on **without its network** for some days.

## Protect it without touching it

1. **Know it.** A list with place, purpose, software, contact and end of support.
2. **Its own zone.** The pump talks to the server for pumps, and to nobody else.
3. **Remote access** for the maker only when someone opens it.
4. **Watch quietly.** Don't scan actively, because devices may react badly.
5. **Ask before buying:** how long are there updates, which parts are inside, whom do we call?

In the United States, makers of connected devices must by now show a plan for weaknesses and a list of the software inside (SBOM) before a new device is approved. Ask for it in other countries as well.

## The special case: access in an emergency

A doctor must reach a patient's data at three in the morning, even if the computer says no. So there is a way to "break the glass": access is given at once, and somebody looks at it the next day. Never build a lock that costs a life. Build one that **asks questions afterwards**.

## When there is a weakness

Ask four questions together, with technicians, doctors and IT:

- Could it harm a patient, and how?
- Can the way to it be closed?
- What happens if we turn it off?
- Is there a replacement?

A theoretical weakness in a pump is no reason to take it away from a patient.

## What blue sees

A device that suddenly searches for others. A picture server that sends data to the internet. The account of the maker, signed in without an order.

## Practice

Imagine a ward without computers for 24 hours. Write down five things that it needs on paper or by phone, for example a list of allergies. For each, note who prints it, and how often.

## Check yourself

**A scanner has an old system without updates. What do you do?**

- [ ] Install a new system yourself
- [x] Put it into a zone of its own, and ask the maker for a plan
- [ ] Turn it off

You may not change an approved device yourself. The zone lowers the risk, and the patients still get their pictures.

**What do most attacks on hospitals want?**

- [ ] To change the dose of one patient
- [ ] To watch operations
- [x] Money, by stopping the whole hospital

Being able to work without the network protects patients best, together with good backups.

**A doctor needs data in an emergency, but has no right to see it. What should the system do?**

- [x] Give access at once, write it down, and have it checked later
- [ ] Refuse
- [ ] Ask the data protection officer by mail

Here, a delay can kill. Misuse is found the next day in the log.
