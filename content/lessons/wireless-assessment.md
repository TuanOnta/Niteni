---
title: Wireless assessment
status: draft
attack:
  - T1669
  - T1040
  - T1557.004
animation: wifi
sources:
  - name: "NIST SP 800-153: Guidelines for securing Wireless Local Area Networks (WLANs)"
    url: https://doi.org/10.6028/NIST.SP.800-153
  - name: "Wi-Fi Alliance: security"
    url: https://www.wi-fi.org/security
  - name: "MITRE ATT&CK: Wi-Fi Networks"
    url: https://attack.mitre.org/techniques/T1669/
---

A cable ends at the wall. Radio doesn't. Whoever tests a wireless network stands in the car park and asks: what can somebody do from here, without ever entering the building?

## You will be able to

- Work only with networks that belong to you
- Look at the five usual weak points
- Say which kind of protection fits which place

## Stay with your own

The air is full of foreign networks. Before you begin, make a list of your own with the owner: names, addresses of the access points, places. **Everything else is taboo**, also "just looking inside". Never disturb connections of others. In many countries, disturbing radio is forbidden, even in your own building.

Listening to the names is harmless. For more than that, you need the paper.

## Five points

1. **How are people signed in?** One password for everybody, or one per person?
2. **How strong is the shared password?** With WPA2, somebody who has recorded a sign-in can guess at home, as with stolen hashes. Length helps. WPA3 prevents this kind of guessing.
3. **Do devices check whom they talk to?** In company networks with names or certificates, the device has to check the certificate of the other side. If it doesn't, it also tells its secret to a false access point.
4. **Where do guests get to?** Only to the internet, or also to the printer and the camera?
5. **What is there that nobody ordered?** Small routers, phones as hotspots, devices with an open network for their setup.

You can check number three and four with your own laptop and phone. For a false access point, use your own test device as the victim, in a shielded place, and never the devices of employees.

## Which protection where?

| Place | Fits |
| --- | --- |
| Home | WPA3, or WPA2 with a long password |
| Company | Certificates for each device (WPA2 or WPA3 Enterprise) |
| Guests | A network of its own, only to the internet, separated from each other |
| Devices without a screen | A network of its own, with one key per device if possible |

Hiding the name of a network protects nothing. The devices themselves call for it, everywhere they go.

## What red does

Some attackers don't come to you. They take over a computer in the **house next door**, and use its radio. The distance is no protection any more. A wireless network without a second factor is then a door to the street, for the whole world.

## What blue sees

- an access point with your name and a foreign address
- the same device in the network at two places at once
- a guest that asks for internal addresses
- a device that is signed in at night in an empty building

Good access points report unknown neighbours. Turn it on, and decide who looks at it. Walk through the building with a phone twice a year. It finds the small router under the desk.

## Practice

Look at the settings of your own wireless network: which method, how long is the password, who knows it, is there a guest network? Then walk around the house with your phone, and find out where the signal ends.

## Check yourself

**You see a foreign network without encryption. What do you do?**

- [ ] Look inside, it's open
- [ ] Tell your friends about it
- [x] Leave it alone, it isn't on the list

Open isn't the same as allowed. In many countries, using it without permission is a crime.

**Why is a shared password bad for a company?**

- [x] When someone leaves, you would have to change it on every device
- [ ] It is always too short
- [ ] It makes the connection slower

So it is never changed, and former employees can still get in from the car park. With one key per person, you end a single one.

**What does hiding the network name achieve?**

- [ ] It stops attackers
- [x] Nothing, because the devices call out the name themselves
- [ ] It saves energy

The name can be heard all the time. Use good encryption instead.
