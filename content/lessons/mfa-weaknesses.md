---
title: MFA weaknesses
status: draft
attack:
  - T1621
  - T1556.006
  - T1539
  - T1550.004
  - T1111
animation: mfaweak
sources:
  - name: "OWASP: Multifactor Authentication cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Multi-Factor Authentication Request Generation"
    url: https://attack.mitre.org/techniques/T1621/
  - name: "MITRE ATT&CK: Web Session Cookie"
    url: https://attack.mitre.org/techniques/T1550/004/
---

A second factor stops most attacks with stolen passwords. So attackers no longer try to break it. They walk around it. Whoever tests should look at the ways around, and not at the lock.

## You will be able to

- Name five ways around a second factor
- Test each of them without doing harm
- Say which protection fits which way

## Five ways

| Way | What happens | What helps |
| --- | --- | --- |
| **Asking until it hurts** | Prompts at night until someone agrees | Type a number that stands on the screen, or use a key |
| **A page in between** | It passes password and code on, in real time | Passkeys and security keys |
| **Stolen session** | The proof of being signed in is taken from the browser | Bind it to the device, short duration |
| **The way back** | Help desk or an old mail address resets the factor | A strict process for resets |
| **The forgotten door** | An old protocol or a test system asks for no second factor | Turn it off, no exceptions |

There is one more: the **first registration**. If someone with only a password may register the first factor, the attacker does it before the user does. New employees and forgotten accounts are open for that.

And the **code for devices without a keyboard**, for example televisions: you type a code on a real page and allow the *other* device to sign in. If the code comes from an attacker, you let them in, on the real page, with your real key.

## Test them safely

1. **List all doors** through which someone can sign in: mail, VPN, administration, old protocols, apps. Ask at each: does it want the second factor?
2. **Prompts:** with one informed test account, never at night with real people.
3. **Reset:** call the help desk with an agreed story, for a test account. Only the process is of interest.
4. **Session:** sign in with a test account, take the session to a second computer of your own, and see whether it works there.
5. **Registration:** can a fresh account register its first factor from anywhere?

Ready pages that pass on passwords aren't explained here. For the result you don't need them. That codes can be passed on is known, and doesn't have to be proven with real people.

## What red does

Begins with the forgotten door, because it is the quietest. Then the help desk. Prompts are loud, and only tried when nothing else works.

## What blue sees

- many refused prompts, then one that is accepted
- **a new factor** shortly after a sign-in from a new place
- a session that changes its address, its country or its browser
- sign-ins that say "second factor not needed"

The last one is worth an own report each week. The list should get shorter.

After an incident, a new password isn't enough: end the sessions, and look at *which factors are registered*. Attackers like to leave their own.

## Practice

Look at the security settings of your most important account. Which factors are registered, how old are they, and which ways back exist if you lose everything? Remove what is old. Which of the five ways would work with you?

## Check yourself

**Someone uses a stolen session. Why does the second factor not help?**

- [x] It was asked at the sign-in, and that is already over
- [ ] It was too short
- [ ] The attacker knows it by now

The session is the proof that everything was done. It has to be protected itself: short, bound to the device, and possible to end.

**Which factor stops a page that passes everything on?**

- [ ] A longer code
- [ ] A code by text message
- [x] A key that signs the address of the real page

On the wrong page, it has nothing to sign. Everything that a person types can be passed on.

**What do you look at first in a test?**

- [ ] Whether the codes have six digits
- [x] Whether there is a sign-in that doesn't ask for the second factor at all
- [ ] Whether the app looks nice

One forgotten door makes all others worthless. It is also the most common finding.
