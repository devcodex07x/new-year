ALTER TABLE wishes ADD COLUMN mailbox_enabled INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN mailbox_photo_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN mailbox_message TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN mailbox_music_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE wishes ADD COLUMN mailbox_seconds INTEGER NOT NULL DEFAULT 8;
--> statement-breakpoint
ALTER TABLE custom_templates ADD COLUMN mailbox_enabled INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
ALTER TABLE custom_templates ADD COLUMN mailbox_photo_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE custom_templates ADD COLUMN mailbox_message TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE custom_templates ADD COLUMN mailbox_music_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE custom_templates ADD COLUMN mailbox_seconds INTEGER NOT NULL DEFAULT 8;
--> statement-breakpoint
ALTER TABLE site_settings ADD COLUMN mailbox_enabled INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
ALTER TABLE site_settings ADD COLUMN mailbox_photo_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE site_settings ADD COLUMN mailbox_message TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE site_settings ADD COLUMN mailbox_music_url TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE site_settings ADD COLUMN mailbox_seconds INTEGER NOT NULL DEFAULT 8;
