---
title: Third-party access
status: draft
attack:
  - T1199
  - T1133
  - T1078
animation: partner
sources:
  - name: "MITRE ATT&CK: Trusted Relationship"
    url: https://attack.mitre.org/techniques/T1199/
  - name: "NIST SP 800-161r1: Cybersecurity supply chain risk management for systems and organizations"
    url: https://doi.org/10.6028/NIST.SP.800-161r1
  - name: "OWASP: Network Segmentation cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html
---

The lesson on third-party risk asks which suppliers have a key. This one tests the key. How far would somebody get who has stolen it?

## You will be able to

- Test the access of a supplier without testing the supplier
- Find the usual weak points of remote maintenance
- Suggest limits that maintenance can live with

## You may test your own side only

The supplier is another company. Your permission **doesn't** cover its computers, accounts and people. So build a **test account with the same rights**, and start from there. That answers the question "what if their key was stolen?", and nobody has to steal it.

If you want to look at their side as well, they have to agree in writing.

## Five questions

1. **Who has it?** One account for each person, or one for the whole company? With a shared account, nobody can say later who it was.
2. **From where and when?** From every country, also on Sunday at three?
3. **With a second factor?** Often there is an exception, "because it was so complicated for them".
4. **How far?** Only to the machine that they maintain, or into the whole network?
5. **Until when?** Are there still accounts of companies whose contract has ended?

You can answer three of them from lists, without a single packet. Ask for the list of all external accounts with their last sign-in. This alone brings most of the findings.

## Other ways in

- **Programs for remote help** that a supplier once installed, and that still wait for connections. Search for them on all machines.
- **A box in the cabinet** with its own mobile connection. It doesn't appear on any plan. The heating, the lift and the coffee machine are good places to look.
- **Apps and integrations** in the cloud, with a permanent key to mail or customer data.

## What red does

Comes with the right account, at a normal time, from the right country. Then uses that suppliers are *expected* to move around. A strange action by "maintenance" is noticed late, because everybody believes that it is part of the job.

## What blue sees

Mark external accounts, so that they can be found in every search. Then these alerts are easy:

- sign-in without an open ticket
- sign-in to a machine that isn't their task
- a new program for remote help on any computer
- a sign-in after the end of the contract

## Suggest something that works

If you only say "forbid it", the heating stays cold and someone builds a secret way. Better:

- A **single entry** for all external people, with second factor and recording
- Closed as a rule, opened by a call for one job
- From there, only the agreed machine can be reached
- A list of all external accounts, which the owners confirm every quarter

Suppliers often like this, because it also protects *them* from suspicion.

## Practice

Make a list of everyone who can reach your home or your computer from outside: provider, television, alarm system, a relative who "helps". When was each one used last? End one access that nobody needs.

## Check yourself

**How do you test what a stolen supplier account could do?**

- [ ] By attacking the supplier
- [x] With a test account that has the same rights
- [ ] By asking the supplier for their password

It answers the question completely and touches no other company. You have no permission for their systems.

**The whole maintenance company uses one account. What is the problem?**

- [ ] It has too many licences
- [ ] The password is too long
- [x] Nobody can say who did something, and it stays open when someone leaves

A person needs an account of their own. Only then can you see, limit and end what they do.

**What brings the most findings with the least effort?**

- [x] A list of all external accounts with their last sign-in
- [ ] A scan of the whole network
- [ ] A night in the server room

Old contracts, unknown names and accounts without use stand out at once, without a single packet.
