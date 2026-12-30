CREATE TABLE asset (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (name <> ''),
    kind       TEXT NOT NULL CHECK (kind IN ('host', 'domain', 'application', 'other')),
    owner      TEXT CHECK (owner <> ''),
    exposure   TEXT NOT NULL CHECK (exposure IN ('internet', 'internal', 'unknown')),
    note       TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE TABLE assessment (
    id             INTEGER PRIMARY KEY,
    title          TEXT NOT NULL CHECK (title <> ''),
    goal           TEXT NOT NULL,
    scope          TEXT NOT NULL,
    attack_version TEXT NOT NULL,
    created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

-- One row for each check that was ticked. The checks themselves are in niteni-core.
CREATE TABLE assessment_check (
    assessment_id INTEGER NOT NULL REFERENCES assessment (id) ON DELETE CASCADE,
    key           TEXT NOT NULL,
    ticked_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    PRIMARY KEY (assessment_id, key)
) STRICT, WITHOUT ROWID;

-- The test log. It goes away with its assessment, but keeps its asset in place.
CREATE TABLE test (
    id            INTEGER PRIMARY KEY,
    assessment_id INTEGER NOT NULL REFERENCES assessment (id) ON DELETE CASCADE,
    asset_id      INTEGER NOT NULL REFERENCES asset (id) ON DELETE RESTRICT,
    technique     TEXT NOT NULL,
    tactic        TEXT NOT NULL,
    activity      TEXT NOT NULL CHECK (activity <> ''),
    outcome       TEXT NOT NULL
                  CHECK (outcome IN ('prevented', 'detected', 'logged', 'unchecked', 'missed')),
    seen          TEXT NOT NULL,
    happened_at   TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX test_by_assessment ON test (assessment_id, happened_at);
CREATE INDEX test_by_asset ON test (asset_id, happened_at);
CREATE INDEX test_by_technique ON test (technique);
