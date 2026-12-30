---
title: Wi-Fi security
status: draft
attack:
  - T1557.004
  - T1669
  - T1040
animation: eviltwin
sources:
  - name: "NIST SP 800-153: Guidelines for securing Wireless Local Area Networks (WLANs)"
    url: https://doi.org/10.6028/NIST.SP.800-153
  - name: "MITRE ATT&CK: Evil Twin"
    url: https://attack.mitre.org/techniques/T1557/004/
  - name: "Wi-Fi Alliance: security"
    url: https://www.wi-fi.org/security
---

Wi-Fi goes through walls. Everyone in the car park can take part in the conversation, so the network has to prove itself as much as the visitor.

## You will be able to

- Tell the generations of Wi-Fi protection apart
- Explain why a network name proves nothing
- Choose the right setup for a home, an office and guests

## From WEP to WPA3

| Name | Year | State |
| --- | --- | --- |
| WEP | 1997 | Broken in minutes. Never use it |
| WPA | 2003 | A quick repair of WEP. Retired |
| WPA2 | 2004 | Still common. As good as its password |
| WPA3 | 2018 | Today's choice |

With **WPA2-Personal**, everyone shares one password. Whoever records the moment when a device joins can try passwords at home, as fast as their computer allows. A long random password makes that hopeless, a pet's name doesn't.

**WPA3-Personal** changes the greeting, so every guess needs a new conversation with the network. Recording once is no longer enough.

In **Enterprise** mode there is no shared password. Each person or device signs in with its own account or certificate. When someone leaves the company, one account ends, and nobody has to change the password of the whole building.

## Names prove nothing

Any device can call its network "Office". A laptop that looks for that name will happily join. This copy is called an **evil twin**. The defence is to let the device check the certificate of the network, and to refuse when it doesn't fit. Set this on company devices centrally, so that nobody has to decide it at the airport.

## Guests, things and distance

Guests get a network that only reaches the internet and where devices can't see each other. Televisions, lamps and cameras get another. A hidden network name protects nothing: devices call it out loud when they look for it.

## What red does

Records the greeting and guesses the password at home, sets up an evil twin, or simply sends messages that throw devices off the network so that they join again. Protected management frames, required in WPA3, stop the last one.

## What blue sees

A new sender with a known name, many devices that are thrown off at once, a device in the office network that never belonged to anyone. Good access points find unknown senders by themselves. Someone has to read the message.

## Practice

Look at the settings of your own Wi-Fi. Which protection does it use? Is WPS on? Is there a guest network, and can its devices see the others? Change one thing that you would not accept in a company.

## Check yourself

**Why is a long random password so important with WPA2-Personal?**

- [ ] It makes the signal stronger
- [x] An attacker can record one greeting and then guess at home, without limit
- [ ] Short passwords are not accepted

Nobody sees or slows down these guesses. Only the length of the password helps.

**Your phone joins "CoffeeShop" by itself. What does it know about this network?**

- [x] Only that the name is the same as last time
- [ ] That it belongs to the same shop
- [ ] That nobody listens

A name is only a name. Remove old networks from the list, and treat every public one as hostile.

**What is the main gain of WPA2 or WPA3 Enterprise?**

- [ ] A longer range
- [ ] No encryption is needed
- [x] Each person has their own access, which can be taken back

With a shared password, one person who leaves means a new password for everyone, so it never happens.
