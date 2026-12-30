---
title: VPN and edge devices
status: draft
attack:
  - T1133
  - T1190
  - T1078
animation: edge
sources:
  - name: "MITRE ATT&CK: External Remote Services"
    url: https://attack.mitre.org/techniques/T1133/
  - name: "CISA: known exploited vulnerabilities"
    url: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  - name: "NIST SP 800-207: Zero trust architecture"
    url: https://doi.org/10.6028/NIST.SP.800-207
---

VPN gateways, firewalls, mail gateways: they stand at the border to protect the rest. In recent years, they have become the most popular way in. The guard is often the least guarded.

## You will be able to

- Explain why devices at the edge are so attractive
- Test them without knocking them over
- React correctly when a hole becomes known

## Why just these?

- They **have to be reachable** from everywhere.
- They are closed boxes. **No protection for endpoints** runs on them, and few people know what is normal inside.
- They stand with one leg in the internal network and know passwords, keys and sessions.
- An update means an interruption for everybody. So it waits until next month.

Attackers compare the repaired version with the old one and find the hole within days. The list of actively exploited weaknesses by the American authority CISA contains many of these devices.

## What to test

1. **Is it known?** Every device at the edge, with version and owner. Also the one that was only for the pandemic.
2. **How old?** Compare the version with the maker's page. This needs no attack.
3. **Who can reach the administration?** The page for administrators doesn't belong on the internet.
4. **Second factor?** For all, also for the emergency account and for the supplier.
5. **How far does it lead?** Sign in with a normal test account, and see what you can reach. Often it is everything.
6. **Would you see it?** Does the log leave the device, and does somebody look at it?

Don't try known holes on a running device. It can fail, and then 500 people can't work. The version number is proof enough.

## When a hole becomes known

The order is important:

1. **Is it already being used?** Then act today, and not on patch day.
2. **Save first**, if possible: logs, configuration, a copy.
3. **Update.**
4. **Search for traces.** An update closes the door. It doesn't throw out who is already in the house.
5. **Change** everything the device knew: passwords, keys, certificates. End all sessions.

Steps four and five are often forgotten. Then the attacker comes back after weeks, with a valid account.

## Smaller doors

Move away from "one device lets you into the whole network". Newer solutions check person and computer for each application, and open only this one. Even without a new product, you can limit where a VPN connection may lead.

## What red does

Looks for the version from outside, waits for the next hole, or signs in with a stolen password, because that is quieter. Then leaves something on the device, because nobody looks there.

## What blue sees

- a sign-in of an account that never uses VPN
- the **device itself** signs in to other systems
- a change in the settings without a ticket
- a log that suddenly has fewer lines

## Practice

Find out what stands at the edge of your home network: the router. Which version does it have, when did it last get an update, and can its settings be reached from the internet? Turn that off if it is on.

## Check yourself

**A hole in your VPN device was used for a week before you installed the update. Is it over?**

- [ ] Yes, the hole is closed
- [x] No, look for traces and change everything the device knew
- [ ] Yes, after a restart

The update helps against the next visitor. The first one may already have an account and a hidden way back.

**How do you show in a test that a device has a known hole?**

- [ ] By using it
- [ ] By asking everyone to stop working
- [x] By its version, compared with the notes of the maker

That is proof enough and breaks nothing. A device at the edge that fails stops the whole company.

**The VPN device signs in to a file server. Why is that strange?**

- [x] Devices carry the connections of people, and have no business there themselves
- [ ] It has no keyboard
- [ ] File servers are always closed

If it acts by itself, someone probably sits on it. This is one of the best signs that there is.
