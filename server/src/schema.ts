import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const THEME_KEYS = [
  "royal",
  "saffron",
  "peacock",
  "rose",
  "midnight",
  "emerald",
  "violet",
  "sunset",
  "ice",
  "candy",
] as const;

export const EFFECT_KEYS = ["mixed", "grand", "heart", "willow", "crackle"] as const;

export const wishes = sqliteTable("wishes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(),
  recipient: text("recipient").notNull(),
  sender: text("sender").notNull(),
  message: text("message").notNull(),
  theme: text("theme", { enum: THEME_KEYS }).notNull().default("royal"),
  headline: text("headline").notNull().default(""),
  greeting: text("greeting").notNull().default(""),
  symbol: text("symbol").notNull().default("✦"),
  effect: text("effect", { enum: EFFECT_KEYS }).notNull().default("mixed"),
  musicUrl: text("music_url").notNull().default(""),
  musicTitle: text("music_title").notNull().default(""),
  showCountdown: integer("show_countdown").notNull().default(1),
  mailboxEnabled: integer("mailbox_enabled").notNull().default(1),
  mailboxPhotoUrl: text("mailbox_photo_url").notNull().default(""),
  mailboxMessage: text("mailbox_message").notNull().default(""),
  mailboxMusicUrl: text("mailbox_music_url").notNull().default(""),
  mailboxSeconds: integer("mailbox_seconds").notNull().default(8),
  views: integer("views").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  siteUrl: text("site_url").notNull().default(""),
  musicUrl: text("music_url").notNull().default(""),
  musicTitle: text("music_title").notNull().default(""),
  mailboxEnabled: integer("mailbox_enabled").notNull().default(1),
  mailboxPhotoUrl: text("mailbox_photo_url").notNull().default(""),
  mailboxMessage: text("mailbox_message").notNull().default(""),
  mailboxMusicUrl: text("mailbox_music_url").notNull().default(""),
  mailboxSeconds: integer("mailbox_seconds").notNull().default(8),
});

export const customTemplates = sqliteTable("custom_templates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  theme: text("theme", { enum: THEME_KEYS }).notNull().default("royal"),
  headline: text("headline").notNull().default(""),
  greeting: text("greeting").notNull().default(""),
  symbol: text("symbol").notNull().default("✦"),
  effect: text("effect", { enum: EFFECT_KEYS }).notNull().default("mixed"),
  message: text("message").notNull().default(""),
  musicUrl: text("music_url").notNull().default(""),
  musicTitle: text("music_title").notNull().default(""),
  showCountdown: integer("show_countdown").notNull().default(1),
  mailboxEnabled: integer("mailbox_enabled").notNull().default(1),
  mailboxPhotoUrl: text("mailbox_photo_url").notNull().default(""),
  mailboxMessage: text("mailbox_message").notNull().default(""),
  mailboxMusicUrl: text("mailbox_music_url").notNull().default(""),
  mailboxSeconds: integer("mailbox_seconds").notNull().default(8),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
