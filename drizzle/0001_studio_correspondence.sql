CREATE TABLE sugarat_correspondence (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  dedupe_key TEXT NOT NULL,
  email TEXT,
  content_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX sugarat_correspondence_submission ON sugarat_correspondence (kind, dedupe_key);
