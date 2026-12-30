---
title: Network access control
status: draft
attack:
  - T1200
  - T1669
animation: nac
sources:
  - name: "NIST SP 800-207: Zero trust architecture"
    url: https://doi.org/10.6028/NIST.SP.800-207
  - name: "MITRE ATT&CK: Hardware Additions"
    url: https://attack.mitre.org/techniques/T1200/
---

A network socket in a meeting room is a door. Network access control asks who stands in front of it before it opens.

## You will be able to

- Explain how 802.1X decides about a device
- Say why a list of hardware addresses isn't enough
- Plan what happens to devices that can't answer

## Three parties and one question

The standard is called **802.1X**. The device that wants in is the *supplicant*. The switch or access point is the *authenticator*: it opens the door, but doesn't decide. The decision comes from an authentication server, usually with the **RADIUS** protocol.

Until the answer is yes, the port passes nothing except the question and its answer. The answer can be a password, but a **certificate** on the device is better: nobody can type it into a fake network by mistake.

## The decision can be more than yes or no

The server can also choose the network. An accountant's laptop lands in the office network, a camera in the camera network, a visitor in a network that only reaches the internet. It can check the state of the device too: is the disk encrypted, are updates installed, does the security agent run?

## Devices that can't answer

Printers, cameras and door controllers often can't do 802.1X. The usual way out is to allow them by their hardware address (MAC). That address is printed on the back of the device, and anyone can set it on a laptop in a second. So treat it as a name, not as proof:

- put these devices into their own networks, with only the connections they need
- watch whether a "printer" suddenly behaves like a computer
- raise an alert when one address appears at two sockets

## What red does

Looks for the forgotten socket: in the reception, behind the television, under a desk. A small computer behind a printer can stay for months. With permission, testers do exactly this, because it is often easier than any attack from the internet.

## What blue sees

A device that appears for the first time, a socket that goes down and up again within seconds, a camera that opens connections to a file server. Without access control you may still see these, but only after they happened.

Start in a mode that only watches. Otherwise the first day of access control is the day on which the warehouse stops.

## Practice

Walk through your home or office and list everything that is connected by cable or Wi-Fi. For each, decide: could it show a certificate? What should it be able to reach? You now have the plan that most projects start without.

## Check yourself

**Why is a list of allowed MAC addresses weak?**

- [x] Anyone can copy an address that is on the list
- [ ] Switches can't read them
- [ ] They change every day

The address isn't secret and easy to set. It stops accidents, not people.

**A camera can't do 802.1X. What is the best choice?**

- [ ] Turn off access control for the whole building
- [x] Give it a network of its own that only reaches its recorder
- [ ] Put it into the office network and hope

If someone takes its place, they reach one recorder and nothing else.

**What should happen when the decision server is down?**

- [ ] Everyone gets in
- [ ] Nobody works
- [x] What was planned and tested, for example a small emergency network

Both extremes hurt. Decide before it happens, and try it once.
