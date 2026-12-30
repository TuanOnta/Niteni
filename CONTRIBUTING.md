# Contributing

Thank you for helping. This page has everything you need to make a change.

## Three rules

1. **Use only invented data.** Names, hosts, findings and screenshots must be made
   up, in code, tests, issues and commit messages. Use `example.test` for domains.
2. **Niteni explains, it doesn't arm.** Every technique may be explained in full,
   from both sides. Ready-to-use exploits, malware and real targets don't belong
   here. A lesson that leaves something out says so.
3. **Start with an issue** for anything bigger than a small fix, so that nobody
   does work that can't be used.

## Set up

Install the tools from the [README](README.md#install), and optionally
[just](https://just.systems) for the short commands.

```sh
just setup      # once: web packages and a browser for the tests
just server     # terminal 1: the server
just web        # terminal 2: the web app, on http://localhost:5173
```

The page reloads by itself when you change something in `web/`. After a change in
`crates/`, start the server again.

To keep your own data out of the way while you work, use another folder:
`cargo run -- --no-open --data-dir /tmp/niteni-dev`.

## Before you open a pull request

```sh
just check      # formatting, lints, types and rules
just e2e        # the real program in a real browser
```

Without `just`, the same commands are in the [justfile](justfile).

- Every rule needs a test. A rule that decides how the app behaves belongs in
  `crates/core`.
- If the API types changed, commit `web/src/api/types.ts` too. `just check` writes it.
- For anything people can see, add a screenshot in both themes.

How the parts fit together is in [docs/architecture.md](docs/architecture.md). How
things should look is in [docs/design.md](docs/design.md).

## Write a lesson

Lessons are plain Markdown in [content/](content/README.md), so you need no tools
beyond a text editor.

## License of your work

By contributing you agree that your code is under the Apache License 2.0, and your
lessons are under CC BY 4.0.
