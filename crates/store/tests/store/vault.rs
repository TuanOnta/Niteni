//! Proves that the database is encrypted, and that nothing gets lost.

use std::{fs, path::Path};

use niteni_core::{Checked, assessment::AssessmentInput};
use niteni_store::{Passphrase, StoreError, Vault};
use rusqlite::Connection;

const CANARY: &str = "canary-host-7f3a.example";

fn passphrase(text: &str) -> Passphrase {
    Passphrase::new(text.to_owned())
}

fn good() -> Passphrase {
    passphrase("four random words here")
}

fn canary() -> Checked<AssessmentInput> {
    AssessmentInput {
        title: CANARY.to_owned(),
        goal: String::new(),
        scope: String::new(),
    }
    .check()
    .unwrap()
}

/// Looks for text in every file of a folder, including SQLite's side files.
fn folder_contains(dir: &Path, text: &str) -> bool {
    fs::read_dir(dir).unwrap().any(|entry| {
        let bytes = fs::read(entry.unwrap().path()).unwrap();
        bytes
            .windows(text.len())
            .any(|part| part == text.as_bytes())
    })
}

#[test]
fn nothing_on_disk_is_readable() {
    let dir = tempfile::tempdir().unwrap();
    let vault = Vault::in_dir(dir.path());

    let store = vault.create(&good()).unwrap();
    store.add_assessment(&canary()).unwrap();
    assert!(!folder_contains(dir.path(), CANARY), "while open");
    drop(store);
    assert!(!folder_contains(dir.path(), CANARY), "after closing");

    let header = fs::read(vault.file()).unwrap();
    assert!(!header.starts_with(b"SQLite format 3"));
}

#[test]
fn the_canary_check_would_notice_a_plain_database() {
    // Guards the test above: it must be able to fail.
    let dir = tempfile::tempdir().unwrap();
    let conn = Connection::open(dir.path().join("plain.db")).unwrap();
    conn.execute_batch(&format!(
        "CREATE TABLE t (x TEXT); INSERT INTO t VALUES ('{CANARY}');"
    ))
    .unwrap();
    assert!(folder_contains(dir.path(), CANARY));
}

#[test]
fn a_wrong_passphrase_opens_nothing() {
    let dir = tempfile::tempdir().unwrap();
    let vault = Vault::in_dir(dir.path());
    vault.create(&good()).unwrap();

    for wrong in ["four random words her", "Four random words here", " ", ""] {
        assert!(
            matches!(
                vault.open(&passphrase(wrong)),
                Err(StoreError::WrongPassphrase)
            ),
            "{wrong:?}"
        );
    }
    assert!(vault.open(&good()).is_ok());
}

#[test]
fn passphrases_are_used_exactly_as_typed() {
    for text in [
        "it's a \"quoted\" phrase",
        "'; DROP TABLE assessment; --",
        "  spaces at both ends  ",
        "back\\slash and 100% _",
        "kata sandi 漢字 🔑 rahasia",
    ] {
        let dir = tempfile::tempdir().unwrap();
        let vault = Vault::in_dir(dir.path());
        vault.create(&passphrase(text)).unwrap();
        assert!(vault.open(&passphrase(text)).is_ok(), "{text:?}");
        assert!(vault.open(&passphrase(text.trim())).is_err() || text.trim() == text);
    }
}

#[test]
fn a_short_passphrase_creates_nothing() {
    let dir = tempfile::tempdir().unwrap();
    let vault = Vault::in_dir(dir.path());
    assert!(matches!(
        vault.create(&passphrase("too short")),
        Err(StoreError::Invalid(_))
    ));
    assert!(!vault.exists());
}

#[test]
fn an_existing_database_is_never_overwritten() {
    let dir = tempfile::tempdir().unwrap();
    let vault = Vault::in_dir(dir.path());
    vault
        .create(&good())
        .unwrap()
        .add_assessment(&canary())
        .unwrap();

    assert!(matches!(
        vault.create(&passphrase("a different long passphrase")),
        Err(StoreError::AlreadyExists)
    ));
    let store = vault.open(&good()).unwrap();
    assert_eq!(store.assessments().unwrap().len(), 1);
}

#[test]
fn opening_before_creating_says_so() {
    let dir = tempfile::tempdir().unwrap();
    let vault = Vault::in_dir(dir.path());
    assert!(matches!(vault.open(&good()), Err(StoreError::Missing)));
    assert!(!vault.exists());
}

#[test]
fn a_backup_is_encrypted_and_restores_everything() {
    let old = tempfile::tempdir().unwrap();
    let copies = tempfile::tempdir().unwrap();
    let new = tempfile::tempdir().unwrap();
    let copy = copies.path().join("copy.niteni");

    let store = Vault::in_dir(old.path()).create(&good()).unwrap();
    let saved = store.add_assessment(&canary()).unwrap();
    store.backup_to(&copy).unwrap();
    assert!(!folder_contains(copies.path(), CANARY));

    let vault = Vault::in_dir(new.path());
    let restored = vault.restore(&copy, &good()).unwrap();
    assert_eq!(restored.assessment(saved.id).unwrap(), saved);
    assert!(vault.exists());
}

#[test]
fn restoring_refuses_anything_that_is_not_a_backup() {
    let files = tempfile::tempdir().unwrap();
    let garbage = files.path().join("photo.jpg");
    fs::write(&garbage, vec![7u8; 8_192]).unwrap();

    let plain = files.path().join("plain.db");
    Connection::open(&plain)
        .unwrap()
        .execute_batch("CREATE TABLE t (x TEXT);")
        .unwrap();

    // Encrypted with the right passphrase, but made by another program.
    let foreign = files.path().join("foreign.db");
    let conn = Connection::open(&foreign).unwrap();
    conn.pragma_update(None, "key", "four random words here")
        .unwrap();
    conn.execute_batch("CREATE TABLE t (x TEXT);").unwrap();
    drop(conn);

    let dir = tempfile::tempdir().unwrap();
    let vault = Vault::in_dir(dir.path());
    for file in [garbage, plain, foreign] {
        assert!(
            matches!(
                vault.restore(&file, &good()),
                Err(StoreError::WrongPassphrase)
            ),
            "{file:?}"
        );
        assert!(file.exists(), "a refused file must stay where it is");
        assert!(!vault.exists());
    }
}

#[test]
fn restoring_never_replaces_existing_data() {
    let dir = tempfile::tempdir().unwrap();
    let copies = tempfile::tempdir().unwrap();
    let copy = copies.path().join("copy.niteni");
    let vault = Vault::in_dir(dir.path());
    let store = vault.create(&good()).unwrap();
    store.backup_to(&copy).unwrap();
    store.add_assessment(&canary()).unwrap();

    assert!(matches!(
        vault.restore(&copy, &good()),
        Err(StoreError::AlreadyExists)
    ));
    assert_eq!(store.assessments().unwrap().len(), 1);
}

#[cfg(unix)]
#[test]
fn other_users_cannot_read_the_file() {
    use std::os::unix::fs::PermissionsExt;

    let parent = tempfile::tempdir().unwrap();
    let dir = parent.path().join("niteni");
    let vault = Vault::in_dir(&dir);
    vault.create(&good()).unwrap();
    let mode = |path: &Path| fs::metadata(path).unwrap().permissions().mode() & 0o777;
    assert_eq!(mode(&dir), 0o700);
    assert_eq!(mode(vault.file()), 0o600);
}
