# Roadmap

Daily work comes first, then learning. Each release is finished before the next one
starts.

## Release 1: daily work

| | |
| --- | --- |
| Encrypted storage, passphrase, backup and restore | Done |
| Assessments with eight stages | Done |
| Test log and ATT&CK matrix | Done |
| Findings with severity, evidence, owner, due date and retest | Done |
| A library of ready write-ups for findings | Done |
| Encrypted evidence files | Done |
| Scan import (nmap), and comparing two scans | Done |
| Reports as HTML, PDF and Excel, from templates you can edit | Done |
| Downloads for Windows, macOS and Linux | Ready. The first one waits for the first release |

## Release 2: more daily work

| | |
| --- | --- |
| Today page, work log and follow-ups | Done |
| Detection backlog and query library | Done |

## Release 3: learning

| | |
| --- | --- |
| Lessons, films with a voice, questions, notes and repetition in the app | Done |
| 200 lessons | 200 written. All are drafts awaiting human review |
| Cheat sheet, words and a real case for each of the 22 areas | 22 of 22 |
| Role paths | Done |
| A missed test suggests the lesson that explains it | Done |

## Later

| | |
| --- | --- |
| Everything as notes, for Obsidian and other editors | Done |
| Incident mode | The app has a page that says it is coming |

## When a release is ready

- It was used for two weeks without going back to the old way of working.
- Backup and restore were tested.
- Someone new could install it with only the README.
- Every screen handles empty, wrong and very large data.

Then this makes the downloads:

1. Write the new version in `Cargo.toml` and `web/package.json`, and run `cargo build`.
   Commit that.
2. Give the commit a tag with the same number, and push it:
   `git tag v0.1.0 && git push origin v0.1.0`.
3. GitHub tests everything, builds the program for each system, and puts it into a draft.
4. Try the files, write what is new, and publish the draft.

## Before the first public commit

- [ ] Check any employment contract for rules about side projects and ownership
- [ ] Check the name Niteni for conflicts: GitHub, domains, trademarks
- [ ] Make sure the history contains no private data
- [x] Turn on private vulnerability reporting on GitHub
- [x] Add the licenses of all compiled-in libraries to the downloads

## Open questions

- Which browsers must be supported, beyond current Chrome, Edge, Firefox and Safari?
- Is a separate desktop window wanted? Tauri could add one without rewriting the app.
- Which scan formats come after nmap?
- Which report templates come first, besides a formal memo?
