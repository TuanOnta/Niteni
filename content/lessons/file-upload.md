---
title: File upload
status: draft
attack:
  - T1505.003
  - T1190
animation: upload
sources:
  - name: "OWASP: File Upload cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Web Shell"
    url: https://attack.mitre.org/techniques/T1505/003/
  - name: "CWE-434: Unrestricted Upload of File with Dangerous Type"
    url: https://cwe.mitre.org/data/definitions/434.html
---

A field for a profile picture is a door through which strangers put files on your server. Everything depends on what the server does with them afterwards.

## You will be able to

- List what can go wrong with a file
- Put the protections in the right order
- Recognise a web shell

## Four dangers in one field

1. **It runs.** A file with program code lands where the web server runs programs. This is a **web shell**: a page that carries out commands.
2. **It attacks the reader.** An HTML or SVG file with a script runs in the browser of the next person who opens it, on your domain.
3. **It attacks the tool.** Pictures, archives and documents are opened by libraries with weaknesses of their own.
4. **It fills the house.** A tiny archive that unpacks to petabytes, or simply 10,000 files.

The name is dangerous too. `../../index.html` tries to leave the folder.

## What doesn't protect

- The type that the browser reports. The sender writes it.
- The ending of the name alone. `photo.php.jpg` and `photo.pHp` have fooled many filters.
- A list of forbidden types. Someone knows one more.

## What protects, in this order

1. Only people who are signed in may upload, with limits for size and number.
2. Allow a **short list** of types, and check the content.
3. **Give the file a new, random name.** Keep the old one only as text.
4. Store it **outside** of the web folder, best in a separate storage service.
5. For pictures: decode and write them again. That removes what was hidden inside.
6. Deliver from **another domain**, with a fixed type, `X-Content-Type-Options: nosniff` and as a download.
7. Scan files that other people will open.

Number 4 stops the worst case even if everything else fails.

## What red does

Uploads a harmless file with a special ending, looks for its address and checks whether the server shows or runs it. In a permitted test, one harmless proof is enough, such as a page that prints a calculation. Then it gets deleted, and its path goes into the report.

## What blue sees

A new file in a web folder is an alarm on a server where files only change with a release. Also: a web server process that starts a shell, and requests for a page that nobody ever linked. Web shells often wait silently for months, so also search for old ones.

## Practice

Find out how a service you use treats an uploaded picture. Upload one, open its address and look at the domain, the name and the headers. How many of the seven protections can you see?

## Check yourself

**Which measure prevents the worst case most reliably?**

- [ ] Checking the type that the browser sends
- [x] Storing files where the server never runs anything
- [ ] A size limit

Then even a file with program code is only a file.

**Why should uploads come from another domain?**

- [x] A script in a file then can't act on your real site
- [ ] It is faster
- [ ] Browsers demand it

The browser separates domains. On your own, the script would have the same rights as your pages.

**An SVG picture is uploaded. Is it harmless, because it is a picture?**

- [ ] Yes, pictures can't do anything
- [ ] Only when it is small
- [x] No, SVG can contain scripts

It is a text format of the web. Serve it as a download, clean it, or turn it into a PNG.
