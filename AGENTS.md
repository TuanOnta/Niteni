# Working on Niteni

Niteni is a local, encrypted workspace for security assessments, used by one person
who may take the red side, the blue side or both. Rust server, React web app, one
program. Read this file first. It is short on purpose.

**Niteni isn't finished.** [handover/README.md](handover/README.md) says what is done, what
comes next and how the lessons are written.

## Never break these

1. **Only invented data.** No real names, companies, hosts, findings or credentials
   in code, tests, screenshots, commits or comments. Domains end in `example.test`.
2. **Niteni records and explains. It never attacks.** No scanning, exploiting or
   bypassing. No ready-to-use exploits or malware. Explaining a technique is fine.
3. **Nothing leaves the computer.** No telemetry, no fonts or scripts from other
   servers, no request that the user didn't ask for.
4. **Nothing readable on the disk.** No plain database, log, cache or temporary file
   with user data. Nothing the user typed goes into an address or a page title,
   because browsers keep their history unencrypted.
5. **Never edit something that shipped:** migrations, ATT&CK versions, check keys.
   Add a new one.

## Commands

| | |
| --- | --- |
| `just check` | Formatting, lints, types, rules. Run it before you say you are done. |
| `just e2e` | The real program in a real browser, with accessibility checks. |
| `just server` and `just web` | Development, in two terminals. |
| `just fix` | Formatting. |

One Rust test: `cargo test -p niteni-core stage`. One web test:
`npx vitest run matrix` in `web/`. One browser test: `npx playwright test vault`.

## How to work

- **Small change:** make it, test it, run `just check`.
- **Bigger change:** write a plan of a few lines first, then wait for a yes. Always
  do this for: the database, anything in `docs/security.md`, a product rule, the
  colours and motifs, or a new dependency.
- Do what was asked and nothing extra. Mention other problems, don't fix them on the
  side.
- Say what you tested and what you didn't. "Should work" is not a result.
- A product rule that isn't written in `docs/product.md` doesn't exist yet. Ask.

## Where things go

| Part | Holds | Must not |
| --- | --- | --- |
| `crates/core` | Every rule and data type | Touch the database, files or network |
| `crates/store` | All SQL and the encryption | Decide rules. It asks `core`. |
| `crates/content` | Reading everything in `content` | Know the user's data |
| `crates/report` | Records as a web page or Excel file | Load data |
| `crates/app` | HTTP, sessions, startup | Contain SQL or rules |
| `web/src/api` | Requests and generated types | Be edited by hand (`types.ts`) |
| `web/src/batik` | The motifs | Know about assessments or assets |
| `web/src/ui` | Shared controls | Load data |
| `web/src/features` | One folder for each area | Work out rules. The server sends them. |
| `content` | Lessons, write-ups and report templates as Markdown | Contain code that runs |

## Conventions

- **Names say what a thing is for.** Prefer a clear name over a comment. Comments
  explain why, never what.
- **Inputs become checked types.** `AssetInput::check()` gives a `CheckedAsset`, and
  only that can be saved. Report every problem at once, next to its field.
- **A blocked action explains what is missing.** Return `Blocked("...")`, never a
  bare refusal.
- **No `unwrap`, `expect` or `panic!`** outside tests. `unsafe` is forbidden.
- **Unknown is never safe.** "Not checked" must not look like "fine".
- **Tests read like sentences:** `no_test_is_logged_before_the_scope_is_approved`.
- **Texts people read:** plain English, short sentences, no jargon, no blame. Say
  what to do next.

The web app has a few more rules in [web/AGENTS.md](web/AGENTS.md).

## Read before you change

| Before changing | Read |
| --- | --- |
| Rules, stages, results | [docs/product.md](docs/product.md) |
| Crates, API, database | [docs/architecture.md](docs/architecture.md) |
| Encryption, sessions, headers, imports | [docs/security.md](docs/security.md) |
| Anything people see | [docs/design.md](docs/design.md) |
| Lessons | [content/README.md](content/README.md) |
| Something that looks odd | [docs/decisions.md](docs/decisions.md) |

What to build next is in [docs/roadmap.md](docs/roadmap.md).
