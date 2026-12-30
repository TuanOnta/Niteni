//! Creating, opening, backing up and restoring the encrypted file.

use std::{
    fs,
    path::{Path, PathBuf},
    time::Duration,
};

use jiff::{Timestamp, ZonedDateTime};
use niteni_core::Date;
use rusqlite::{Connection, OpenFlags, OptionalExtension, functions::FunctionFlags};

use crate::{Passphrase, StoreError, migrate, settings::LAST_BACKUP};

const FILE_NAME: &str = "niteni.db";

/// Marks the file as Niteni's. The four bytes spell "NITE".
const APPLICATION_ID: i32 = 0x4E49_5445;

/// The place where the encrypted file lives. It may not exist yet.
#[derive(Debug, Clone)]
pub struct Vault {
    file: PathBuf,
}

impl Vault {
    /// Points at the database in a folder.
    pub fn in_dir(dir: &Path) -> Self {
        Self {
            file: dir.join(FILE_NAME),
        }
    }

    /// The full path of the encrypted file.
    pub fn file(&self) -> &Path {
        &self.file
    }

    /// The folder that holds the encrypted file.
    pub fn dir(&self) -> &Path {
        self.file.parent().unwrap_or(Path::new("."))
    }

    /// True once a database has been created or restored.
    pub fn exists(&self) -> bool {
        self.file.exists()
    }

    /// Creates the folder if needed and keeps other users out of it.
    pub fn prepare_dir(&self) -> Result<(), StoreError> {
        let dir = self.dir();
        if !dir.exists() {
            fs::create_dir_all(dir)?;
            only_owner(dir, 0o700)?;
        }
        Ok(())
    }

    /// Creates a new encrypted database. An existing one is never overwritten.
    pub fn create(&self, passphrase: &Passphrase) -> Result<Store, StoreError> {
        passphrase.check_strength()?;
        if self.exists() {
            return Err(StoreError::AlreadyExists);
        }
        self.prepare_dir()?;

        let created = connect(&self.file, passphrase, OpenFlags::SQLITE_OPEN_CREATE)
            .and_then(|conn| {
                conn.pragma_update(None, "application_id", APPLICATION_ID)?;
                Ok(conn)
            })
            .and_then(Store::prepare);
        if created.is_err() {
            // Don't leave half a database behind, or the next try would fail.
            let _ = fs::remove_file(&self.file);
        }
        let store = created?;
        only_owner(&self.file, 0o600)?;
        Ok(store)
    }

    /// Opens the database with its passphrase.
    pub fn open(&self, passphrase: &Passphrase) -> Result<Store, StoreError> {
        if !self.exists() {
            return Err(StoreError::Missing);
        }
        connect(&self.file, passphrase, OpenFlags::empty()).and_then(Store::prepare)
    }

    /// Puts a backup in place, after proving that it opens and is intact.
    ///
    /// `backup` is moved, so pass a temporary copy in the same folder.
    pub fn restore(&self, backup: &Path, passphrase: &Passphrase) -> Result<Store, StoreError> {
        if self.exists() {
            return Err(StoreError::AlreadyExists);
        }
        let conn = connect(backup, passphrase, OpenFlags::empty())?;
        let application_id: i32 =
            conn.pragma_query_value(None, "application_id", |row| row.get(0))?;
        let health: String = conn.pragma_query_value(None, "quick_check", |row| row.get(0))?;
        if application_id != APPLICATION_ID || health != "ok" {
            return Err(StoreError::WrongPassphrase);
        }
        drop(conn);

        fs::rename(backup, &self.file)?;
        only_owner(&self.file, 0o600)?;
        self.open(passphrase)
    }
}

/// An open database.
///
/// Dropping it closes the file and forgets the key.
#[derive(Debug)]
pub struct Store {
    pub(crate) conn: Connection,
    /// Only set by tests.
    pretended: Option<Date>,
}

impl Store {
    fn prepare(mut conn: Connection) -> Result<Self, StoreError> {
        conn.busy_timeout(Duration::from_secs(5))?;
        conn.pragma_update(None, "journal_mode", "WAL")?;
        conn.pragma_update(None, "synchronous", "NORMAL")?;
        conn.pragma_update(None, "foreign_keys", true)?;
        // Temporary data must not reach the disk unencrypted.
        conn.pragma_update(None, "temp_store", "MEMORY")?;
        // SQLite's own lower() only knows the letters A to Z.
        conn.create_scalar_function(
            "fold",
            1,
            FunctionFlags::SQLITE_UTF8 | FunctionFlags::SQLITE_DETERMINISTIC,
            |ctx| Ok(ctx.get::<String>(0)?.to_lowercase()),
        )?;
        migrate::run(&mut conn)?;
        Ok(Self {
            conn,
            pretended: None,
        })
    }

    /// The day on the calendar of this computer. Dates such as "due today" follow the
    /// clock on the wall, not UTC.
    pub fn today(&self) -> Date {
        self.pretended
            .unwrap_or_else(|| ZonedDateTime::now().date())
    }

    /// This moment, in UTC and written like every saved moment.
    pub(crate) fn now(&self) -> String {
        Timestamp::now().strftime("%Y-%m-%dT%H:%M:%SZ").to_string()
    }

    /// Pretends that it is another day, so that tests don't depend on the clock.
    pub fn pretend_today(&mut self, day: Date) {
        self.pretended = Some(day);
    }

    /// Deletes one record. `statement` is always written in this crate, never taken
    /// from anyone's input.
    pub(crate) fn delete_one(&self, statement: &'static str, id: i64) -> Result<(), StoreError> {
        match self.conn.execute(statement, [id])? {
            0 => Err(StoreError::NotFound),
            _ => Ok(()),
        }
    }

    /// Runs several changes that are saved together or not at all.
    pub(crate) fn in_one_go<T>(
        &self,
        work: impl FnOnce(&Self) -> Result<T, StoreError>,
    ) -> Result<T, StoreError> {
        let tx = self.conn.unchecked_transaction()?;
        let result = work(self)?;
        tx.commit()?;
        Ok(result)
    }

    /// Writes a complete copy, encrypted with the same passphrase.
    ///
    /// The target must not exist yet.
    pub fn backup_to(&self, target: &Path) -> Result<(), StoreError> {
        let target = target
            .to_str()
            .ok_or_else(|| std::io::Error::other("the backup path is not valid text"))?;
        self.conn.execute("VACUUM INTO ?1", [target])?;
        self.remember(LAST_BACKUP, &self.now())
    }
}

/// Opens a file and proves that the key fits before anything else happens.
fn connect(
    file: &Path,
    passphrase: &Passphrase,
    extra: OpenFlags,
) -> Result<Connection, StoreError> {
    // SQLCipher treats an empty key as "don't encrypt".
    if passphrase.expose().is_empty() {
        return Err(StoreError::WrongPassphrase);
    }

    let flags = OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_NO_MUTEX | extra;
    let conn = Connection::open_with_flags(file, flags)?;
    // A wrong passphrase is reported below, so SQLCipher needn't print it too.
    conn.pragma_update(None, "cipher_log_level", "NONE")?;
    conn.pragma_update(None, "key", passphrase.expose())?;

    // Plain SQLite accepts `PRAGMA key`, ignores it and writes readable data.
    // Refuse to continue unless SQLCipher answers.
    let cipher: Option<String> = conn
        .query_row("PRAGMA cipher_version", [], |row| row.get(0))
        .optional()?;
    if cipher.is_none_or(|version| version.is_empty()) {
        return Err(StoreError::NoEncryption);
    }

    // The key is only tested when something is read.
    conn.query_row("SELECT count(*) FROM sqlite_master", [], |_| Ok(()))?;
    Ok(conn)
}

#[cfg(unix)]
fn only_owner(path: &Path, mode: u32) -> Result<(), StoreError> {
    use std::os::unix::fs::PermissionsExt;
    fs::set_permissions(path, fs::Permissions::from_mode(mode))?;
    Ok(())
}

/// Windows keeps other users out of the profile folder by default.
#[cfg(not(unix))]
fn only_owner(_path: &Path, _mode: u32) -> Result<(), StoreError> {
    Ok(())
}
