DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  recipient TEXT NOT NULL,
  sender TEXT NOT NULL,
  message TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'royal',
  views INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
