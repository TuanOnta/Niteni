---
title: XML parsing
status: draft
attack:
  - T1190
  - T1005
  - T1499.004
animation: xxe
sources:
  - name: "OWASP: XML External Entity Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
  - name: "CWE-611: Improper Restriction of XML External Entity Reference"
    url: https://cwe.mitre.org/data/definitions/611.html
  - name: "OWASP: XML Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/XML_Security_Cheat_Sheet.html
---

XML is an old format that is still everywhere: invoices, office files, sign-ins between companies. It can do more than most developers know. One of these abilities reads files from your server for strangers.

## You will be able to

- Explain what an external entity is
- Find places where XML is read, also hidden ones
- Turn the danger off

## An ability that nobody needs

In XML you can define abbreviations at the beginning, so-called entities. Later, `&company;` is replaced by a long name. The standard also allows an abbreviation whose content comes **from somewhere else**: from a file or from an address on the internet.

If the program reads XML from strangers and this ability is on, then a stranger decides what your server opens. The mistake is called XXE, XML external entity.

## What can happen

- **Reading:** files of the server appear in the answer or in an error message.
- **Asking from inside:** the server opens addresses that only it can reach. See the lesson on server-side request forgery.
- **Standstill:** abbreviations that contain others, which contain others again. A few lines become gigabytes.

## Where is XML?

Often where you don't see it:

- **Office files** and many drawings (SVG) are XML inside
- Sign-in between companies with SAML
- Invoices, orders, data from banks
- Old interfaces (SOAP)
- Some interfaces that normally take JSON also accept XML, if you say so in the header

So don't only ask "do we have XML?", but "which uploads and interfaces *can* read XML?".

## Test it harmlessly

1. Define a harmless abbreviation inside of the file itself, such as a word. If the word appears in the answer, definitions are processed. **That is already worth reporting**, because it should be off.
2. For the proof of an external one, use a test server of the owner that only writes down that it was asked. No file is read for this.
3. Don't test the standstill on a running system. Mention it.

A complete example for reading files is left out here. The setting that is wrong is the same in every case.

## Repair

Turn off **document type definitions** (DTD) completely. Then there are neither external nor nested abbreviations. Many newer libraries do that by default. The older ones need one or two lines, which are different for every language. The OWASP cheat sheet lists them all.

In addition: use a simpler format where possible, limit the size, and let the server reach only what it needs.

## What red does

Looks for uploads of documents and for old interfaces that nobody thinks about. If the answer shows nothing, they let the server call out, and read the result there.

## What blue sees

`<!DOCTYPE` or `<!ENTITY` in an upload or a request. In normal business data, this hardly ever appears, so it is a good alert. And a server that suddenly asks for foreign addresses while it reads a document.

## Practice

Take a `.docx` file of your own, rename a copy to `.zip` and look inside. How many XML files do you find? Then find out in the documentation of a language that you know whether its XML reader allows external entities by default.

## Check yourself

**You think your application has no XML. Where do you look?**

- [ ] Nowhere, then it's fine
- [x] At uploads of Office files and drawings, and at sign-in with SAML
- [ ] In the style sheets

Many formats are XML inside. The library that reads them processes it, even if you never write any yourself.

**What is the best repair?**

- [ ] Search for the word "file" in the text
- [ ] Allow only small files
- [x] Turn off document type definitions completely

Then the reader doesn't know the dangerous ability any more. Filters for certain words can be got around.

**How do you show the mistake without reading a foreign file?**

- [x] With a harmless abbreviation that appears in the answer
- [ ] With the password file
- [ ] With a file that fills the memory

It proves that definitions are processed, and that is the cause of everything else.
