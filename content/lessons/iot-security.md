---
title: IoT security
status: draft
attack:
  - T1078.001
  - T1584.005
  - T1498
animation: iot
sources:
  - name: "RFC 8576: Internet of Things (IoT) Security: State of the Art and Challenges"
    url: https://www.rfc-editor.org/info/rfc8576
  - name: "NIST SP 800-213: IoT device cybersecurity guidance for the federal government"
    url: https://doi.org/10.6028/NIST.SP.800-213
  - name: "OWASP: Network Segmentation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html
---

Cameras, lamps, printers, door openers: small computers that nobody calls a computer. They stand in the network for ten years, and hardly anyone feels responsible for them.

## You will be able to

- Find the devices that nobody counts
- Ask good questions before buying
- Limit the harm of a device that you can't repair

## Why they are weak

- **Price.** Security isn't printed on the box, so nobody pays for it.
- **Standard passwords** that stand in the manual, or can't be changed at all.
- **No updates**, or nobody who installs them.
- **Old parts.** A new camera may contain software that is ten years old.
- **A long life.** The maker is gone, and the device still hangs on the wall.

## What happens to them

Most attacks aren't about you. Programs search the whole internet for standard passwords and collect devices into **botnets**. With 100,000 cameras you can flood a website until nobody reaches it.

The second danger is the **stepping stone**. A device in your network sees your computers, runs day and night, and has no virus scanner. If someone sits in it, hardly anyone will notice.

And some devices simply hear and see too much. Ask where the recordings go.

## Before you buy

1. Does each device have its own password, or must I choose one at the start?
2. How long will there be updates, and do they install themselves?
3. Does it work without the cloud of the maker? What if that cloud is closed?
4. Is there an address to report weaknesses?
5. Which data does it send, and to whom?

If the seller can't answer the second one, that is an answer.

In more and more countries, laws demand these basics from makers, for example no common standard passwords and a stated time for updates.

## Living with them

- **A network of their own.** Devices may go to the internet, but not to your computers. Even many simple routers can do that with a guest network.
- **No doors from outside.** Turn off the function with which devices open ports in your router by themselves (UPnP).
- **A list** with place, owner and end of updates. What gets no more updates, goes.
- **Turn off** what nobody uses. A television doesn't always need the internet.

## What red does

Searches public lists of reachable devices, tries the standard password, and stays. Some botnets even close the hole behind them, so that no competitor gets in.

## What blue sees

A device talks to a new country, sends much more than usual, or asks for other devices inside. That is easy to notice, because these things normally do the same every day. A lamp has very few friends.

## Practice

Look into your router and count the connected devices. Give each one a name. For three of them, find out how long they get updates and whether the password is still the one from the box.

## Check yourself

**What is the most common reason to take over a camera?**

- [ ] To watch the family
- [x] To have one more device for attacks on others
- [ ] To steal the camera

The programs search for masses and not for you. All the same, your device does the harm, and your line pays for it.

**A device gets no updates any more. What is best?**

- [x] Replace it, and until then keep it in a network of its own
- [ ] Restart it every week
- [ ] Give it a longer name

Its weaknesses stay forever. The separate network limits what somebody can reach from there.

**How do you notice a hijacked device?**

- [ ] By its warmth
- [ ] By a message on its screen
- [x] It talks to new addresses, or sends far more than before

Small devices behave very evenly. What changes stands out, if someone looks.
