---
title: Software supply chain
status: draft
attack:
  - T1195.001
  - T1195.002
  - T1554
film: supply
sources:
  - name: "SLSA: supply chain levels"
    url: https://slsa.dev/
  - name: "CISA: software bill of materials"
    url: https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom
  - name: "OWASP: Software Supply Chain Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html
---

You write ten percent of your software. The rest comes from people you have never met. Mostly this is wonderful. Sometimes one of them has a bad day, or a new friend.

## You will be able to

- Describe four ways in which foreign code becomes dangerous
- Explain lock file, SBOM and provenance
- Judge a package before using it

## Four ways

1. **An honest mistake.** Log4Shell in 2021: one library, in nearly everything, with a function that nobody needed.
2. **A stolen account.** The maker of a package loses their password, and a new version steals from everyone who installs it.
3. **A wrong name.** `reqeusts` instead of `requests`, or a public package with the name of your *internal* one.
4. **A patient friend.** In the xz case of 2024, someone helped a tired maintainer for two years, became a maintainer too, and hid a back door in the release files. It was found by accident, because a sign-in took half a second too long.

Attackers also go for the makers of products. In 2020, the build system of SolarWinds was changed, and about 18,000 customers installed an update that carried a back door and a valid signature.

## Four tools

**Lock file.** It names every package with its exact version and hash. The build takes only these.

**SBOM.** The list of parts of your product. It doesn't prevent anything. But when the next Log4Shell comes, you answer "where is it?" in minutes and not in weeks.

**Provenance.** A signed statement that says from which source, with which steps and on which machine something was built. SLSA describes levels for it, and Sigstore makes signing simple.

**Your own store** for packages. New versions wait there for some days. Most malicious ones are found within this time.

## Choosing a package

Do you need it at all? How many people look after it? When was the last release? How many other packages does it bring along? Twenty lines of your own are sometimes the better choice.

## What blue sees

A build that starts new programs or talks to the internet although it shouldn't. A package with an install script that it never had. A product that calls a new address after an update. After the news of an incident, two questions count: do we have it, and *has it run*?

## Practice

Take a project of yours and list all its packages with the tool of its language, including the indirect ones. How many are there? Choose the five least known. Who makes them, and what do they do?

## Check yourself

**The signature of an update is valid. What does that prove?**

- [ ] The update is harmless
- [x] It came out of the maker's build process
- [ ] Nobody has changed the source

If the build process itself was changed, the signature comes for free. Provenance and repeatable builds go further.

**What is an SBOM good for on the day of a new weakness?**

- [x] You can look up at once which products contain the part
- [ ] It repairs the weakness
- [ ] It stops the attack

The first question is always "where do we have it?". Without the list, people search for weeks.

**Why wait a few days before taking a new version?**

- [ ] New versions are slow
- [ ] Versions become cheaper
- [x] Malicious releases are often found within hours or days

Security updates are the exception. Look at them at once, and decide on purpose.
