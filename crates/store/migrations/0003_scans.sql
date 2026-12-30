-- Results of port scans that another program made. The original file is kept, packed, so
-- that nothing it said is ever lost.
CREATE TABLE scan (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL CHECK (name <> ''),
    sha256      TEXT NOT NULL UNIQUE,
    scanner     TEXT NOT NULL,
    args        TEXT NOT NULL,
    started_at  TEXT,
    finished_at TEXT,
    ranges      TEXT NOT NULL,
    tried       INTEGER NOT NULL,
    imported_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    original    BLOB NOT NULL
) STRICT;

CREATE TABLE scan_host (
    id       INTEGER PRIMARY KEY,
    scan_id  INTEGER NOT NULL REFERENCES scan (id) ON DELETE CASCADE,
    asset_id INTEGER REFERENCES asset (id) ON DELETE SET NULL,
    address  TEXT NOT NULL COLLATE NOCASE,
    name     TEXT COLLATE NOCASE CHECK (name <> '')
) STRICT;

CREATE INDEX scan_host_by_scan ON scan_host (scan_id);
CREATE INDEX scan_host_by_asset ON scan_host (asset_id);
CREATE INDEX scan_host_by_name ON scan_host (name);
CREATE INDEX scan_host_by_address ON scan_host (address);

CREATE TABLE scan_port (
    host_id  INTEGER NOT NULL REFERENCES scan_host (id) ON DELETE CASCADE,
    number   INTEGER NOT NULL CHECK (number BETWEEN 0 AND 65535),
    protocol TEXT NOT NULL,
    state    TEXT NOT NULL,
    service  TEXT NOT NULL,
    product  TEXT NOT NULL,
    -- The versions of TLS, with a comma between them.
    tls      TEXT NOT NULL,
    weakest  TEXT,
    PRIMARY KEY (host_id, number, protocol)
) STRICT, WITHOUT ROWID;
