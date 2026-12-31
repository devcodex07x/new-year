# Data Plan

No external data sources: the artifact is populated by user input and its own actions. If that changes, finalize the plan again with a `data_plan` object carrying the `markdown` body.

Update (2026-12-31): still no fetched external data. The only outside content is owner-supplied at runtime: a music URL (direct audio link) and the owner's public website URL, both entered in the hidden /admin panel and stored in site_settings / wishes. Share links encode the wish payload in the URL so static hosting (Vercel/Render/Railway, see DEPLOY.md) works without a backend.

Update (mailbox surprise): still no fetched external data. Admin may additionally supply a mailbox photo URL and mailbox music URL per wish or as defaults; both are owner-entered in /admin, stored in wishes/custom_templates/site_settings, and travel inside share-link payloads. The photo is rendered from the owner-supplied direct image link at view time.

Update (transformer mailbox): still no fetched external data. The owner-supplied mailbox photo/music URLs are now preloaded in the background when the wish loads, and the lid opens only after the photo has loaded (with a short cap), so the photo shows instantly instead of loading after opening.

Update (normal mailbox + Example Page, 2026-12-31): the piece/panel mailbox was removed at the owner's request and replaced with one normal mailbox, a photo card that zooms out, and a professional out animation. The owner asked for an example page with normal photos and ready templates to check the flow. Three real photos were found with image search, preflighted with a cross-origin referer, downloaded, visually checked, and copied into owned build-time storage under `client/src/assets/` (the artifact renders the owned copies, not remote URLs):
- Fireworks photo: source page https://blog.mimeophotos.com/fireworks-photography — media https://blog.mimeophotos.com/hubfs/Imported_Blog_Media/fireworks-photography-1-1-1.jpg — owned copy `client/src/assets/example-fireworks.jpg` (served bytes were WebP despite the .jpg name; converted to JPEG).
- Diya photo: source page https://www.asianguides.com/fr/event/diwali — media https://cdn.asianguides.com/gallery/diwali-3.jpg — owned copy `client/src/assets/example-diya.jpg`.
- Lantern festival photo: source page https://avocadu.com/lantern-festivals-that-light-up-the-fall-season/ — media https://avocadu.com/wp-content/uploads/2025/11/Hong-Kong-Lantern-Festival-China.jpg — owned copy `client/src/assets/example-lantern.jpg`.
Each example template on the Example Page links to its photo source page. Owner-supplied mailbox photo/music URLs are still preloaded in the background and the lid opens only after the photo loads (with a short cap).

Update (share message URL auto-detect, 2026-12-31): generated share messages now always include the wish's full URL (gift code + payload) automatically, so the owner never copies a link into the message manually. URL priority: admin-saved website URL first, then the current website origin on static hosting, then the owner's public Muse share link as fallback inside Muse. WhatsApp, Telegram and Copy Message all carry the same URL-containing message.

Update (admin-only example, 2026-12-31): at the owner's request the Example Page button was removed from the main page. The example/demo now lives only inside the admin panel and opens only after admin login; guests never see it.

Update (updated ZIP on main page, 2026-12-31): at the owner's request ("Website ka file yahan per De De, zip file updated zip") the updated website ZIP download now sits on the main page itself ("ZIP File Download Karo", file `happy-new-year-wish-website-updated.zip`), no admin login needed; the admin panel keeps its copy too. The embedded source snapshot (`client/src/websiteFiles.ts`) was regenerated from the current source so the ZIP carries the latest code. Still no fetched external data.

Update (ZIP button removed, 2026-12-31): at the owner's request ("page ke andar button kyon laga raha hai, chat per de de file") the ZIP download button/card was removed from the main page and the admin panel, along with the in-browser ZIP builder and the embedded `websiteFiles.ts` source snapshot (page is lighter now). The updated ZIP file is delivered to the owner in chat instead of from the page. Still no fetched external data.
