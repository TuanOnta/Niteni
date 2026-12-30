# Security

## Report a problem

Please don't open a public issue. Use **Report a vulnerability** on the Security tab
of this repository instead, so that it can be fixed before it is known.

Tell us what you did, what happened, and which version you used. Never attach your
real database, not even an encrypted one.

You get a first answer within a week. If the problem is real, you are named in the
release notes, unless you'd rather not be.

## What counts

Anything that breaks a promise in [docs/security.md](docs/security.md). For example:

- Something readable from the database on the disk.
- Another website or another computer that gets an answer from Niteni.
- A way in without the passphrase.
- An imported file that runs code or reads other files.

## Supported versions

Only the newest version gets fixes for now.
