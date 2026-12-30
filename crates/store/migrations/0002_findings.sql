-- A finding stays when its assessment is deleted: the weakness is still there.
CREATE TABLE finding (
    id            INTEGER PRIMARY KEY,
    assessment_id INTEGER REFERENCES assessment (id) ON DELETE SET NULL,
    test_id       INTEGER REFERENCES test (id) ON DELETE SET NULL,
    title         TEXT NOT NULL CHECK (title <> ''),
    severity      TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
    technique     TEXT CHECK (technique <> ''),
    owner         TEXT CHECK (owner <> ''),
    due           TEXT CHECK (due <> ''),
    problem       TEXT NOT NULL,
    impact        TEXT NOT NULL,
    proof         TEXT NOT NULL,
    fix           TEXT NOT NULL,
    sources       TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX finding_by_assessment ON finding (assessment_id);
CREATE INDEX finding_by_test ON finding (test_id);

CREATE TABLE finding_asset (
    finding_id INTEGER NOT NULL REFERENCES finding (id) ON DELETE CASCADE,
    asset_id   INTEGER NOT NULL REFERENCES asset (id) ON DELETE RESTRICT,
    PRIMARY KEY (finding_id, asset_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX finding_by_asset ON finding_asset (asset_id);

-- What happened to a finding, in order. Its status follows from the newest step, so
-- it isn't saved anywhere. The rules are in niteni-core.
CREATE TABLE finding_step (
    id         INTEGER PRIMARY KEY,
    finding_id INTEGER NOT NULL REFERENCES finding (id) ON DELETE CASCADE,
    kind       TEXT NOT NULL CHECK (kind IN ('fix_reported', 'retest_passed', 'retest_failed',
                                             'risk_accepted', 'reopened')),
    note       TEXT NOT NULL,
    person     TEXT CHECK (person <> ''),
    review_on  TEXT CHECK (review_on <> ''),
    at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    -- An accepted risk always says who accepted it, and when to look again.
    CHECK ((kind = 'risk_accepted') = (person IS NOT NULL AND review_on IS NOT NULL))
) STRICT;

CREATE INDEX finding_step_by_finding ON finding_step (finding_id, id);

-- Files that prove a finding or a test. `data` comes last, so that reading the other
-- columns never touches it.
CREATE TABLE evidence (
    id         INTEGER PRIMARY KEY,
    finding_id INTEGER REFERENCES finding (id) ON DELETE CASCADE,
    test_id    INTEGER REFERENCES test (id) ON DELETE CASCADE,
    name       TEXT NOT NULL CHECK (name <> ''),
    kind       TEXT NOT NULL CHECK (kind IN ('picture', 'text', 'other')),
    size       INTEGER NOT NULL,
    sha256     TEXT NOT NULL,
    added_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    data       BLOB NOT NULL,
    CHECK ((finding_id IS NULL) <> (test_id IS NULL))
) STRICT;

CREATE INDEX evidence_by_finding ON evidence (finding_id);
CREATE INDEX evidence_by_test ON evidence (test_id);

-- Your own write-ups. The ones that ship with Niteni are in content/write-ups.
CREATE TABLE write_up (
    id         INTEGER PRIMARY KEY,
    title      TEXT NOT NULL CHECK (title <> ''),
    severity   TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
    technique  TEXT NOT NULL,
    problem    TEXT NOT NULL CHECK (problem <> ''),
    impact     TEXT NOT NULL,
    fix        TEXT NOT NULL,
    sources    TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;
