---
title: Fuzzing
status: draft
attack:
  - T1587.004
animation: fuzz
sources:
  - name: "AFL++: fuzzing in depth"
    url: https://github.com/AFLplusplus/AFLplusplus/blob/stable/docs/fuzzing_in_depth.md
  - name: "Google: fuzzing documentation"
    url: https://github.com/google/fuzzing/tree/master/docs
---

A fuzzer asks a program millions of strange questions and writes down when it stumbles. It is the most productive bug hunter there is, and it never gets bored.

## You will be able to

- Explain how a fuzzer learns
- Choose a good place to start
- Turn a crash into a fix and a test

## From noise to learning

Early fuzzers sent random noise. Most of it was refused at the first check. Today's **coverage-guided** fuzzers watch which parts of the program each input reaches. If a small change reaches something new, it is kept and changed again. So the fuzzer slowly finds its way through checks, as if it could read them.

Well-known tools are AFL++, libFuzzer and, for Rust, cargo-fuzz. Google's OSS-Fuzz runs such tests for open source projects day and night, and has helped to find more than ten thousand weaknesses.

## Where to point it

Look for code that **takes foreign data and understands its structure**: pictures, archives, fonts, documents, network messages, certificates. Write a small function that takes bytes and hands them to exactly this code. Without a window, without a network, without a disk, it can run thousands of times in a second.

Give it:

1. some small, valid examples
2. a list of special words, if the format has them
3. a build with a **sanitizer**, which reports mistakes that don't crash
4. time. Hours at first, then a little every night

## What a crash is worth

A crash isn't yet a weakness. The tool shrinks the file to the smallest one that still causes it. Then a person looks: reading or writing? How far? Can a stranger send this? Ten crashes often have the same cause, so group them.

Besides crashes, look for endless loops, for memory that grows and grows, and for two programs that read the same file differently.

## For whom is it?

For developers first. A fuzz test next to the normal tests is cheap and finds things that no person thinks of. Researchers use it on the products of others, under the rules for disclosure. Niteni reads scan files from strangers, and such code is a typical candidate.

## What blue should know

A server that suddenly gets very many slightly different, broken requests may be the target of someone's fuzzer. Collect some of them. They show which part interests the other side.

## Practice

Look at the list of bugs that a fuzzer found in one open source project, for example by searching its issues for "oss-fuzz". Read three of them. What did the small file look like, and how was it repaired?

## Check yourself

**How does a coverage-guided fuzzer get past a check?**

- [ ] It reads the source code like a person
- [x] It keeps inputs that reach new code, and changes them further
- [ ] It guesses the password

Each small success becomes the start of the next tries.

**Which function is a good first target?**

- [x] One that reads a picture from a stranger
- [ ] One that prints the date
- [ ] The settings window

Foreign data with a complicated structure is where mistakes hide and where an attacker can reach them.

**What do you do with the file that caused a crash, after the repair?**

- [ ] Delete it
- [ ] Publish it at once
- [x] Add it to the tests

Then nobody can bring the same mistake back without noticing.
