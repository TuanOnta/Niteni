CREATE TABLE cve (
    id           INTEGER PRIMARY KEY,
    name         TEXT NOT NULL UNIQUE CHECK (name LIKE 'CVE-%'),
    title        TEXT NOT NULL,
    summary      TEXT NOT NULL,
    vector       TEXT NOT NULL,
    exploitation TEXT NOT NULL CHECK (exploitation IN ('unknown', 'no_sign', 'proof', 'active')),
    kev_added    TEXT CHECK (kev_added <> ''),
    epss         REAL CHECK (epss BETWEEN 0 AND 100),
    affected     TEXT NOT NULL,
    sources      TEXT NOT NULL,
    note         TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

-- What is known about each asset that may have a vulnerability.
CREATE TABLE cve_asset (
    cve_id     INTEGER NOT NULL REFERENCES cve (id) ON DELETE CASCADE,
    asset_id   INTEGER NOT NULL REFERENCES asset (id) ON DELETE CASCADE,
    state      TEXT NOT NULL CHECK (state IN ('unchecked', 'affected', 'fixed', 'unaffected')),
    note       TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    PRIMARY KEY (cve_id, asset_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX cve_by_asset ON cve_asset (asset_id);

-- A copy of CISA's list of vulnerabilities that attackers use.
CREATE TABLE kev (
    name  TEXT PRIMARY KEY,
    added TEXT NOT NULL
) STRICT, WITHOUT ROWID;

-- Single facts that Niteni remembers about itself, such as the last backup.
CREATE TABLE setting (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
) STRICT, WITHOUT ROWID;
