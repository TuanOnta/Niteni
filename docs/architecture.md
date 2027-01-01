# How Niteni is built

Niteni is one program. It serves a web page to the browser on the same computer, and
keeps everything in one encrypted file.

```mermaid
flowchart LR
  subgraph computer["Your computer"]
    browser["Browser<br>web app"] -- "HTTP on 127.0.0.1" --> app
    subgraph program["niteni"]
      app["app<br>HTTP, sessions"] --> store["store<br>SQL, encryption"]
      app --> core["core<br>rules, types"]
      store --> core
    end
    store --> file[("niteni.db<br>encrypted")]
  end
```

## The parts

| Part | Holds | Must not |
| --- | --- | --- |
| [`crates/core`](../crates/core) | Every rule and data type, and the ATT&CK data | Touch the database, files or network |
| [`crates/store`](../crates/store) | All SQL, the encryption, backups | Decide rules. It asks `core`. |
| [`crates/content`](../crates/content) | Reading lessons, films with their voices, areas, paths, write-ups and report templates | Know about the user's data |
| [`crates/report`](../crates/report) | Turning records into a web page, an Excel file or notes | Load data |
| [`crates/app`](../crates/app) | The web server, sessions, startup | Contain SQL or rules |
| [`web`](../web) | The web app | Work out rules. The server sends them. |
| [`content`](../content) | Lessons, films, write-ups and report templates, as plain text | Contain code that runs |

The parts only point one way: `app` uses all the others, they use `core`, and `core` uses
none of them. That is why every rule can be tested without a database.

## One change, from click to disk

Someone logs a test:

1. The form sends `POST /api/assessments/3/tests` with what was typed.
2. `app` checks that the request comes from Niteni's own page and has a valid
   session. See [security.md](security.md).
3. `store` opens a transaction and loads what is known about the assessment.
4. `core` decides. `Progress::may_log_tests` says whether the scope is approved, and
   `TestInput::check` turns the input into a `CheckedTest`, or lists what to fix.
5. `store` saves it. Only checked types can be saved.
6. The answer is the whole assessment, with new stages and a new matrix, so the page
   shows the change at once.

If anything fails, the transaction is undone and nothing changes.

## The API

The web app is the only user of the API, so it can change at any time.

- The types are written in Rust, and `cargo test` turns them into
  `web/src/api/types.ts`. When the two disagree, the web app stops compiling.
- Every error has the same shape: a `code` for the program, a `message` for people,
  and the `fields` to fix. The messages can be shown as they are.

| Address | For |
| --- | --- |
| `/api/vault` | Create, unlock, lock, back up, restore |
| `/api/assessments` | Assessments, their checklists, logging tests |
| `/api/tests` | Changing tests, and finding them by technique |
| `/api/attack` | The ATT&CK matrix and its colours |
| `/api/findings`, `/api/write-ups`, `/api/evidence` | Findings, their history and their files |
| `/api/scans` | Importing and comparing scans |
| `/api/places` | Names of hosts, websites and applications that are in use, as suggestions |
| `/api/detections`, `/api/queries` | The detection backlog and the query library |
| `/api/reports` | Templates, previews and exports, and everything as notes |
| `/api/work`, `/api/follow-ups` | The Today page, the work log and what others owe you |
| `/api/learn` | Lessons, areas, role paths and your progress |

## The database

SQLite with SQLCipher, in one file. The layout is in
[`crates/store/migrations`](../crates/store/migrations). When Niteni opens an older
file, it runs the migrations that file hasn't had yet. It refuses a file from a newer
version, instead of guessing.

The tables `asset`, `cve`, `cve_asset` and `kev` are older than the program is now. Only
the names in `asset` are still used. The rest is what people saved before, and nothing
reads it any more.

What can be worked out isn't saved. Stages and matrix colours are calculated from the
ticked checks and the test log each time, so they can't get out of step.

## ATT&CK versions

MITRE publishes new versions, and techniques get new names and IDs. Every assessment
remembers its version, and old versions stay in the program. To add one, download the
Enterprise file from
[MITRE's repository](https://github.com/mitre-attack/attack-stix-data) and run:

```sh
node scripts/update-attack.mjs enterprise-attack.json
```

Then add the version to [`attack.rs`](../crates/core/src/attack.rs) and make it
`CURRENT`.

## Tests

| Where | What it proves |
| --- | --- |
| `crates/core` | Every rule, one at a time |
| `crates/store/tests` | Nothing readable on the disk, backups restore, rules hold in the database |
| `crates/app/tests` | The API, sessions, and that other websites get nothing |
| `crates/content` | Every lesson and every film can be read, and everything in them exists |
| `web/src/**/*.test.ts` | Searching, colours that can be read, lessons that point to real techniques, and films in which everything fits and nobody speaks at the same time |
| `web/e2e` | The real program in a real browser, with accessibility checks |
