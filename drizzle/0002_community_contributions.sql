CREATE TABLE sugarat_projects (
  id TEXT PRIMARY KEY NOT NULL,
  submission_id TEXT NOT NULL,
  owner_hash TEXT NOT NULL,
  author TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  source_url TEXT NOT NULL,
  license TEXT NOT NULL,
  published_at INTEGER NOT NULL,
  removed_at INTEGER
);
--> statement-breakpoint
CREATE UNIQUE INDEX sugarat_projects_submission ON sugarat_projects (submission_id);
--> statement-breakpoint
CREATE INDEX sugarat_projects_publication ON sugarat_projects (removed_at, published_at, id);
