---
title: Path traversal
status: draft
attack:
  - T1190
  - T1005
  - T1083
animation: traversal
sources:
  - name: "OWASP: Path Traversal Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html
  - name: "CWE-22: Improper Limitation of a Pathname to a Restricted Directory ('Path Traversal')"
    url: https://cwe.mitre.org/data/definitions/22.html
  - name: "OWASP: File Upload cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
---

A program puts a folder and a name from outside together, and opens the result. That is one line of code, and one of the oldest mistakes there is. It is found again every year, also in expensive devices.

## You will be able to

- Explain how a name can lead out of a folder
- Test for it with a harmless file
- Repair it in a way that holds

## How it happens

A page offers downloads: `/download?file=manual.pdf`. The program puts `/srv/files/` in front of it and opens the file. In a path, `..` means "one folder up". If the name contains it, the way leads out of the folder.

The same thing happens in places where nobody expects a path:

- names of **uploads**, which decide where a file is written
- languages and themes: `?lang=en` loads a file called `en`
- **archives** that are unpacked, and whose entries have names with `..`
- names of templates, reports and logs

Reading is bad: settings, passwords, keys. **Writing** is worse. Whoever can put a file into the folder of the web server may be able to run code there.

## Test it harmlessly

1. Look for every parameter that sounds like a file, and for each upload and import.
2. Ask for a file that exists, by a detour: `x/../manual.pdf`. If you get the same document, the program resolves the dots. That is already a strong sign, and nothing has been read.
3. For the proof, choose something harmless that is on every system, or a file that the owner has put there for you.
4. Stop there. Settings with passwords aren't needed for the report.

A lot of filters only search for `../`. The same thing can be written in several ways, for example encoded. The long lists of such spellings are left out here. For the repair, they don't matter, as you will see.

## Repair

**Don't clean the name. Check the result.**

1. Best: no names from outside. The visitor sends a number, the server looks up the file.
2. Otherwise: put the path together, let the system **work out the real path**, and then check whether it still begins with the allowed folder.
3. Allow only simple names: letters, numbers, one dot.
4. The program runs with an account that can read nothing else.

The second point is important in this order. Whoever checks first and resolves later has gained nothing. Most languages and frameworks have a ready function for it.

## What red does

Tries it at devices and applications whose sources nobody can see. Reads the settings first, because they often contain a password that opens the next door.

## What blue sees

Requests with dots and slashes in unusual places, or with many percent signs. An answer with status 200 to such a request is urgent. And a web server that opens a file outside of its folders: endpoints and file monitoring can report that.

## Practice

Write a small program in any language that puts a folder and an entered name together and shows the full path, without opening it. Enter `../x`. Then add the check with the real path, and try to get around it.

## Check yourself

**A filter removes `../` from every name. Is that enough?**

- [ ] Yes, then nobody gets out
- [x] No, there are other spellings, and the rest can form a new `../`
- [ ] Only on Linux

Cleaning is a race. Work out the real path, and check whether it lies in the allowed folder.

**What is the safest solution?**

- [ ] A long list of forbidden characters
- [ ] A hidden folder
- [x] The visitor sends a number, and the server knows the file for it

Then no part of a path ever comes from outside. There is nothing left to get around.

**`x/../manual.pdf` brings the same document as `manual.pdf`. What do you know?**

- [x] The program resolves the dots, so look closer
- [ ] Nothing
- [ ] That the server is protected

It shows how the program works, without reading anything foreign. The rest is a small step, with a harmless file.
