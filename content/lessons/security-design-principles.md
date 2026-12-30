---
title: Security design principles
status: draft
animation: zero
sources:
  - name: "OWASP: Secure Product Design cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html
  - name: "NIST SP 800-160v1r1: Engineering trustworthy secure systems"
    url: https://doi.org/10.6028/NIST.SP.800-160v1r1
  - name: "CISA: secure by design"
    url: https://www.cisa.gov/securebydesign
---

Products change every year. The ideas behind good protection are fifty years old and still decide which systems survive a bad day.

## You will be able to

- Explain seven principles in your own words
- Recognise which one is missing in a design
- Argue for a simpler design

## Seven ideas that hold

**Least privilege.** Give every person and program only the rights they need, for only as long as they need them. When something breaks, the damage stops there.

**Defence in depth.** Expect every wall to fall once. Behind a password stands a second factor, behind that a limit on what the account can do, behind that a log that someone reads.

**Fail safely.** When a check breaks, the answer must be no. A door that opens when the power fails is right for people in a fire and wrong for a vault. Decide on purpose.

**Keep it simple.** Every option is something to misunderstand, test and patch. The safest feature is the one that isn't there.

**Check every time.** Don't remember that someone was allowed yesterday. Ask at each important action.

**Separate duties.** Nobody can complete a dangerous step alone. The person who asks for a payment doesn't approve it.

**No secret designs.** A lock has to be safe even when everyone knows how it works. Only the key is secret. Hiding the design may slow someone down, but nothing may depend on it.

## Safe by default

The first setting decides most real security, because most people never change it. A device that asks for a new password at the first start is safer than one with a warning in chapter nine of its manual.

## Seeing what is missing

Most incident reports name a missing principle rather than a clever attacker:

| What happened | What was missing |
| --- | --- |
| One stolen account opened every system | Least privilege |
| The firewall was the only protection | Defence in depth |
| A crashed check let everyone in | Fail safely |
| One administrator deleted logs and backups | Separate duties |

## Practice

Choose one system you know, such as your home network, a shared drive or an app. Go through the seven principles and give each a grade from 1 to 5. For the lowest one, write a single change that would help, and what it would cost.

## Check yourself

**A payment system lets one person create and approve a payment. Which principle is missing?**

- [ ] Fail safely
- [x] Separate duties
- [ ] No secret designs

One stolen or dishonest account is enough. With two people, both would have to fail at once.

**"Nobody knows the address of our admin page" is an example of what?**

- [ ] Defence in depth
- [ ] Least privilege
- [x] Depending on a secret design

Addresses leak through logs, links and scans. It may be one more small hurdle, but the page has to be safe when everyone knows it.

**The service that checks permissions doesn't answer. What should the application do?**

- [x] Refuse, and say that it can't check right now
- [ ] Allow, so that people can work
- [ ] Allow, and write a log line

If a broken check lets people in, attackers will break the check. Some systems, such as in hospitals, need an exception. Plan it, and record its use.
