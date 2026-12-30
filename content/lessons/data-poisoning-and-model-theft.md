---
title: Data poisoning and model theft
status: draft
attack:
  - T1565.001
  - T1195.001
  - T1608.007
animation: poison
sources:
  - name: "MITRE ATLAS: attacks on AI"
    url: https://atlas.mitre.org/
  - name: OWASP Machine Learning Security Top 10
    url: https://owasp.org/www-project-machine-learning-security-top-10/
  - name: "OWASP: Secure AI Model Ops cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_AI_Model_Ops_Cheat_Sheet.html
---

A model is made of data. Whoever changes the data changes the model, and whoever can ask it often enough may be able to copy it. Both happen quietly.

## You will be able to

- Explain how data can be used to change a model
- Handle a model file like a program
- Make copying more expensive

## Poisoned data

Models learn from texts and pictures, and much of that comes from the internet, where everyone can write. An attacker can add examples so that the model

- makes **general mistakes**, or
- has a **back door**: it behaves normally until a certain word or sign appears.

Surprisingly few examples can be enough, because a rare word stands almost only in the poisoned ones. Tests hardly notice it. Nobody tests a word that they don't know.

## You don't need to train to be affected

- **Your documents.** If an app searches through a wiki, one changed page changes the answers. This is much easier than poisoning a training, and it works at once.
- **Feedback.** If the system learns from thumbs up and down, a group of people can teach it something.
- **Search results.** Attackers write pages so that AI services pick them up and recommend their fake product.

## A model file is a program

Some file formats for models can **run code while they are loaded**. The usual format in Python, pickle, is one of them. A model from a public website is then nothing else than an unknown program. Use formats that hold only numbers, such as safetensors, check the hash and the source, and load unknown files in a closed room.

## Stolen models

There are two ways. Someone **copies the file**, because a storage was open or a laptop was stolen. Or someone **asks** the model many thousands of questions and trains their own with the answers. The second looks like a very busy customer.

There is also a leak of **data**: a model can repeat pieces of what it learned. So don't train with secrets or personal data that must not come out.

## What red does

Buys an expired domain whose pages are used as a source of data. Uploads a useful model with a similar name to a well known one. Asks systematically, with many accounts.

## What blue does

1. **List of origins** for data and models: source, date, hash, who approved it.
2. **Compare versions.** Ask the same fixed questions before and after each update, and look at the differences.
3. **Rights to write** into documents that feed an app are as sensitive as the app itself.
4. **Limits and patterns:** how many questions does one account ask, and do they look like a human's?
5. **Way back:** keep the last good version of the model and the data.

## Practice

Look at an AI function that you know. Where do its answers come from, and who can write there? Describe in four sentences how you would notice a changed source, and how you would get back to the old state.

## Check yourself

**A model passes every test. Can it have a back door?**

- [ ] No, tests find everything
- [x] Yes, because nobody tests the secret word
- [ ] Only if it is very large

A back door is quiet on purpose. The origin of the data tells more than the result of a test.

**Why can opening a model file be dangerous?**

- [x] Some formats run code while loading
- [ ] It fills the memory
- [ ] It changes other models

Then the file is a program from a stranger. Prefer formats that contain only numbers.

**What is the easiest way to change the answers of an app that searches in a wiki?**

- [ ] Train the model again
- [ ] Steal the model
- [x] Edit a page in the wiki

The app reads it a second later. So the right to write there needs protection.
