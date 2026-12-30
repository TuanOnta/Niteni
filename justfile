# Short names for the commands you need. Run `just` to see them.

set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

_default:
    @just --list --unsorted

# Install the web packages and the browser for the tests
[working-directory: 'web']
setup:
    npm ci
    npx playwright install chromium

# Start the server for development. Also run `just web` in a second terminal
server:
    cargo run -- --no-open

# Start the web app for development, on http://localhost:5173
[working-directory: 'web']
web:
    npm run dev

# Check formatting, lints, types and rules. Do this before every commit
check: _check-rust _check-web

_check-rust:
    cargo fmt --all --check
    cargo clippy --workspace --all-targets -- -D warnings
    cargo test --workspace

[working-directory: 'web']
_check-web:
    npm run lint
    npm run typecheck
    npm test

# Test the real program in a real browser
[working-directory: 'web']
e2e: _build-web
    cargo build
    npm run e2e

# Build the program as one file: target/release/niteni
build: _build-web
    cargo build --release

[working-directory: 'web']
_build-web:
    npm run build

# Fix formatting and simple lints
[working-directory: 'web']
fix:
    cargo fmt --all
    npm run format
