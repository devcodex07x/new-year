# Happy New Year Wish Website — SABUJ

Premium 3D glass / prism Happy New Year fireworks website, Indian festival
style (marigold, lanterns, diyas, rangoli), desktop + phone, mouse + touch.

## Khaas features

- **Sound:** koi Sound On/Off button nahi hai. User kahin bhi tap ya type
  kare, fireworks sound apne aap enable ho jata hai.
- **Admin panel:** page ke neeche chhota sa "admin" button hai (ya `/admin`
  kholo). Click karne par password screen aati hai.
  - **Admin password:** jo password owner ne set kiya hai wahi lagega
    (safety ke liye password is file me nahi likha hai).
  - Password sahi hone par hi panel khulta hai. Panel me **Lock** button se
    dobara lock kar sakte ho.
- **Gift code:** code ke aage slash (`/`) nahi aata. Code aisa dikhega:
  `rahul-x7k2` (purana code slash ke saath paste karo to bhi khul jayega).
- Har bande ke naam ki alag personalized wish, 10 preset templates + custom
  templates, all-in-one customize (theme, headline, greeting, symbol,
  fireworks style, music URL, countdown), live preview.
- Full share link khulte hi gift code auto-fill hota hai aur bada
  **Grand Fireworks** button aata hai. Click karte hi pehle **Mailbox
  Surprise** chalta hai: ek normal saaf mailbox smooth aata hai (koi
  chhote pieces/panels nahi), photo pehle load hota hai (background me
  pehle se preload, taaki fast khule), phir dhakkan (lid) upar khulta
  hai aur andar se photo + message card zoom hokar bahar nikalta hai.
  Admin ke set kiye seconds (3–30, jaise 5 ya 10) ke baad professional
  out animation hota hai: card zoom hokar wapas mailbox ke andar,
  dhakkan band, phir poora mailbox glow ring + sparkles ke saath smooth
  upar uthkar fade ho jata hai. Uske baad poori screen par professional
  **Grand Fireworks** hota hai, phir normal page dikhta rehta hai.
- **Example Page (sirf admin ke liye):** example/demo button sirf admin
  panel ke andar hai — normal user / guest ko main page par bilkul nahi
  dikhega. Admin login ke baad **Mailbox Example Templates** se Example
  Page khulega (direct `#/example` bhi login ke baad hi khulega). Wahan
  normal photos wale 3 ready example templates hain — click karke check
  kar sakte ho ki photo zoom hokar kaise bahar aati hai aur out
  animation kaisa lagta hai. Wahi template admin form me bharne ka
  button bhi hai.
- **Mailbox customize (admin panel):** har wish ke liye alag ya default —
  photo URL (direct image link), mailbox message, mailbox ki custom music
  URL (direct MP3, sirf animation ke time chalti hai), kitne second
  dikhe, ON/OFF, aur **Mailbox Animation Preview** button.
- Music admin panel se add hota hai (direct MP3 URL, Test Play ke saath).
- **Share:** wish create hote hi professional share message ready ho jata
  hai — recipient ka naam, use kiya gaya template/theme, description aur
  us wish ka full URL (gift code ke saath) automatic detect hokar
  generated message ke andar add ho jata hai. Alag se link copy karke
  message me daalna nahi padta. **WhatsApp**, **Telegram** aur **Copy
  Message** teeno me wahi URL wala message jata hai. Admin me apna
  website URL save ho to wahi pehle chalega, warna current website /
  public share link automatic use hoga.
- **Website ZIP file:** page ke andar koi ZIP download button nahi hai.
  Updated ZIP file (`happy-new-year-wish-website-updated.zip`) owner ko
  chat me hi bheji jati hai.

## ZIP ke andar kya hai

- `client/`, `server/`, `drizzle/` — poora source code.
- `vercel.json`, `render.yaml`, `railway.json`, `DEPLOY.md` — hosting guide.

Note: Muse Space wala version backend database ke saath chalta hai.
Static hosting par wishes owner ke device (browser storage) me save hoti
hain aur gift link ke andar travel karti hain, isliye recipient ko link
khulte hi uski wish mil jati hai.

## Deploy ke baad

Share message me full URL automatic aata hai. Agar apni deployed website
ka URL use karna hai to use admin panel me **Website Link + Default
Music** me save kar do — phir har invite me wahi poora link jayega.
