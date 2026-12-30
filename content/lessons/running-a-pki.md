---
title: Running a PKI
status: draft
attack:
  - T1649
  - T1553.004
  - T1587.003
animation: pki
sources:
  - name: "RFC 5280: Internet X.509 Public Key Infrastructure Certificate and Certificate Revocation List (CRL) Profile"
    url: https://www.rfc-editor.org/info/rfc5280
  - name: "RFC 8555: Automatic Certificate Management Environment (ACME)"
    url: https://www.rfc-editor.org/info/rfc8555
  - name: "MITRE ATT&CK: Steal or Forge Authentication Certificates"
    url: https://attack.mitre.org/techniques/T1649/
---

Companies need certificates for things that no public authority will sign: internal servers, laptops, users, machines. So they run an authority of their own, and often forget how powerful it is.

## You will be able to

- Draw a PKI with a root, issuers and end certificates
- Explain what happens when a key or a whole authority is stolen
- Plan renewal so that nothing stops on a Sunday

## Three floors

The **root** is the source of trust. Its key signs only the certificates of the floor below, and then goes offline, best on a machine without a network in a safe.

The **issuing authorities** do the daily work. If one is stolen, the root takes it back and creates another. If the root itself is stolen, every device has to learn a new one. That is why it sleeps in a safe.

The **end certificates** belong to servers, people and devices. Keep their life short. What ends soon does less harm when it is stolen.

## Getting and renewing

A machine creates its key pair, keeps the private half, and sends a request. The authority checks that the request is allowed, and signs. The **ACME** protocol does this without people: prove the name, get the certificate, renew it in time. It works inside a company too.

Most certificate failures aren't attacks. They are dates. Keep a list of every certificate with its owner and end date, and renew automatically at two thirds of its life.

## Taking one back

A certificate can be revoked before it ends, through a list (CRL) or a question (OCSP). Many programs don't look carefully, so don't build your plan on it. Short lives work even when nobody looks.

## What red does

Whoever can make the authority sign what they like can become anyone. In Windows networks, the certificate service has templates that decide who may ask for what. One loose template lets a normal user ask for a certificate in the name of an administrator. Another trick is to add a root of one's own to a device, after which it trusts everything the attacker signs.

## What blue sees

- a certificate for an administrator, asked for by someone else
- a new root in the store of a computer
- an issuing server that signs far more than usual, or at night
- changes to templates

Log every request and every signature, and treat the servers of the PKI like domain controllers. They are just as powerful.

## Practice

Build a small authority at home with the free tool `step-ca` or with OpenSSL. Create a root, one issuer and a certificate for a local web server. Then try to open the page with and without the root in your browser, and read the message.

## Check yourself

**Why is the key of the root kept offline?**

- [x] It is used only a few times, and losing it means losing everything
- [ ] It is too large for a network
- [ ] The law asks for it

A stolen issuer can be replaced by the root. Nothing stands above the root.

**What causes most outages with certificates?**

- [ ] Broken algorithms
- [ ] Stolen keys
- [x] Nobody renewed them in time

Dates pass quietly. A list with owners and automatic renewal solves it.

**A normal user can request a certificate in the name of an administrator. How bad is that?**

- [ ] Harmless, it is only a file
- [x] As bad as knowing the administrator's password
- [ ] Only a problem for websites

The certificate can be used to sign in as that administrator, and it keeps working after a password change.
