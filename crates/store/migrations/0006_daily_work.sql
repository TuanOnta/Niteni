-- What you did yourself. Everything else in the work log comes from the other tables.
CREATE TABLE work_entry (
    id INTEGER PRIMARY KEY,
    text TEXT NOT NULL CHECK (text <> ''),
    at   TEXT NOT NULL
) STRICT;

CREATE INDEX work_entry_by_time ON work_entry (at);

CREATE TABLE follow_up (
    id         INTEGER PRIMARY KEY,
    what       TEXT NOT NULL CHECK (what <> ''),
    person     TEXT NOT NULL CHECK (person <> ''),
    due        TEXT NOT NULL CHECK (due <> ''),
    note       TEXT NOT NULL,
    finding_id INTEGER REFERENCES finding (id) ON DELETE SET NULL,
    cve_id     INTEGER REFERENCES cve (id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX follow_up_by_finding ON follow_up (finding_id);
CREATE INDEX follow_up_by_cve ON follow_up (cve_id);

-- Every time that someone was asked again. One without a new day means that it is done.
CREATE TABLE follow_up_ask (
    id           INTEGER PRIMARY KEY,
    follow_up_id INTEGER NOT NULL REFERENCES follow_up (id) ON DELETE CASCADE,
    note         TEXT NOT NULL,
    due          TEXT CHECK (due <> ''),
    at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX follow_up_ask_by_follow_up ON follow_up_ask (follow_up_id, id);

-- The query library. Niteni keeps the text and never runs it.
CREATE TABLE query (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL CHECK (name <> ''),
    language   TEXT NOT NULL CHECK (language <> ''),
    text       TEXT NOT NULL CHECK (text <> ''),
    note       TEXT NOT NULL,
    used_at    TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE TABLE query_technique (
    query_id  INTEGER NOT NULL REFERENCES query (id) ON DELETE CASCADE,
    technique TEXT NOT NULL,
    PRIMARY KEY (query_id, technique)
) STRICT, WITHOUT ROWID;

CREATE TABLE detection (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL CHECK (name <> ''),
    technique  TEXT NOT NULL CHECK (technique <> ''),
    look_for   TEXT NOT NULL,
    needs      TEXT NOT NULL,
    query_id   INTEGER REFERENCES query (id) ON DELETE SET NULL,
    test_id    INTEGER REFERENCES test (id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX detection_by_test ON detection (test_id);

-- How a detection moved on, in order. The newest one says where it is. The rules are in
-- niteni-core.
CREATE TABLE detection_step (
    id           INTEGER PRIMARY KEY,
    detection_id INTEGER NOT NULL REFERENCES detection (id) ON DELETE CASCADE,
    stage        TEXT NOT NULL CHECK (stage IN ('idea', 'building', 'testing', 'live')),
    at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX detection_step_by_detection ON detection_step (detection_id, id);
