---
title: Deserialisation
status: draft
attack:
  - T1190
  - T1203
animation: deser
sources:
  - name: "OWASP: Deserialization cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html
  - name: "CWE-502: Deserialization of Untrusted Data"
    url: https://cwe.mitre.org/data/definitions/502.html
---

Programs like to put complete objects into a parcel and to unpack them somewhere else. If a stranger may write the parcel, unpacking becomes building whatever they want.

## You will be able to

- Explain what serialisation does
- Recognise dangerous formats and functions
- Replace them by something boring

## Packing and unpacking

A shopping cart in memory is an *object*: data together with its class. To store it in a file or a cookie, the program turns it into bytes. That is **serialisation**. The way back is **deserialisation**.

Some languages write the name of the class into the bytes. While unpacking, they look for this class and build it. Many classes do something at that moment: open a file, connect somewhere, call another function. An attacker who writes the parcel chooses which classes are built, and in which order. The program doesn't have to contain a mistake of its own. The classes in its libraries are enough.

The damage happens *during* unpacking. A check afterwards comes too late.

## Where it hides

| Language | Look for |
| --- | --- |
| Java | `ObjectInputStream`, bytes that start with `AC ED`, or `rO0` in Base64 |
| .NET | `BinaryFormatter`, view state without protection |
| Python | `pickle`, `yaml.load` without a safe loader |
| PHP | `unserialize` |
| Ruby | `Marshal.load` |

Models for machine learning are often pickle files. Loading a model from the internet can therefore run a program.

## Repair

1. **Use a format that only carries data**, such as JSON, and read it into a fixed shape with known fields.
2. If you must use a dangerous format, accept only parcels that you signed yourself, and check the signature *before* unpacking.
3. Allow only a short list of classes.
4. Run the unpacking part with few rights and without access to the internet.
5. Keep libraries up to date, because new chains of classes are found all the time.

## What red does

Looks for Base64 texts in cookies, hidden fields and messages between servers, and decodes the first bytes. In a permitted test, the harmless proof is a class that only asks a DNS name you control.

## What blue sees

An application server that suddenly starts a shell or talks to an unknown address. Errors with class names that don't belong to the application. After such an event, look at the parcel in the request. It shows what was tried.

## Practice

Save a dictionary with Python's `pickle` and with `json`, and open both files in an editor. In which one do you find names of classes and functions? Read the red warning at the top of the documentation of `pickle`.

## Check yourself

**When does the damage happen?**

- [ ] When the object is used later
- [x] While it is unpacked
- [ ] When the program ends

That is why a check of the finished object doesn't help. It has already been built.

**A cookie begins with rO0AB. What does it suggest?**

- [ ] A picture
- [ ] An encrypted password
- [x] A packed Java object

These letters are the beginning of a Java parcel in Base64. A cookie comes from the user, so it is worth a close look.

**What is the best replacement?**

- [x] JSON with a fixed list of fields
- [ ] The same format, but compressed
- [ ] A longer cookie

JSON has no classes. The receiver takes the fields it knows and ignores or refuses the rest.
