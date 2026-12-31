# Deploy guide — Vercel / Render / Railway

The greeting page is built so the same frontend works on any static host.
Gift links carry the wish inside the link itself (`?code=rahul-x7k2&d=…`),
so a recipient opening the full URL sees the gift code auto-filled and the
**Grand Fireworks** button — no backend needed on the static host.
On a static host, the admin panel (small "admin" button at the bottom of
the page, or `/admin`) asks for the admin password first, then saves
wishes and settings on the owner's own device (browser storage); the
Muse version keeps them in the artifact database instead.

There is no Sound On/Off button: tapping or typing anywhere enables the
fireworks sound automatically. Gift codes are shown without a slash,
e.g. `rahul-x7k2`.

## Build

```bash
bun install
bun run build:client   # output: client/dist
```

## Vercel

1. Import this project in Vercel.
2. Build command: `bun run build:client` · Output directory: `client/dist`
3. `vercel.json` in this folder already adds the SPA fallback, so
   `/admin` and `/rahul-x7k2` both open the app.

## Render

1. New → Static Site, connect the repo.
2. Build command: `bun install && bun run build:client`
3. Publish directory: `client/dist`
4. Add a rewrite rule `/* → /index.html` (or use the included `render.yaml`
   blueprint).

## Railway

1. New project → deploy from repo. The included `railway.json` builds the
   client and serves `client/dist` with SPA fallback (`serve -s`), so
   `/admin` and gift-code paths load the app instead of 404.

## After deploying (important)

Open your site → go to `/admin` → **Website Link + Default Music** →
paste your deployed URL (e.g. `https://your-site.vercel.app`) and Save.
From then on, every invite contains the full link, and opening it
auto-fills the gift code and shows the Grand Fireworks button.

Music: paste a **direct MP3 link** (a link ending in `.mp3`) in the admin
panel — per wish or as the default. YouTube/Spotify page links cannot be
played by the page; use Test Play in the admin panel to verify a URL
before sending.
