# Niteni

Niteni is a private workspace for security assessments. You write down what the
red side did and what the blue side saw, work through the same eight stages every
time, and see each assessment on its own MITRE ATT&CK® matrix.

It runs on your own computer, works offline, and encrypts everything with your
passphrase. It doesn't scan, exploit or bypass anything: it records, organises and
explains.

*Niteni* is Javanese for observing closely. It is the first step of *niteni,
nirokke, nambahi*: observe, imitate, develop.

![Today: what is late, what waits for you, and what you did](docs/images/today.png)

## What works today

This is an early version. These parts are finished:

- **Today** shows what is late, what waits for you, and what you did this week, with a
  text you can copy into a status update.

- **Assessments** go through eight stages with a checklist for each. No test can be
  logged before the scope is approved.
- **The test log** keeps both sides of every test: what red did, and whether blue
  prevented it, detected it, only logged it, missed it, or hasn't checked yet.
- **An ATT&CK matrix for each assessment**, and one with all of them together.
- **Findings** with severity, owner, due date and retest. One closes only after a passed
  retest, or as an accepted risk with a date for the next look. 67 write-ups give you a
  start.
- **Evidence** files, encrypted together with everything else.
- **Scans:** import nmap results and compare two of them. A host that is missing from
  the second scan is "not scanned", never "fixed".
- **Reports** as a web page, PDF or Excel file, from templates you can change.
- **Notes:** save everything as Markdown files that are linked with each other, for Obsidian
  or any other editor.
- **Detections and queries.** A detection is live only when a test showed that it works.
- **Encryption, backup and restore.**

![One assessment: its stages, its scope, and a test seen from both sides](docs/images/assessment.png)

**Learning** has 200 lessons with films and questions across 22 areas, and 37
role paths. A test that was missed or only
logged suggests the lessons that explain it. All lessons are still drafts, because nobody has
checked them yet. See the [roadmap](docs/roadmap.md).

## Install

### Download it

The [releases page](https://github.com/TuanOnta/Niteni/releases) has these files as soon as
the first version is out. Until then, [build Niteni yourself](#build-it-yourself).

| System | File |
| --- | --- |
| Windows 10 or 11 | `niteni-windows.zip` |
| macOS, Apple chip | `niteni-macos-apple.tar.gz` |
| macOS, Intel chip | `niteni-macos-intel.tar.gz` |
| Linux from 2022 or newer, such as Kali, Debian 12 and Ubuntu 22.04 | `niteni-linux.tar.gz` |

Unpack the file, and Niteni is ready. Nothing gets installed.

Windows and macOS warn you before the first start, because Niteni has no paid certificate.
So check the file yourself. One of these commands gives its checksum, which has to be the
same as in `SHA256SUMS.txt` on the releases page:

```sh
Get-FileHash niteni-windows.zip            # Windows, in PowerShell
shasum -a 256 niteni-macos-apple.tar.gz    # macOS
sha256sum niteni-linux.tar.gz              # Linux
```

If it is, allow the program to start:

- **Windows:** in the warning, choose **More info** and **Run anyway**.
- **macOS:** in the folder, run `xattr -d com.apple.quarantine niteni`.

With [GitHub's own tool](https://cli.github.com) you can also check that the file was built
from this source: `gh attestation verify niteni-linux.tar.gz --repo TuanOnta/Niteni`.

### Build it yourself

You need:

| | |
| --- | --- |
| [Rust](https://rustup.rs) | 1.90 or newer |
| [Node.js](https://nodejs.org) | 22.22 or newer |
| A C compiler and Perl | They build the encryption |

How to get a C compiler and Perl:

- **Windows:** the Rust installer offers the Visual Studio C++ tools. Install
  [Strawberry Perl](https://strawberryperl.com) as well.
- **macOS:** run `xcode-select --install`. Perl is already there.
- **Debian, Ubuntu and Kali:** run `sudo apt install build-essential perl`.

Then, in the folder of this repository:

```sh
cd web
npm ci
npm run build
cd ..
cargo build --release
```

The first build takes a few minutes, and up to a quarter of an hour on Windows, because it
also compiles the encryption. The result is one file, `target/release/niteni` (`niteni.exe`
on Windows). You can move it anywhere on this computer.

> Niteni was used on Linux and on Windows 11. On macOS, only the automatic tests on GitHub
> have run so far.

If you use WSL on Windows, keep the repository inside Linux, for example in
`~/niteni`. Under `/mnt/c` everything is much slower.

## Use it

Open a terminal in the folder with the program. If you built it yourself, that is
`target/release`.

```sh
./niteni          # macOS and Linux
.\niteni.exe      # Windows
```

Your browser opens Niteni at <http://127.0.0.1:6483>. Choose a passphrase of at
least 15 characters. **Nobody can recover it**, so keep a copy in a password
manager.

To stop, press Ctrl+C in the terminal. That also locks your data.

| Option | What it does |
| --- | --- |
| `--port 7000` | Uses another port |
| `--data-dir FOLDER` | Keeps the data in another folder |
| `--no-open` | Doesn't open the browser |

## Your data

Everything is in one encrypted file, `niteni.db`:

- **Windows:** `%LOCALAPPDATA%\niteni\data`
- **macOS:** `~/Library/Application Support/niteni`
- **Linux:** `~/.local/share/niteni`

Use **Download a backup** in the side panel for a copy. It stays encrypted and opens
with the same passphrase. To restore it, start Niteni with an empty folder and
choose **I have a backup**.

What this protects against, and what it doesn't, is in
[docs/security.md](docs/security.md).

## Take part

Start with [CONTRIBUTING.md](CONTRIBUTING.md). You don't need to write code: the
lessons in [content/](content/README.md) are plain Markdown. Please report security
problems [in private](SECURITY.md).

## Licenses

The code is under the [Apache License 2.0](LICENSE), and the lessons are under
[CC BY 4.0](content/LICENSE). Work by others is listed in [NOTICE](NOTICE).
