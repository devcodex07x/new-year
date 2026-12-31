ALTER TABLE wishes ADD COLUMN headline TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN greeting TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN symbol TEXT NOT NULL DEFAULT '✦';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN effect TEXT NOT NULL DEFAULT 'mixed';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN music_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN music_title TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN show_countdown INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
CREATE TABLE site_settings (
  id INTEGER PRIMARY KEY,
  site_url TEXT NOT NULL DEFAULT '',
  music_url TEXT NOT NULL DEFAULT '',
  music_title TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE custom_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'royal',
  headline TEXT NOT NULL DEFAULT '',
  greeting TEXT NOT NULL DEFAULT '',
  symbol TEXT NOT NULL DEFAULT '✦',
  effect TEXT NOT NULL DEFAULT 'mixed',
  message TEXT NOT NULL DEFAULT '',
  music_url TEXT NOT NULL DEFAULT '',
  music_title TEXT NOT NULL DEFAULT '',
  show_countdown INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
