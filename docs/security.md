# Security

Niteni holds the most sensitive list there is: what is weak, where, and whether
anyone would notice. This page says what it protects, how, and where that ends.

## What it promises

1. **Nobody can read the file without the passphrase.** That includes backups, and
   every file SQLite writes next to it.
2. **No other computer can reach Niteni.**
3. **No other website can reach Niteni**, although it runs in the same browser.
4. **Nothing leaves your computer** unless you click a link or export something.

## What it can't protect against

- **Someone who controls your computer while Niteni is unlocked.** Malware that runs
  as you can read what you can read.
- **A guessed passphrase.** There is no limit on guesses for someone who has copied
  the file. Length is the only protection.
- **A lost passphrase.** There is no way back in, on purpose.
- **What you copy out**, such as screenshots, exported reports and notes.

## The file

The whole database is encrypted with [SQLCipher](https://www.zetetic.net/sqlcipher/),
using AES-256. The key comes from your passphrase, and SQLCipher makes every guess
slow on purpose. Niteni adds no encryption of its own invention.

- A new passphrase needs at least 15 characters. NIST requires that length when a
  password is the only protection
  ([SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b/authenticators)).
- The passphrase is never saved, never logged, and wiped from memory after use.
- Plain SQLite accepts a key, ignores it and writes readable data. Niteni checks that
  SQLCipher answers, and refuses to start without it.
- Temporary data stays in memory.
- On macOS and Linux only your user can read the folder. On Windows your profile
  folder takes care of that.

Tests look for a known word in every file on the disk, while Niteni is open and after
it closes.

## The server

Any website you visit can send requests to `127.0.0.1`. Several checks keep them out:

| Check | Stops |
| --- | --- |
| Listens on `127.0.0.1` only | Other computers |
| The `Host` must be Niteni's own address | A hostile domain that points to your computer |
| `Origin` and `Sec-Fetch-Site` must be Niteni's own | Requests from other websites |
| A random session key in a header, not in a cookie | Websites that rely on the browser sending cookies along |
| One guess at a time, with a delay after a wrong one | Quick guessing through the server |

The session key exists only while Niteni is unlocked. Locking or stopping the program
makes it worthless. The browser keeps it in local storage, so that every tab shares
it.

## The page

- The content security policy allows scripts, styles and fonts from Niteni only, and
  no inline scripts at all.
- Answers from the API are never cached.
- Forms tell the browser not to remember what was typed, and not to send it anywhere
  for a spelling check.
- Nothing you type goes into an address or a page title, because browsers keep their
  history unencrypted.

## When you add something

- **An import:** treat the file as hostile. Limit its size, follow no links in it, and
  change nothing when it fails.
- **An export:** say clearly that the result is not encrypted.
- **A dependency:** it needs a reason and an allowed license. `cargo deny check` looks
  for known problems.
- **A new promise:** write it here, with a test that can fail.
