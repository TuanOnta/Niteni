---
title: OT and industrial security
status: draft
animation: ot
sources:
  - name: "NIST SP 800-82r3: Guide to operational technology (OT) security"
    url: https://doi.org/10.6028/NIST.SP.800-82r3
  - name: "MITRE ATT&CK for industrial systems"
    url: https://attack.mitre.org/matrices/ics/
---

In an office, a failed computer costs time. In a power station, a factory or a waterworks, it can hurt people. Technology that moves things has other priorities, and whoever doesn't know them does more harm than good.

## You will be able to

- Say what is different from an office network
- Explain how zones protect old devices
- Avoid the typical mistakes of helpful IT people

## Other priorities

| Office | Plant |
| --- | --- |
| Secrets first | Safety of people first, then running without a break |
| Updates every month | Updates once a year, when everything stands still |
| Computers live five years | Controllers live twenty |
| Restart helps | A restart stops production |
| Scan whenever you like | A scan can stop an old device |

This isn't backwardness. A pump doesn't become unsafe because of a new month.

## Who is who

- A **controller** (PLC) reads sensors and switches motors, many times each second.
- A **control station** shows people what is happening, and takes their orders.
- An **engineering computer** changes the program of the controllers. It is the most powerful one in the plant.
- A **safety system** stops everything when it becomes dangerous. It should stand on its own.

Many protocols between them, for example Modbus, come from a time without attackers. They know no password. **Whoever can reach the controller can command it.**

## Zones

You can't make an old controller safe by itself. So protect the way to it:

1. Split the plant into zones, with few guarded passages between them.
2. Between office and plant lies a zone in which data is only handed over. Nobody goes straight through.
3. Remote access for the maker is opened by a person, for one job, and closed afterwards.
4. The safety system doesn't hang on the same network.

## Watch without touching

Don't actively scan. Listen: a copy of the traffic shows which devices exist and who talks to whom. Plants are wonderfully boring. The same talks, day after day. A new speaker stands out at once.

## What red does

Usually comes through the office: a stolen password, then remote access, then the engineering computer. Many criminals never reach the plant, but the company stops it itself, because the office system with the orders is gone.

This lesson leaves out commands for controllers. In a plant, a wrong one can injure somebody.

## What blue sees

A new program on a controller. Orders to write, outside of working hours. A sign-in to the engineering computer without a job behind it.

## In an emergency

**Don't pull plugs alone.** Ask the people who run the plant. They know what may be separated, and whether it can be run by hand. Practise that together, once a year.

## Practice

Choose something with a controller near you: a lift, a heating system, a car wash. Who can change its settings, from where, and what would be the worst harmless result, and the worst dangerous one?

## Check yourself

**A controller has a known weakness, and the update needs a stop. What do you suggest?**

- [ ] Install it tonight
- [ ] Ignore it, it's only a machine
- [x] Protect the way to it now, and plan the update for the next stop

The zone lowers the risk today. An unplanned stop could be more dangerous than the weakness.

**Why don't you simply scan a plant?**

- [x] Old devices can stop working because of unusual packets
- [ ] It takes too long
- [ ] They have no addresses

They were built for a few known partners. Listening shows nearly the same without a risk.

**A control station is infected. What do you do first?**

- [ ] Turn off all controllers
- [x] Speak to the people who run the plant
- [ ] Install it new

Only they know what happens to the process, and how to run it by hand. In a plant, safety decides the order.
