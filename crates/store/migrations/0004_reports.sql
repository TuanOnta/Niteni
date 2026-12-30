-- Your own templates for reports. The ones that ship with Niteni are in content/reports.
CREATE TABLE report_template (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL CHECK (name <> ''),
    about      TEXT NOT NULL CHECK (about IN ('assessment', 'findings')),
    body       TEXT NOT NULL CHECK (body <> ''),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;
