import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { desc, eq, sql } from "drizzle-orm";
import * as schema from "./schema";

const themeSchema = z.enum(schema.THEME_KEYS);
const effectSchema = z.enum(schema.EFFECT_KEYS);

const urlField = (label: string) =>
  z
    .string()
    .trim()
    .max(600)
    .refine(
      (v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v),
      `${label} must be a full link starting with https://`,
    )
    .default("");

const wishSchema = z.object({
  id: z.number(),
  code: z.string(),
  recipient: z.string(),
  sender: z.string(),
  message: z.string(),
  theme: themeSchema,
  headline: z.string(),
  greeting: z.string(),
  symbol: z.string(),
  effect: effectSchema,
  music_url: z.string(),
  music_title: z.string(),
  show_countdown: z.boolean(),
  mailbox_enabled: z.boolean(),
  mailbox_photo_url: z.string(),
  mailbox_message: z.string(),
  mailbox_music_url: z.string(),
  mailbox_seconds: z.number(),
  views: z.number(),
  created_at: z.string(),
});

const templateSchema = z.object({
  id: z.number(),
  name: z.string(),
  theme: themeSchema,
  headline: z.string(),
  greeting: z.string(),
  symbol: z.string(),
  effect: effectSchema,
  message: z.string(),
  music_url: z.string(),
  music_title: z.string(),
  show_countdown: z.boolean(),
  mailbox_enabled: z.boolean(),
  mailbox_photo_url: z.string(),
  mailbox_message: z.string(),
  mailbox_music_url: z.string(),
  mailbox_seconds: z.number(),
  created_at: z.string(),
});

const settingsSchema = z.object({
  site_url: z.string(),
  music_url: z.string(),
  music_title: z.string(),
  mailbox_enabled: z.boolean(),
  mailbox_photo_url: z.string(),
  mailbox_message: z.string(),
  mailbox_music_url: z.string(),
  mailbox_seconds: z.number(),
  isOwner: z.boolean(),
});

type WishRow = typeof schema.wishes.$inferSelect;
type TemplateRow = typeof schema.customTemplates.$inferSelect;

function toWish(row: WishRow): z.infer<typeof wishSchema> {
  return {
    id: row.id,
    code: row.code,
    recipient: row.recipient,
    sender: row.sender,
    message: row.message,
    theme: row.theme,
    headline: row.headline,
    greeting: row.greeting,
    symbol: row.symbol,
    effect: row.effect,
    music_url: row.musicUrl,
    music_title: row.musicTitle,
    show_countdown: row.showCountdown !== 0,
    mailbox_enabled: row.mailboxEnabled !== 0,
    mailbox_photo_url: row.mailboxPhotoUrl,
    mailbox_message: row.mailboxMessage,
    mailbox_music_url: row.mailboxMusicUrl,
    mailbox_seconds: row.mailboxSeconds,
    views: row.views,
    created_at: row.createdAt.toISOString(),
  };
}

function toTemplate(row: TemplateRow): z.infer<typeof templateSchema> {
  return {
    id: row.id,
    name: row.name,
    theme: row.theme,
    headline: row.headline,
    greeting: row.greeting,
    symbol: row.symbol,
    effect: row.effect,
    message: row.message,
    music_url: row.musicUrl,
    music_title: row.musicTitle,
    show_countdown: row.showCountdown !== 0,
    mailbox_enabled: row.mailboxEnabled !== 0,
    mailbox_photo_url: row.mailboxPhotoUrl,
    mailbox_message: row.mailboxMessage,
    mailbox_music_url: row.mailboxMusicUrl,
    mailbox_seconds: row.mailboxSeconds,
    created_at: row.createdAt.toISOString(),
  };
}

function isOwner(ctx: Ctx): boolean {
  // Only a verified owner (or the owner's own local device/session) may use
  // the admin panel. A missing viewer is a signed-out guest, never the owner.
  const viewer = ctx.viewer;
  if (!viewer) return false;
  return viewer.isOwner || viewer.source === "local";
}

function requireOwner(ctx: Ctx) {
  if (!isOwner(ctx)) {
    throw new Error("Only the owner can use the admin panel. Open /admin from the owner's account.");
  }
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
    .replace(/-+$/g, "");
  return slug || "wish";
}

function randomSuffix(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)] ?? "x";
  }
  return out;
}

const customizeInput = {
  headline: z.string().trim().max(60).default(""),
  greeting: z.string().trim().max(60).default(""),
  symbol: z.string().trim().max(8).default("✦"),
  effect: effectSchema.default("mixed"),
  music_url: urlField("Music URL"),
  music_title: z.string().trim().max(80).default(""),
  show_countdown: z.boolean().default(true),
  mailbox_enabled: z.boolean().default(true),
  mailbox_photo_url: urlField("Mailbox photo URL"),
  mailbox_message: z.string().trim().max(400).default(""),
  mailbox_music_url: urlField("Mailbox music URL"),
  mailbox_seconds: z.number().int().min(3).max(30).default(8),
};

const wishInput = {
  recipient: z.string().trim().min(1, "Recipient name is required.").max(60),
  sender: z.string().trim().min(1, "Sender name is required.").max(60),
  message: z.string().trim().min(1, "Write a wish message.").max(600),
  theme: themeSchema.default("royal"),
  code: z
    .string()
    .trim()
    .toLowerCase()
    .max(40)
    .regex(/^[a-z0-9-]*$/, "Code can use small letters, numbers and dashes only.")
    .default(""),
  ...customizeInput,
};

type WishInput = z.infer<z.ZodObject<typeof wishInput>>;

function wishValues(args: WishInput, code: string) {
  return {
    code,
    recipient: args.recipient,
    sender: args.sender,
    message: args.message,
    theme: args.theme,
    headline: args.headline,
    greeting: args.greeting,
    symbol: args.symbol || "✦",
    effect: args.effect,
    musicUrl: args.music_url,
    musicTitle: args.music_title,
    showCountdown: args.show_countdown ? 1 : 0,
    mailboxEnabled: args.mailbox_enabled ? 1 : 0,
    mailboxPhotoUrl: args.mailbox_photo_url,
    mailboxMessage: args.mailbox_message,
    mailboxMusicUrl: args.mailbox_music_url,
    mailboxSeconds: args.mailbox_seconds,
  };
}

// Admin password is verified on the server against SHA-256 hashes only;
// the password itself never ships to the browser.
const ADMIN_PASSWORD_HASHES = new Set([
  "d134c4cc150f5e98480712bae6fec677cc7e29772891be51981d885bbfdacc5e",
  "89828162a02e98ccf39ec15725dd83acf22b512d776ecdc193414a2b2bc9127e",
]);

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const Actions = {
  verifyAdminPassword: defineAction({
    description:
      "Checks the admin panel password on the server (hash comparison) and returns ok true only when it matches.",
    request: z.object({ password: z.string().max(80) }),
    response: z.object({ ok: z.boolean() }),
    async handler(_ctx, args) {
      const normalized = args.password.trim().toUpperCase().replace(/\s+/g, "");
      if (!normalized) return { ok: false };
      return { ok: ADMIN_PASSWORD_HASHES.has(await sha256Hex(normalized)) };
    },
  }),

  listWishes: defineAction({
    description:
      "Lists every personalized New Year wish the owner created, newest first; non-owners get an empty list and isOwner false.",
    request: z.object({}),
    response: z.object({ wishes: z.array(wishSchema), isOwner: z.boolean() }),
    async handler(ctx) {
      if (!isOwner(ctx)) return { wishes: [], isOwner: false };
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.wishes)
        .orderBy(desc(schema.wishes.id));
      return { wishes: rows.map(toWish), isOwner: true };
    },
  }),

  getWish: defineAction({
    description:
      "Opens one personalized wish by its gift code (auto-filled from the shared link) and counts the view; returns wish null when the code does not exist.",
    request: z.object({
      code: z.string().trim().toLowerCase().min(1).max(40),
    }),
    response: z.object({ wish: wishSchema.nullable(), isOwner: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.wishes)
        .where(eq(schema.wishes.code, args.code))
        .limit(1);
      const row = rows[0];
      if (!row) return { wish: null, isOwner: isOwner(ctx) };
      if (!isOwner(ctx)) {
        await db
          .update(schema.wishes)
          .set({ views: sql`${schema.wishes.views} + 1` })
          .where(eq(schema.wishes.id, row.id));
        row.views += 1;
      }
      return { wish: toWish(row), isOwner: isOwner(ctx) };
    },
  }),

  createWish: defineAction({
    description:
      "Owner only: creates a fully customized personalized New Year wish (theme, headline, music URL, firework effect, mailbox surprise photo/message/music/seconds) with its own gift code that auto-fills from the shared link.",
    request: z.object(wishInput),
    response: z.object({ wish: wishSchema }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      let code = args.code.replace(/^-+|-+$/g, "");
      if (code && code.length < 3) {
        throw new Error("Custom code needs at least 3 characters.");
      }
      if (!code) code = `${slugify(args.recipient)}-${randomSuffix()}`;
      const existing = await db
        .select({ id: schema.wishes.id })
        .from(schema.wishes)
        .where(eq(schema.wishes.code, code))
        .limit(1);
      if (existing.length > 0) {
        throw new Error(`Code ${code} is already used. Pick another code.`);
      }
      const [inserted] = await db.insert(schema.wishes).values(wishValues(args, code)).returning();
      if (!inserted) throw new Error("Could not create the wish. Try again.");
      ctx.invalidateQueries();
      return { wish: toWish(inserted) };
    },
  }),

  updateWish: defineAction({
    description:
      "Owner only: edits an existing personalized wish, including its gift code, recipient, message, theme, music URL and firework effect.",
    request: z.object({ id: z.number().int().positive(), ...wishInput }),
    response: z.object({ wish: wishSchema }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      let code = args.code.replace(/^-+|-+$/g, "");
      if (!code) code = `${slugify(args.recipient)}-${randomSuffix()}`;
      if (code.length < 3) throw new Error("Custom code needs at least 3 characters.");
      const clash = await db
        .select({ id: schema.wishes.id })
        .from(schema.wishes)
        .where(eq(schema.wishes.code, code))
        .limit(1);
      if (clash[0] && clash[0].id !== args.id) {
        throw new Error(`Code ${code} is already used. Pick another code.`);
      }
      const [updated] = await db
        .update(schema.wishes)
        .set(wishValues(args, code))
        .where(eq(schema.wishes.id, args.id))
        .returning();
      if (!updated) throw new Error("That wish no longer exists.");
      ctx.invalidateQueries();
      return { wish: toWish(updated) };
    },
  }),

  duplicateWish: defineAction({
    description:
      "Owner only: copies an existing wish with a fresh gift code so the same design can be sent to another person.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ wish: wishSchema }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.wishes).where(eq(schema.wishes.id, args.id)).limit(1);
      const row = rows[0];
      if (!row) throw new Error("That wish no longer exists.");
      const code = `${slugify(row.recipient)}-${randomSuffix()}`;
      const [inserted] = await db
        .insert(schema.wishes)
        .values({
          code,
          recipient: row.recipient,
          sender: row.sender,
          message: row.message,
          theme: row.theme,
          headline: row.headline,
          greeting: row.greeting,
          symbol: row.symbol,
          effect: row.effect,
          musicUrl: row.musicUrl,
          musicTitle: row.musicTitle,
          showCountdown: row.showCountdown,
          mailboxEnabled: row.mailboxEnabled,
          mailboxPhotoUrl: row.mailboxPhotoUrl,
          mailboxMessage: row.mailboxMessage,
          mailboxMusicUrl: row.mailboxMusicUrl,
          mailboxSeconds: row.mailboxSeconds,
        })
        .returning();
      if (!inserted) throw new Error("Could not duplicate the wish. Try again.");
      ctx.invalidateQueries();
      return { wish: toWish(inserted) };
    },
  }),

  deleteWish: defineAction({
    description: "Owner only: deletes a personalized wish and its gift code.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx.db<typeof schema>().delete(schema.wishes).where(eq(schema.wishes.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getSettings: defineAction({
    description:
      "Returns the site settings: the owner's public website URL (used to build full share links), the default celebration music, and the default mailbox surprise (photo, message, music, seconds).",
    request: z.object({}),
    response: settingsSchema,
    async handler(ctx) {
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.siteSettings)
        .where(eq(schema.siteSettings.id, 1))
        .limit(1);
      const row = rows[0];
      return {
        site_url: row?.siteUrl ?? "",
        music_url: row?.musicUrl ?? "",
        music_title: row?.musicTitle ?? "",
        mailbox_enabled: (row?.mailboxEnabled ?? 1) !== 0,
        mailbox_photo_url: row?.mailboxPhotoUrl ?? "",
        mailbox_message: row?.mailboxMessage ?? "",
        mailbox_music_url: row?.mailboxMusicUrl ?? "",
        mailbox_seconds: row?.mailboxSeconds ?? 8,
        isOwner: isOwner(ctx),
      };
    },
  }),

  updateSettings: defineAction({
    description:
      "Owner only: saves the public website URL for full share links and the default celebration music URL that plays on the greeting page.",
    request: z.object({
      site_url: urlField("Website URL"),
      music_url: urlField("Music URL"),
      music_title: z.string().trim().max(80).default(""),
      mailbox_enabled: z.boolean().default(true),
      mailbox_photo_url: urlField("Mailbox photo URL"),
      mailbox_message: z.string().trim().max(400).default(""),
      mailbox_music_url: urlField("Mailbox music URL"),
      mailbox_seconds: z.number().int().min(3).max(30).default(8),
    }),
    response: settingsSchema,
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const values = {
        id: 1,
        siteUrl: args.site_url.replace(/\/+$/, ""),
        musicUrl: args.music_url,
        musicTitle: args.music_title,
        mailboxEnabled: args.mailbox_enabled ? 1 : 0,
        mailboxPhotoUrl: args.mailbox_photo_url,
        mailboxMessage: args.mailbox_message,
        mailboxMusicUrl: args.mailbox_music_url,
        mailboxSeconds: args.mailbox_seconds,
      };
      await db
        .insert(schema.siteSettings)
        .values(values)
        .onConflictDoUpdate({
          target: schema.siteSettings.id,
          set: {
            siteUrl: values.siteUrl,
            musicUrl: values.musicUrl,
            musicTitle: values.musicTitle,
            mailboxEnabled: values.mailboxEnabled,
            mailboxPhotoUrl: values.mailboxPhotoUrl,
            mailboxMessage: values.mailboxMessage,
            mailboxMusicUrl: values.mailboxMusicUrl,
            mailboxSeconds: values.mailboxSeconds,
          },
        });
      ctx.invalidateQueries();
      return {
        site_url: values.siteUrl,
        music_url: values.musicUrl,
        music_title: values.musicTitle,
        mailbox_enabled: values.mailboxEnabled !== 0,
        mailbox_photo_url: values.mailboxPhotoUrl,
        mailbox_message: values.mailboxMessage,
        mailbox_music_url: values.mailboxMusicUrl,
        mailbox_seconds: values.mailboxSeconds,
        isOwner: true,
      };
    },
  }),

  listTemplates: defineAction({
    description: "Owner only: lists the owner's saved custom wish templates, newest first.",
    request: z.object({}),
    response: z.object({ templates: z.array(templateSchema), isOwner: z.boolean() }),
    async handler(ctx) {
      if (!isOwner(ctx)) return { templates: [], isOwner: false };
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.customTemplates)
        .orderBy(desc(schema.customTemplates.id));
      return { templates: rows.map(toTemplate), isOwner: true };
    },
  }),

  createTemplate: defineAction({
    description:
      "Owner only: saves the current all-in-one customization (theme, headline, message, music, effect) as a reusable custom template.",
    request: z.object({
      name: z.string().trim().min(1, "Template ka naam likho.").max(60),
      theme: themeSchema.default("royal"),
      message: z.string().trim().max(600).default(""),
      ...customizeInput,
    }),
    response: z.object({ template: templateSchema }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const [inserted] = await ctx
        .db<typeof schema>()
        .insert(schema.customTemplates)
        .values({
          name: args.name,
          theme: args.theme,
          headline: args.headline,
          greeting: args.greeting,
          symbol: args.symbol || "✦",
          effect: args.effect,
          message: args.message,
          musicUrl: args.music_url,
          musicTitle: args.music_title,
          showCountdown: args.show_countdown ? 1 : 0,
          mailboxEnabled: args.mailbox_enabled ? 1 : 0,
          mailboxPhotoUrl: args.mailbox_photo_url,
          mailboxMessage: args.mailbox_message,
          mailboxMusicUrl: args.mailbox_music_url,
          mailboxSeconds: args.mailbox_seconds,
        })
        .returning();
      if (!inserted) throw new Error("Could not save the template. Try again.");
      ctx.invalidateQueries();
      return { template: toTemplate(inserted) };
    },
  }),

  deleteTemplate: defineAction({
    description: "Owner only: deletes a saved custom template.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .delete(schema.customTemplates)
        .where(eq(schema.customTemplates.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
