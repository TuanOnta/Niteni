---
title: Reading assembly
status: draft
attack:
  - T1027.016
animation: asm
sources:
  - name: "Intel: software developer manuals"
    url: https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html
  - name: Ghidra
    url: https://github.com/NationalSecurityAgency/ghidra
---

Every program ends as a list of very small steps. You don't have to write this language. Whoever can read twenty words of it can look into any program, also into one whose author would rather not be read.

## You will be able to

- Know the parts of a processor that matter for reading
- Recognise a condition, a loop and a call
- Read a short function and say what it does

## Boxes and a pile

A processor calculates in small boxes, called **registers**. On normal computers they have names such as `rax`, `rcx` or `rsp`. The same box has a name for its smaller half too: `eax` is the lower 32 bits of `rax`.

What doesn't fit is put on the **stack**, a pile in memory. Each function takes some space on it and gives it back at the end. `rsp` always shows the top.

## Ten words are enough to start

| Word | Means |
| --- | --- |
| `mov a, b` | Copy b into a |
| `lea a, [b]` | Put the address of b into a |
| `add`, `sub` | Calculate |
| `xor a, a` | Set a to zero, the usual way |
| `cmp a, b` | Compare |
| `test a, a` | Is it zero? |
| `je`, `jne` | Jump if equal, or not equal |
| `jl`, `jg` | Jump if less, or greater |
| `call` | Go into a function |
| `ret` | Go back |

Square brackets mean "the value in memory at this address". This is how one tool, called Intel notation, writes it. Others turn the order around, so check first.

## Patterns

**A condition** is a comparison with a jump:

```
mov  eax, [tries]
cmp  eax, 5
jl   skip
call lock_account
skip:
```

Read it like this: if `tries` is less than 5, skip the call. So: *if there were five or more tries, lock.*

**A loop** is a jump **backwards**, with a counter that changes each time.

**A call** has its inputs in fixed places. On 64-bit Windows the first four are in `rcx`, `rdx`, `r8` and `r9`. On Linux the first six are in `rdi`, `rsi`, `rdx`, `rcx`, `r8` and `r9`. The answer comes back in `rax`.

This helps a lot. If a program calls a function to open a file, look at what was put into the first box just before. It is the name of the file.

## How to read

1. Look at the **calls** first. They are the verbs of the story.
2. Then at the **texts** that are used.
3. Then at **comparisons** just before a jump. They are the decisions.
4. Leave out the rest. Most lines only carry things from one box to another.

Phones and newer Macs use another family, ARM. Only the words differ.

## What red does

Adds jumps that lead nowhere, calculates simple numbers in ten steps, and hides the names of functions until the last moment. It costs you time, but the processor must be able to read it in the end. So you can too.

## Practice

Open the free website Compiler Explorer and type a small function in C that compares a number with five. Find `cmp` and the jump. Change `>=` into `>` and watch which word changes.

## Check yourself

**What does `cmp eax, 0` followed by `je end` mean?**

- [x] If the value is zero, go to the end
- [ ] Set the value to zero
- [ ] Call the function "end"

The comparison sets the flags, and the jump asks them. Together they are an "if".

**You see a jump to an earlier place. What is it, most likely?**

- [ ] A mistake
- [ ] The end of the program
- [x] A loop

Going back means doing it again. Look for the counter or the condition that ends it.

**Where do you begin in an unknown function?**

- [ ] At the first line, and then every line
- [x] At the calls and the texts
- [ ] At the numbers of the registers

They say what happens. The many small copies between them only prepare it.
