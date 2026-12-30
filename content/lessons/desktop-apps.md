---
title: Desktop apps
status: draft
attack:
  - T1574.001
  - T1218.015
  - T1554
animation: desktop
sources:
  - name: "Electron: security"
    url: https://www.electronjs.org/docs/latest/tutorial/security
  - name: "MITRE ATT&CK: DLL"
    url: https://attack.mitre.org/techniques/T1574/001/
  - name: "MITRE ATT&CK: Electron Applications"
    url: https://attack.mitre.org/techniques/T1218/015/
---

Programs on a desktop seem old-fashioned. They still run on every computer in the company, with the rights of the person who uses them, and with updates that nobody checks.

## You will be able to

- Look at the four weak points of a desktop program
- Explain how a wrong library gets loaded
- Judge an app that is really a browser

## Four places to look

**What it loads.** A program needs library files. Windows looks for them in several folders, in a fixed order. If someone can put a file with the right name into an earlier folder, the program loads that one. This is **DLL hijacking**. It is popular because the foreign code then runs inside a trusted, signed program.

**Where it lives.** Programs in `C:\Program Files` can only be changed by administrators. Many modern apps install themselves into the user's own folder instead, so that no questions are asked. Everything that runs as this user can change them.

**How it updates.** The updater downloads a file and starts it. Does it check a signature? Does it run with more rights than the program? An update service without a check is an open door with a doorbell.

**What it listens to.** Local servers on `127.0.0.1`, own link types such as `myapp://`, pipes. Websites and other programs can use them too.

## Apps that are browsers

Many programs are web pages in a frame, built with **Electron** and similar tools. They inherit the weaknesses of websites, but with access to the computer. A cross-site scripting mistake in a chat app can become a program on your disk. So check:

- is the web part cut off from the functions of the system (context isolation on, Node integration off)?
- does it load pages from the internet, or only its own?
- how old is the browser inside?

## What red does

Looks at which programs are installed on every computer and which of them load files from a folder that users may write to. That gives a quiet place to stay. For the test, a harmless library that only writes a line into a file is enough proof.

## What blue sees

A signed program that loads an unsigned library, above all from a user's folder. A chat program that starts a shell. Sysmon event 7 shows loaded libraries, and lists of allowed programs can include them.

## Practice

Choose three programs on your computer. Find out in which folder each one is installed, and whether your normal user may write there. Then look for the option that turns off automatic updates. Is it on or off, and why?

## Check yourself

**Why do attackers like DLL hijacking?**

- [ ] It needs no file
- [x] Their code runs inside a trusted program
- [ ] It only works on servers

Lists of allowed programs and the eyes of analysts both see a known, signed name.

**An app is installed in the user's own folder. What does that mean?**

- [x] Everything that runs as this user can change it
- [ ] It is safer, because it has fewer rights
- [ ] It can't be updated

It needs no administrator to install, and none to replace.

**Why is cross-site scripting worse in an Electron app than on a website?**

- [ ] Because the app has no address bar
- [ ] It isn't
- [x] Because the page may reach functions of the computer

On a website, the script stays in the browser. In a badly set up app, it can read files or start programs.
