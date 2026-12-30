-- What you did with the lessons. The lessons themselves are in the content folder, and
-- `lesson` is the name of a file there.

-- Every time that all questions of a lesson were answered. When to repeat it follows from
-- these. The rules are in niteni-core.
CREATE TABLE lesson_attempt (
    id      INTEGER PRIMARY KEY,
    lesson  TEXT NOT NULL CHECK (lesson <> ''),
    -- What the lesson was called then, for the work log.
    title   TEXT NOT NULL CHECK (title <> ''),
    correct INTEGER NOT NULL,
    asked   INTEGER NOT NULL CHECK (asked > 0 AND correct BETWEEN 0 AND asked),
    at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;

CREATE INDEX lesson_attempt_by_lesson ON lesson_attempt (lesson, id);

CREATE TABLE lesson_note (
    lesson       TEXT PRIMARY KEY CHECK (lesson <> ''),
    note         TEXT NOT NULL DEFAULT '',
    -- When the practice was done.
    practised_at TEXT
) STRICT, WITHOUT ROWID;

-- What was ticked in a role path. The text is saved, so a tick goes away when the path
-- asks for something else.
CREATE TABLE path_tick (
    path      TEXT NOT NULL CHECK (path <> ''),
    kind      TEXT NOT NULL CHECK (kind IN ('skill', 'project', 'portfolio')),
    text      TEXT NOT NULL,
    ticked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    PRIMARY KEY (path, kind, text)
) STRICT, WITHOUT ROWID;
