import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  Eye,
  Gift,
  Heart,
  KeyRound,
  Link2,
  Image as ImageIcon,
  Lock,
  Mailbox,
  MessageCircle,
  Music,
  Pause,
  Pencil,
  Play,
  Rocket,
  Search,
  Send,
  SkipForward,
  Sparkles,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import exampleDiyaPhoto from "./assets/example-diya.jpg";
import exampleFireworksPhoto from "./assets/example-fireworks.jpg";
import exampleLanternPhoto from "./assets/example-lantern.jpg";

const FIELDS = actionFields<typeof Actions>();

type Wish = ApiResponse<typeof api, "listWishes">["wishes"][number];
type CustomTemplate = ApiResponse<typeof api, "listTemplates">["templates"][number];
type ThemeKey = Wish["theme"];
type EffectKey = Wish["effect"];

interface DisplayWish {
  recipient: string;
  sender: string;
  message: string;
  theme: ThemeKey;
  headline: string;
  greeting: string;
  symbol: string;
  effect: EffectKey;
  music_url: string;
  music_title: string;
  show_countdown: boolean;
  mailbox_enabled: boolean;
  mailbox_photo_url: string;
  mailbox_message: string;
  mailbox_music_url: string;
  mailbox_seconds: number;
  code: string | null;
}

interface ThemeDef {
  label: string;
  colors: string[];
  t1: string;
  t2: string;
  t3: string;
  bgRgb: string;
}

const THEMES: Record<ThemeKey, ThemeDef> = {
  royal: { label: "Royal Gold", colors: ["#f5b301", "#ffdf7e", "#ff2e88", "#ff7ab8", "#fff3c4", "#b388ff"], t1: "#f5b301", t2: "#ff2e88", t3: "#7c4dff", bgRgb: "7,5,31" },
  saffron: { label: "Saffron Glow", colors: ["#ff8a00", "#ffb347", "#f5b301", "#00d9c0", "#fff3c4", "#ff5722"], t1: "#ff8a00", t2: "#f5b301", t3: "#00d9c0", bgRgb: "24,8,4" },
  peacock: { label: "Peacock Night", colors: ["#00d9c0", "#00b4ff", "#37e08b", "#7c4dff", "#b2fff2", "#f5b301"], t1: "#00d9c0", t2: "#00b4ff", t3: "#37e08b", bgRgb: "3,18,28" },
  rose: { label: "Rose Festival", colors: ["#ff2e88", "#ff7ab8", "#ff1744", "#b388ff", "#ffd1e8", "#f5b301"], t1: "#ff2e88", t2: "#b388ff", t3: "#ff7ab8", bgRgb: "26,4,24" },
  midnight: { label: "Midnight Blue", colors: ["#4da3ff", "#8fd0ff", "#ffffff", "#7c4dff", "#00d9c0", "#ffd54f"], t1: "#4da3ff", t2: "#7c4dff", t3: "#8fd0ff", bgRgb: "4,8,34" },
  emerald: { label: "Emerald Luck", colors: ["#00e676", "#69f0ae", "#f5b301", "#00d9c0", "#ccff90", "#ffffff"], t1: "#00e676", t2: "#f5b301", t3: "#00d9c0", bgRgb: "3,24,16" },
  violet: { label: "Violet Dream", colors: ["#b388ff", "#7c4dff", "#ff2e88", "#e1bee7", "#8fd0ff", "#ffd54f"], t1: "#b388ff", t2: "#ff2e88", t3: "#7c4dff", bgRgb: "18,4,38" },
  sunset: { label: "Sunset Orange", colors: ["#ff6d00", "#ff9100", "#ff2e88", "#ffd54f", "#ff5722", "#fff3c4"], t1: "#ff6d00", t2: "#ff2e88", t3: "#ffd54f", bgRgb: "28,8,10" },
  ice: { label: "Ice Crystal", colors: ["#b3e5fc", "#ffffff", "#4dd0e1", "#8fd0ff", "#e1f5fe", "#b388ff"], t1: "#b3e5fc", t2: "#4dd0e1", t3: "#ffffff", bgRgb: "6,16,34" },
  candy: { label: "Candy Pop", colors: ["#ff4081", "#ffea00", "#00e5ff", "#76ff03", "#ff9100", "#e040fb"], t1: "#ff4081", t2: "#ffea00", t3: "#00e5ff", bgRgb: "22,6,30" },
};

const EFFECTS: { key: EffectKey; label: string; hint: string }[] = [
  { key: "mixed", label: "Mixed Show", hint: "Har type ke fireworks" },
  { key: "grand", label: "Grand Blast", hint: "Bade, zor-daar dhamake" },
  { key: "heart", label: "Heart Burst", hint: "Dil wale fireworks" },
  { key: "willow", label: "Golden Rain", hint: "Sunehri baarish" },
  { key: "crackle", label: "Crackle Stars", hint: "Chamakte sitare" },
];

const SYMBOLS = ["✦", "★", "♥", "❋", "✿", "☀", "♛", "✧"];

interface Preset {
  name: string;
  theme: ThemeKey;
  headline: string;
  greeting: string;
  symbol: string;
  effect: EffectKey;
  message: string;
}

const PRESETS: Preset[] = [
  { name: "Royal Gold Classic", theme: "royal", headline: "", greeting: "Shubh Nav Varsh", symbol: "✦", effect: "grand", message: "May this new year fill your life with health, success, laughter and endless reasons to smile. Wishing you and your family a year as bright as these fireworks!" },
  { name: "Saffron Utsav", theme: "saffron", headline: "Naya Saal Mubarak", greeting: "Shubhkamnayein", symbol: "☀", effect: "mixed", message: "Naya saal, nayi ummeed, nayi jeet! May every dream you chase this year come true, and may happiness knock on your door every single day." },
  { name: "Peacock Night", theme: "peacock", headline: "", greeting: "Rang-Biranga Naya Saal", symbol: "❋", effect: "crackle", message: "Mor ke pankh jaise rangeen hon tumhare din, aur har raat sitaaron jaise chamke tumhari kismat. Happy New Year, dost!" },
  { name: "Rose Dil Se", theme: "rose", headline: "Dil Se Happy New Year", greeting: "Pyaar Bhari Shubhkamnayein", symbol: "♥", effect: "heart", message: "Sending you truckloads of love, mithaas and good luck for the year ahead. Stay shining, stay smiling — Happy New Year!" },
  { name: "Midnight Stars", theme: "midnight", headline: "", greeting: "Sitaaron Bhari Raat", symbol: "★", effect: "crackle", message: "Jaise aasmaan mein sitare chamakte hain, waise hi tumhari zindagi chamke is naye saal. Har khwahish poori ho, har din khaas ho!" },
  { name: "Emerald Luck", theme: "emerald", headline: "Luck Wala Saal", greeting: "Kismat Tumhare Saath", symbol: "✿", effect: "willow", message: "Is saal kismat tumhari best friend bane — paisa, sehat aur sukoon, teeno full-on. Green signal hai, bas aage badho. Happy New Year!" },
  { name: "Violet Dream", theme: "violet", headline: "Sapno Wala Saal", greeting: "Dream Big", symbol: "✧", effect: "mixed", message: "Jo sapne tumne chup-chaap dekhe hain, is saal woh sach hon. Aasmaan tumhara hai — bas udaan bharo. Happy New Year!" },
  { name: "Sunset Dhamaka", theme: "sunset", headline: "Full Dhamaka New Year", greeting: "Party Shuru", symbol: "★", effect: "grand", message: "Purana saal gaya, party shuru! Naya saal full energy, full masti aur full success ke saath aaye. Happy New Year, champion!" },
  { name: "Ice Crystal", theme: "ice", headline: "", greeting: "Thandi Hawa, Garam Dil", symbol: "✦", effect: "willow", message: "Barf jaise saaf hon tumhare iraade aur aag jaise tez tumhari mehnat. Is naye saal har manzil tumhari ho. Happy New Year!" },
  { name: "Candy Pop Fun", theme: "candy", headline: "Meetha Naya Saal", greeting: "Mithaas Bhari Badhai", symbol: "♥", effect: "heart", message: "Zindagi candy jaise meethi ho, dost hamesha saath hon, aur har din ek chhoti si party ho. Happy New Year, sweetheart!" },
];

interface ExampleTemplate {
  id: string;
  name: string;
  photo: string;
  photoAlt: string;
  sourceUrl: string;
  theme: ThemeKey;
  headline: string;
  greeting: string;
  symbol: string;
  effect: EffectKey;
  message: string;
  mailboxMessage: string;
  seconds: number;
}

/* Example Page ke ready templates — normal photos ke saath, taaki SABUJ
   click karke turant check kar sake ki mailbox photo zoom hokar kaise
   bahar aata hai aur professional out animation kaisa lagta hai. */
const EXAMPLE_TEMPLATES: ExampleTemplate[] = [
  {
    id: "fireworks-photo",
    name: "Fireworks Photo Example",
    photo: exampleFireworksPhoto,
    photoAlt: "Raat ke aasmaan mein rang-birange fireworks ki photo",
    sourceUrl: "https://blog.mimeophotos.com/fireworks-photography",
    theme: "royal",
    headline: "",
    greeting: "Example Template",
    symbol: "✦",
    effect: "grand",
    message:
      "Ye example wish hai. Grand Fireworks dabao — normal mailbox khulega, photo zoom hokar bahar aayegi, phir professional out animation ke baad full-screen fireworks honge.",
    mailboxMessage:
      "Dekho bhai, photo mailbox ke andar se zoom hokar bahar aayi hai. Apni photo ka link admin panel me daaloge to bilkul aise hi dikhegi!",
    seconds: 8,
  },
  {
    id: "diya-photo",
    name: "Diya Roshni Example",
    photo: exampleDiyaPhoto,
    photoAlt: "Raat mein jalte hue mitti ke diyon ki photo",
    sourceUrl: "https://www.asianguides.com/fr/event/diwali",
    theme: "saffron",
    headline: "Roshni Wala Naya Saal",
    greeting: "Example Template",
    symbol: "☀",
    effect: "willow",
    message:
      "Diya wali normal photo ke saath example template. Mailbox khulte hi photo card zoom hokar upar aayega aur set kiye seconds tak rukega.",
    mailboxMessage:
      "Jaise diye ki roshni andhera hata deti hai, waise hi tumhara naya saal chamke. Ye photo bhi mailbox se zoom hokar nikli hai!",
    seconds: 8,
  },
  {
    id: "lantern-photo",
    name: "Lantern Festival Example",
    photo: exampleLanternPhoto,
    photoAlt: "Raat mein rang-birangi lanterns wale festival ki photo",
    sourceUrl: "https://avocadu.com/lantern-festivals-that-light-up-the-fall-season/",
    theme: "rose",
    headline: "Lantern Wala Surprise",
    greeting: "Example Template",
    symbol: "♥",
    effect: "heart",
    message:
      "Lantern festival photo wala example. Photo pehle load hogi, phir mailbox ka dhakkan khulega aur card zoom hokar bahar aayega.",
    mailboxMessage:
      "Har lantern ek nayi ummeed hai. Photo zoom-out, message, phir smooth professional out — sab ek saath check karo!",
    seconds: 10,
  },
];

const DEFAULT_WISH: DisplayWish = {
  recipient: "Friend",
  sender: "SABUJ",
  message: PRESETS[0]?.message ?? "",
  theme: "royal",
  headline: "",
  greeting: "Shubh Nav Varsh",
  symbol: "✦",
  effect: "mixed",
  music_url: "",
  music_title: "",
  show_countdown: true,
  mailbox_enabled: true,
  mailbox_photo_url: "",
  mailbox_message: "",
  mailbox_music_url: "",
  mailbox_seconds: 0,
  code: null,
};

function celebrationYear(now = new Date()): number {
  return now.getMonth() === 0 && now.getDate() <= 7 ? now.getFullYear() : now.getFullYear() + 1;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] ?? (arr[0] as T);
}

/* ------------------------------------------------------------------ */
/*  Share-link payload: the wish travels inside the link itself, so   */
/*  a full URL works on any hosting (Vercel / Render / Railway…)      */
/*  even before a backend database is connected there.                */
/* ------------------------------------------------------------------ */

function encodeWishPayload(w: DisplayWish): string {
  const json = JSON.stringify({
    r: w.recipient, s: w.sender, m: w.message, t: w.theme,
    h: w.headline, g: w.greeting, sym: w.symbol, e: w.effect,
    mu: w.music_url, mt: w.music_title, sc: w.show_countdown ? 1 : 0,
    me: w.mailbox_enabled ? 1 : 0, mp: w.mailbox_photo_url,
    mm: w.mailbox_message, mmu: w.mailbox_music_url, ms: w.mailbox_seconds,
  });
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeWishPayload(payload: string, code: string | null): DisplayWish | null {
  try {
    const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(b64)));
    const raw = JSON.parse(json) as Record<string, unknown>;
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
    const theme = str(raw.t, 20) as ThemeKey;
    const effect = str(raw.e, 20) as EffectKey;
    if (!str(raw.r, 60) || !str(raw.m, 600)) return null;
    return {
      recipient: str(raw.r, 60),
      sender: str(raw.s, 60) || "SABUJ",
      message: str(raw.m, 600),
      theme: theme in THEMES ? theme : "royal",
      headline: str(raw.h, 60),
      greeting: str(raw.g, 60),
      symbol: str(raw.sym, 8) || "✦",
      effect: EFFECTS.some((e) => e.key === effect) ? effect : "mixed",
      music_url: /^https?:\/\//i.test(str(raw.mu, 600)) ? str(raw.mu, 600) : "",
      music_title: str(raw.mt, 80),
      show_countdown: raw.sc !== 0,
      mailbox_enabled: raw.me !== 0,
      mailbox_photo_url: /^https?:\/\//i.test(str(raw.mp, 600)) ? str(raw.mp, 600) : "",
      mailbox_message: str(raw.mm, 400),
      mailbox_music_url: /^https?:\/\//i.test(str(raw.mmu, 600)) ? str(raw.mmu, 600) : "",
      mailbox_seconds:
        typeof raw.ms === "number" && Number.isFinite(raw.ms)
          ? Math.min(30, Math.max(3, Math.round(raw.ms)))
          : 8,
      code,
    };
  } catch {
    return null;
  }
}

function wishToDisplay(w: Wish): DisplayWish {
  return {
    recipient: w.recipient, sender: w.sender, message: w.message, theme: w.theme,
    headline: w.headline, greeting: w.greeting, symbol: w.symbol, effect: w.effect,
    music_url: w.music_url, music_title: w.music_title,
    show_countdown: w.show_countdown,
    mailbox_enabled: w.mailbox_enabled ?? true,
    mailbox_photo_url: w.mailbox_photo_url ?? "",
    mailbox_message: w.mailbox_message ?? "",
    mailbox_music_url: w.mailbox_music_url ?? "",
    mailbox_seconds: w.mailbox_seconds ?? 8,
    code: w.code,
  };
}

/* SABUJ ka public share link — Muse ke andar current page ka URL internal
   hota hai, isliye generated share message ke liye ye public link automatic
   fallback hai. Admin me apna website URL save ho to wahi pehle chalega. */
const DEFAULT_PUBLIC_SITE_URL =
  "https://muse.ai/s/happy-new-year-wish-website-xexc7b3p9xexdxgxs/G7DnBeygEhGdhwdNUcq8sNeTI-_F2l74FI8c2SnfgMg";

function shareLink(siteUrl: string, wish: Wish): string {
  if (!siteUrl) return "";
  const payload = encodeWishPayload(wishToDisplay(wish));
  const base = siteUrl.replace(/\/+$/, "");
  let separator = "/?";
  try {
    const parsed = new URL(base);
    /* Public share link jaise lambe path wale URL par slash nahi jodte,
       seedha ?code=… lagta hai. Root website par /?code=… chalega. */
    if (parsed.pathname !== "/" && parsed.pathname !== "") separator = "?";
    if (parsed.search) separator = "&";
  } catch {
    separator = base.includes("?") ? "&" : "/?";
  }
  return `${base}${separator}code=${wish.code}&d=${payload}`;
}

/**
 * Website ka URL automatic detect karo: admin me saved URL sabse pehle,
 * warna jis website par page khula hai wahi (static hosting par), aur
 * Muse ke andar public share link fallback — taaki generated share
 * message me full URL apne aap aa jaye, alag se copy-paste na karna pade.
 */
function detectedSiteUrl(savedUrl: string): string {
  if (savedUrl) return savedUrl.replace(/\/+$/, "");
  try {
    const { protocol, hostname, origin, pathname } = window.location;
    const segments = pathname.split("/").filter(Boolean);
    if (
      (protocol === "http:" || protocol === "https:") &&
      hostname !== "localhost" &&
      segments.length <= 1
    ) {
      return origin;
    }
  } catch {
    /* location unavailable */
  }
  return DEFAULT_PUBLIC_SITE_URL;
}

interface ShareContent {
  message: string;
  messageWithoutLink: string;
  link: string;
}

/** Professional share message: recipient ka naam, template/theme, description, auto URL. */
function shareContent(wish: Wish, year: number, siteUrl: string): ShareContent {
  const link = shareLink(siteUrl, wish);
  const themeLabel = THEMES[wish.theme].label;
  const effectLabel = EFFECTS.find((e) => e.key === wish.effect)?.label ?? "Fireworks";
  const headline = wish.headline.trim() || `Happy New Year ${year}`;
  const intro = [
    `🎆 ${headline}, ${wish.recipient}! 🎆`,
    ``,
    `Maine khaas tumhare liye ek personalized New Year wish website banayi hai — "${themeLabel}" template ke saath, ${effectLabel} fireworks${wish.music_url ? " aur music" : ""} ke saath${wish.mailbox_enabled ? ", aur ek khaas Mailbox Surprise bhi hai jo Grand Fireworks dabate hi khulega" : ""}. Ye sirf tumhare naam ki hai, ${wish.recipient}! ✨`,
  ];
  const outro = [
    `Gift code: ${wish.code}`,
    ``,
    `— ${wish.sender} ki taraf se, dil se Happy New Year ${year}! ❤️`,
  ];
  if (link) {
    const message = [
      ...intro,
      ``,
      `👉 Apni special wish yahan kholo:`,
      link,
      ``,
      `Link khulte hi tumhara gift code auto-fill ho jayega — bas "Grand Fireworks" button dabana, poori screen par aatishbaazi hogi! 🎇`,
      ...outro,
    ].join("\n");
    const messageWithoutLink = [
      ...intro,
      ``,
      `Link khulte hi tumhara gift code auto-fill ho jayega — bas "Grand Fireworks" button dabana, poori screen par aatishbaazi hogi! 🎇`,
      ...outro,
    ].join("\n");
    return { message, messageWithoutLink, link };
  }
  const message = [
    ...intro,
    ``,
    `"Happy New Year Wish Website" kholo aur "Open Your Wish" me apna gift code daalo, phir Grand Fireworks dabao — poori screen par aatishbaazi hogi! 🎇`,
    ...outro,
  ].join("\n");
  return { message, messageWithoutLink: message, link: "" };
}

function inviteText(wish: Wish, year: number, siteUrl: string): string {
  return shareContent(wish, year, siteUrl).message;
}

function whatsAppShareUrl(wish: Wish, year: number, siteUrl: string): string {
  return `https://wa.me/?text=${encodeURIComponent(shareContent(wish, year, siteUrl).message)}`;
}

function telegramShareUrl(wish: Wish, year: number, siteUrl: string): string {
  const share = shareContent(wish, year, siteUrl);
  const url = share.link || siteUrl;
  /* Telegram par bhi wahi poora generated message jayega jiske andar
     wish ka full URL automatic add hai. */
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(share.message)}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Local fallback storage — used only when this page is hosted as a  */
/*  static site (Vercel/Render/Railway) without the Muse backend.      */
/*  Wishes then live on the owner's device and travel inside links.   */
/* ------------------------------------------------------------------ */

interface SiteSettingsShape {
  site_url: string;
  music_url: string;
  music_title: string;
  mailbox_enabled: boolean;
  mailbox_photo_url: string;
  mailbox_message: string;
  mailbox_music_url: string;
  mailbox_seconds: number;
}

const DEFAULT_SETTINGS: SiteSettingsShape = {
  site_url: "",
  music_url: "",
  music_title: "",
  mailbox_enabled: true,
  mailbox_photo_url: "",
  mailbox_message: "",
  mailbox_music_url: "",
  mailbox_seconds: 8,
};

interface LocalData {
  wishes: Wish[];
  templates: CustomTemplate[];
  settings: SiteSettingsShape;
}

const LOCAL_KEY = "hny-wish-website-v2";

function loadLocal(): LocalData {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalData>;
      return {
        wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
        templates: Array.isArray(parsed.templates) ? parsed.templates : [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    /* storage unavailable */
  }
  return { wishes: [], templates: [], settings: { ...DEFAULT_SETTINGS } };
}

function saveLocal(data: LocalData) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable */
  }
}

function slugify(value: string): string {
  return (
    value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "").slice(0, 24).replace(/-+$/g, "") || "wish"
  );
}

function randomSuffix(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)] ?? "x";
  return out;
}

/* ------------------------------------------------------------------ */
/*  URL routing: /admin, #/admin, ?admin=1  → hidden admin panel      */
/*               /gift-code, #/gift-code, ?code=gift-code&d=… → gift  */
/* ------------------------------------------------------------------ */

interface RouteInfo {
  admin: boolean;
  example: boolean;
  code: string | null;
  payload: string | null;
}

function parseRoute(): RouteInfo {
  const params = new URLSearchParams(window.location.search);
  let admin = params.get("admin") === "1" || params.get("admin") === "true";
  let example = params.get("example") === "1" || params.get("example") === "true";
  let code = (params.get("code") ?? params.get("wish") ?? params.get("gift") ?? "").toLowerCase() || null;
  let payload = params.get("d");

  const hash = window.location.hash.replace(/^#\/?/, "");
  if (hash) {
    const [hashPath = "", hashQuery = ""] = hash.split("?");
    const hp = new URLSearchParams(hashQuery);
    if (hashPath.toLowerCase() === "admin") admin = true;
    else if (hashPath.toLowerCase() === "example") example = true;
    else if (/^[a-z0-9-]{3,40}$/i.test(hashPath) && hashPath.toLowerCase() !== "open") {
      code = hashPath.toLowerCase();
    }
    payload = payload ?? hp.get("d");
    if (hp.get("admin") === "1") admin = true;
    if (hp.get("example") === "1") example = true;
  }

  // Own-hosting style paths: example.com/admin, example.com/example or
  // example.com/rahul-x7k2 (single segment only, so the Muse gateway
  // path is never mistaken).
  const segments = window.location.pathname.split("/").filter(Boolean);
  if (segments.length === 1) {
    const seg = (segments[0] ?? "").toLowerCase();
    if (seg === "admin") admin = true;
    else if (seg === "example") example = true;
    else if (!code && /^[a-z0-9-]{3,40}$/.test(seg) && !seg.includes(".")) code = seg;
  }

  if (code && (!/^[a-z0-9-]{3,40}$/.test(code) || code === "example" || code === "admin")) code = null;
  return { admin, example, code, payload };
}

/* ------------------------------------------------------------------ */
/*  Fireworks canvas — adaptive quality so phones don't lag           */
/* ------------------------------------------------------------------ */

interface FireworkController {
  launchAt: (x: number, y: number) => void;
  finale: () => void;
  grandFinale: () => void;
  sparkle: (x: number, y: number) => void;
}

interface Rocket { x: number; y: number; vx: number; vy: number; targetY: number; color: string }
interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; maxLife: number;
  color: string; size: number; gravity: number; drag: number; crackle: boolean; twinkle: boolean;
}

function FireworksCanvas({
  theme,
  effect,
  soundOn,
  controllerRef,
}: {
  theme: ThemeKey;
  effect: EffectKey;
  soundOn: boolean;
  controllerRef: React.MutableRefObject<FireworkController | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const effectRef = useRef(effect);
  effectRef.current = effect;
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let raf = 0;
    let running = true;
    let lastPop = 0;
    let lastFrame = performance.now();
    let frameEma = 16;
    let quality = 1; // auto-degrades on slow devices, recovers when fast
    let audio: AudioContext | null = null;
    let starLayer: HTMLCanvasElement | null = null;

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];
    const palette = () => THEMES[themeRef.current].colors;
    const isMobile = () => width < 640;
    const particleCap = () => Math.floor((isMobile() ? 620 : 1150) * quality);

    function buildStars() {
      starLayer = document.createElement("canvas");
      starLayer.width = Math.max(1, Math.floor(width));
      starLayer.height = Math.max(1, Math.floor(height));
      const sctx = starLayer.getContext("2d");
      if (!sctx) return;
      const count = Math.min(150, Math.floor(width / 7));
      for (let i = 0; i < count; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height * 0.85;
        const r = Math.random() * 1.3 + 0.4;
        sctx.globalAlpha = 0.35 + Math.random() * 0.6;
        sctx.fillStyle = "#ffeec2";
        sctx.beginPath();
        sctx.arc(x, y, r, 0, Math.PI * 2);
        sctx.fill();
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 1.75);
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.fillStyle = `rgb(${THEMES[themeRef.current].bgRgb})`;
      ctx!.fillRect(0, 0, width, height);
      buildStars();
    }

    function pop() {
      if (!soundRef.current) return;
      const now = performance.now();
      if (now - lastPop < 110) return;
      lastPop = now;
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") {
          // Browsers block sound until the user taps/types somewhere.
          // Resume now; the next firework pop will be audible.
          void audio.resume();
          return;
        }
        const t = audio.currentTime;
        const dur = 0.32;
        const buffer = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.2);
        }
        const noise = audio.createBufferSource();
        noise.buffer = buffer;
        const filter = audio.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(850, t);
        filter.frequency.exponentialRampToValueAtTime(110, t + dur);
        const gain = audio.createGain();
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        noise.connect(filter).connect(gain).connect(audio.destination);
        noise.start(t);
        const osc = audio.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(125, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.26);
        const oscGain = audio.createGain();
        oscGain.gain.setValueAtTime(0.14, t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(oscGain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      } catch {
        /* audio is a bonus; never break the show */
      }
    }

    function addParticle(p: Particle) {
      if (particles.length < particleCap()) particles.push(p);
    }

    function explode(x: number, y: number, forced?: string) {
      pop();
      const colors = palette();
      const main = forced ?? pick(colors);
      const second = pick(colors);
      const mobile = isMobile();
      const eff = effectRef.current;
      let pattern = Math.floor(Math.random() * 5);
      if (eff === "heart") pattern = Math.random() < 0.75 ? 3 : pattern;
      if (eff === "willow") pattern = Math.random() < 0.8 ? 2 : pattern;
      if (eff === "crackle") pattern = Math.random() < 0.8 ? 4 : pattern;
      const scaleCount = (eff === "grand" ? 1.35 : 1) * quality;

      if (pattern === 3) {
        const n = Math.floor((mobile ? 64 : 104) * scaleCount);
        const s = (mobile ? 0.15 : 0.21) * (0.85 + Math.random() * 0.4);
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
          addParticle({ x, y, vx: hx * s * 0.55, vy: -hy * s * 0.55, life: 0, maxLife: 92 + Math.random() * 34, color: Math.random() < 0.75 ? main : "#ff7ab8", size: 2.1, gravity: 0.012, drag: 0.965, crackle: false, twinkle: true });
        }
        return;
      }

      if (pattern === 1) {
        const rings: [number, number, string][] = [
          [Math.floor((mobile ? 50 : 80) * scaleCount), 5.6, main],
          [Math.floor((mobile ? 32 : 50) * scaleCount), 3.4, second],
        ];
        for (const [n, speed, color] of rings) {
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            addParticle({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 0, maxLife: 78 + Math.random() * 30, color, size: 2, gravity: 0.028, drag: 0.972, crackle: false, twinkle: Math.random() < 0.4 });
          }
        }
        return;
      }

      const willow = pattern === 2;
      const crackle = pattern === 4;
      const n = Math.floor((mobile ? 84 : 140) * scaleCount);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = Math.pow(Math.random(), 0.55) * (willow ? 4.6 : eff === "grand" ? 7.2 : 6.4) + 0.6;
        addParticle({
          x, y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 0,
          maxLife: willow ? 145 + Math.random() * 65 : 68 + Math.random() * 52,
          color: willow ? pick(["#f5b301", "#ffdf7e", "#ffb347", "#fff3c4"]) : Math.random() < 0.72 ? main : second,
          size: willow ? 1.7 : 2.1,
          gravity: willow ? 0.045 : 0.032,
          drag: willow ? 0.982 : 0.968,
          crackle: crackle && Math.random() < 0.5,
          twinkle: Math.random() < 0.45,
        });
      }
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.6;
        addParticle({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 0, maxLife: 24, color: "#ffffff", size: 2.6, gravity: 0, drag: 0.94, crackle: false, twinkle: false });
      }
    }

    function launch(targetX?: number, targetY?: number) {
      if (rockets.length > 22) return;
      const tx = targetX ?? width * (0.12 + Math.random() * 0.76);
      const ty = targetY ?? height * (0.12 + Math.random() * 0.38);
      const startX = tx + (Math.random() - 0.5) * width * 0.14;
      rockets.push({ x: startX, y: height + 8, vx: (tx - startX) / 52, vy: -(height - ty) / 46 - 4.5, targetY: ty, color: pick(palette()) });
    }

    function finale() {
      const count = isMobile() ? 11 : 17;
      for (let i = 0; i < count; i++) {
        window.setTimeout(
          () => launch(width * (0.06 + Math.random() * 0.88), height * (0.08 + Math.random() * 0.45)),
          i * 130,
        );
      }
      window.setTimeout(() => {
        explode(width * 0.5, height * 0.26, "#f5b301");
        explode(width * 0.24, height * 0.34, "#ff2e88");
        explode(width * 0.76, height * 0.34, "#00d9c0");
      }, count * 130 + 520);
    }

    // Full-screen grand finale: wave after wave across the whole sky,
    // phir normal ambient fireworks apne aap chalte rehte hain.
    function grandFinale() {
      const waves = reduced ? 2 : 5;
      for (let wave = 0; wave < waves; wave++) {
        const perWave = isMobile() ? 7 : 11;
        for (let i = 0; i < perWave; i++) {
          window.setTimeout(
            () =>
              launch(
                width * (0.03 + Math.random() * 0.94),
                height * (0.05 + Math.random() * 0.52),
              ),
            wave * 950 + i * 115,
          );
        }
        window.setTimeout(() => {
          explode(width * (0.16 + Math.random() * 0.2), height * (0.16 + Math.random() * 0.18));
          explode(width * (0.64 + Math.random() * 0.2), height * (0.16 + Math.random() * 0.18));
          explode(width * 0.5, height * (0.1 + Math.random() * 0.14), "#f5b301");
        }, wave * 950 + 780);
      }
      // Aakhri sabse bada blast — poori screen bhar jati hai.
      const lastAt = waves * 950 + 420;
      window.setTimeout(() => {
        explode(width * 0.5, height * 0.24, "#f5b301");
        explode(width * 0.2, height * 0.3, "#ff2e88");
        explode(width * 0.8, height * 0.3, "#00d9c0");
        explode(width * 0.35, height * 0.14, "#ffdf7e");
        explode(width * 0.65, height * 0.14, "#b388ff");
      }, lastAt);
    }

    controllerRef.current = {
      launchAt: (x, y) => {
        explode(x, y);
        launch(x, Math.max(60, y - 40));
      },
      finale,
      grandFinale,
      sparkle: (x, y) => {
        for (let i = 0; i < 2; i++) {
          addParticle({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 1.1, vy: -Math.random() * 1.1 - 0.2, life: 0, maxLife: 40 + Math.random() * 28, color: pick(palette()), size: 1.8, gravity: 0.008, drag: 0.97, crackle: false, twinkle: true });
        }
      },
    };

    function tick(now: number) {
      if (!running) return;
      const dt = now - lastFrame;
      lastFrame = now;
      if (dt > 0 && dt < 200) {
        frameEma = frameEma * 0.92 + dt * 0.08;
        if (frameEma > 26 && quality > 0.45) quality = Math.max(0.45, quality - 0.08);
        else if (frameEma < 17.5 && quality < 1) quality = Math.min(1, quality + 0.02);
      }

      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;
      ctx!.fillStyle = `rgba(${THEMES[themeRef.current].bgRgb},0.21)`;
      ctx!.fillRect(0, 0, width, height);
      if (starLayer) {
        ctx!.globalAlpha = 0.75;
        ctx!.drawImage(starLayer, 0, 0, width, height);
        ctx!.globalAlpha = 1;
      }
      ctx!.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        if (!r) continue;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.075;
        if (quality > 0.55) {
          addParticle({ x: r.x + (Math.random() - 0.5) * 3, y: r.y + 4, vx: (Math.random() - 0.5) * 0.5, vy: Math.random() * 0.9 + 0.4, life: 0, maxLife: 28, color: "#ffd97a", size: 1.5, gravity: 0.01, drag: 0.96, crackle: false, twinkle: true });
        }
        // Cheap glow halo instead of shadowBlur (keeps phones smooth).
        ctx!.globalAlpha = 0.25;
        ctx!.fillStyle = r.color;
        ctx!.beginPath();
        ctx!.arc(r.x, r.y, 7, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.globalAlpha = 1;
        ctx!.fillStyle = "#fff7e6";
        ctx!.beginPath();
        ctx!.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx!.fill();
        if (r.vy >= -1.4 || r.y <= r.targetY) {
          rockets.splice(i, 1);
          explode(r.x, r.y, r.color);
        }
      }

      const drawHalo = quality > 0.6;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!p) continue;
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        const remaining = 1 - p.life / p.maxLife;
        if (remaining <= 0) {
          if (p.crackle) {
            for (let k = 0; k < 3; k++) {
              const a = Math.random() * Math.PI * 2;
              addParticle({ x: p.x, y: p.y, vx: Math.cos(a) * (0.8 + Math.random()), vy: Math.sin(a) * (0.8 + Math.random()), life: 0, maxLife: 15, color: "#ffffff", size: 1.4, gravity: 0.02, drag: 0.95, crackle: false, twinkle: true });
            }
          }
          particles.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, remaining) * (p.twinkle && p.life % 9 < 3 ? 0.35 : 1);
        const radius = p.size * (0.5 + remaining * 0.6);
        ctx!.fillStyle = p.color;
        if (drawHalo) {
          ctx!.globalAlpha = alpha * 0.15;
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, radius * 2.6, 0, Math.PI * 2);
          ctx!.fill();
        }
        ctx!.globalAlpha = alpha;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }

    const start = () => {
      if (running) return;
      running = true;
      lastFrame = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    };

    resize();
    running = false;
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    const opening = reduced ? 2 : 5;
    for (let i = 0; i < opening; i++) {
      window.setTimeout(() => launch(), 300 + i * 380);
    }
    const auto = window.setInterval(
      () => {
        if (!document.hidden && rockets.length < 3) launch();
      },
      reduced ? 4500 : 2100,
    );

    return () => {
      stop();
      window.clearInterval(auto);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      controllerRef.current = null;
      if (audio) void audio.close().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 h-full w-full" />;
}

/* ------------------------------------------------------------------ */
/*  Decorations (lightweight — few animated nodes)                     */
/* ------------------------------------------------------------------ */

function MarigoldGarland() {
  const flowers = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        left: (i / 23) * 100,
        dip: Math.sin((i / 23) * Math.PI) * 24,
        size: 13 + ((i * 7) % 9),
        color: ["#ff8a00", "#f5b301", "#ff5722", "#ffd54f"][i % 4] ?? "#f5b301",
        sway: i % 3 === 0,
        delay: (i % 7) * 0.35,
      })),
    [],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 overflow-hidden">
      {flowers.map((f, i) => (
        <span
          key={i}
          className={`absolute rounded-full ${f.sway ? "sway" : ""}`}
          style={{
            left: `calc(${f.left}% - ${f.size / 2}px)`,
            top: f.dip - 4,
            width: f.size,
            height: f.size,
            animationDelay: `${f.delay}s`,
            background: `radial-gradient(circle at 38% 35%, #fff3c4 0 18%, ${f.color} 42%, #b84a00 100%)`,
            boxShadow: "0 3px 8px rgba(0,0,0,0.45)",
          }}
        />
      ))}
    </div>
  );
}

function Lantern({ left, delay, color, className = "" }: { left: string; delay: number; color: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute top-0 z-10 ${className}`} style={{ left }}>
      <div className="sway flex flex-col items-center" style={{ animationDelay: `${delay}s` }}>
        <span className="block h-20 w-px bg-gradient-to-b from-transparent to-amber-200/60" />
        <span
          className="block h-12 w-9 rounded-[46%] border border-amber-100/50"
          style={{
            background: `radial-gradient(circle at 50% 42%, #fff7d6 0 16%, ${color} 58%, rgba(0,0,0,0.35) 115%)`,
            boxShadow: `0 0 30px 7px ${color}55`,
          }}
        />
        <span className="mt-0.5 block h-4 w-px bg-amber-200/70" />
        <span className="flicker block h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_12px_4px_rgba(245,179,1,0.8)]" />
      </div>
    </div>
  );
}

function Diya({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none flex flex-col items-center ${className}`}>
      <span
        className="flicker block h-5 w-3 rounded-[50%_50%_50%_50%/62%_62%_38%_38%]"
        style={{
          background: "radial-gradient(circle at 50% 78%, #ffffff 0 14%, #ffd54f 38%, #ff8a00 72%, rgba(255,87,34,0) 100%)",
          boxShadow: "0 0 20px 6px rgba(255,150,0,0.5)",
        }}
      />
      <span
        className="block h-3.5 w-11 rounded-b-full"
        style={{ background: "linear-gradient(180deg, #a34d12, #5e2703)", boxShadow: "inset 0 2px 3px rgba(255,200,120,0.7)" }}
      />
    </div>
  );
}

function Rangoli() {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const dots = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="spin-slower h-full w-full opacity-[0.15]">
      <circle cx="200" cy="200" r="188" fill="none" stroke="#f5b301" strokeWidth="1.6" strokeDasharray="3 9" />
      <circle cx="200" cy="200" r="150" fill="none" stroke="#ff2e88" strokeWidth="1.4" />
      <circle cx="200" cy="200" r="104" fill="none" stroke="#00d9c0" strokeWidth="1.4" strokeDasharray="10 7" />
      {petals.map((deg) => (
        <path key={deg} d="M200 34 C 224 86, 224 124, 200 162 C 176 124, 176 86, 200 34 Z" fill="none" stroke="#ffd54f" strokeWidth="1.5" transform={`rotate(${deg} 200 200)`} />
      ))}
      {dots.map((deg) => (
        <circle key={deg} cx="200" cy="52" r="4" fill={deg % 45 === 0 ? "#ff2e88" : "#00d9c0"} transform={`rotate(${deg} 200 200)`} />
      ))}
    </svg>
  );
}

/** City skyline silhouette with lit windows — one static SVG, zero cost. */
function Skyline() {
  const buildings = useMemo(() => {
    const widths = [70, 46, 92, 54, 78, 40, 104, 60, 48, 86, 56, 74, 44, 96, 62, 52, 80, 58];
    const heights = [64, 96, 52, 118, 74, 132, 58, 104, 82, 48, 122, 68, 92, 56, 110, 78, 62, 98];
    let x = 0;
    return widths.map((w, i) => {
      const b = { x, w, h: heights[i] ?? 70 };
      x += w + 6;
      return b;
    });
  }, []);
  const windows = useMemo(() => {
    const out: { x: number; y: number; o: number }[] = [];
    buildings.forEach((b, bi) => {
      const cols = Math.floor(b.w / 14);
      const rows = Math.floor(b.h / 16);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if ((bi * 31 + c * 17 + r * 13) % 3 === 0) {
            out.push({ x: b.x + 7 + c * 14, y: 150 - b.h + 8 + r * 16, o: 0.35 + ((c + r) % 4) * 0.16 });
          }
        }
      }
    });
    return out;
  }, [buildings]);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1300 150"
      preserveAspectRatio="none"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[2] h-24 w-full sm:h-32"
    >
      {buildings.map((b, i) => (
        <rect key={i} x={b.x} y={150 - b.h} width={b.w} height={b.h} fill="#04021a" />
      ))}
      {windows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width="5" height="7" fill="#ffd54f" opacity={w.o} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Countdown — isolated so its 1s tick never re-renders the page     */
/* ------------------------------------------------------------------ */

function Countdown({ year }: { year: number }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const celebrating = now.getMonth() === 0 && now.getDate() <= 7;
  if (celebrating) {
    return (
      <p className="mx-auto mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 px-5 py-2 font-bold text-[#2a0a00]">
        <Gift className="h-5 w-5" /> {year} is here — celebrate!
      </p>
    );
  }
  const diff = Math.max(0, new Date(year, 0, 1).getTime() - now.getTime());
  const units: [number, string][] = [
    [Math.floor(diff / 86_400_000), "Days"],
    [Math.floor(diff / 3_600_000) % 24, "Hours"],
    [Math.floor(diff / 60_000) % 60, "Minutes"],
    [Math.floor(diff / 1_000) % 60, "Seconds"],
  ];
  return (
    <div className="mt-9">
      <p className="text-[11px] font-bold uppercase tracking-[0.34em] text-[#fff7e6]/70">
        Countdown to {year}
      </p>
      <div className="mt-3 flex justify-center gap-2.5 sm:gap-4">
        {units.map(([value, label]) => (
          <div key={label} className="glass-soft w-[70px] rounded-2xl px-1.5 py-3 sm:w-24 sm:px-2 sm:py-4">
            <p className="text-2xl font-extrabold tabular-nums text-white sm:text-4xl">
              {String(value).padStart(2, "0")}
            </p>
            <p className="mt-0.5 whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.12em] text-amber-200/85 sm:text-[10px] sm:tracking-[0.22em]">
              {label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero glass card (also used as admin live preview)                  */
/* ------------------------------------------------------------------ */

function HeroCard({ display, year, compact = false }: { display: DisplayWish; year: number; compact?: boolean }) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const t = THEMES[display.theme];

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const card = cardRef.current;
    if (!card) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      card.style.transform = `perspective(1100px) rotateX(${((0.5 - py) * 11).toFixed(2)}deg) rotateY(${((px - 0.5) * 13).toFixed(2)}deg)`;
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(560px circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.18), rgba(255,255,255,0.03) 42%, transparent 68%)`;
      }
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(rafRef.current);
    if (cardRef.current) cardRef.current.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    if (glareRef.current) glareRef.current.style.background = "transparent";
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="glass prism-edge relative overflow-hidden rounded-[2rem] transition-transform duration-200 ease-out"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <div className="h-[540px] w-[540px] max-w-none shrink-0">
          <Rangoli />
        </div>
      </div>
      <div ref={glareRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ background: `linear-gradient(115deg, transparent 30%, ${t.t1}22 42%, ${t.t2}26 50%, ${t.t3}22 58%, transparent 72%)` }}
      />
      <div className={`relative z-20 text-center ${compact ? "px-5 py-8" : "px-5 py-10 sm:px-12 sm:py-14"}`} style={{ transform: "translateZ(46px)" }}>
        <p className="text-[11px] font-bold uppercase tracking-[0.42em] text-amber-200/90 sm:text-xs">
          {display.symbol} {display.greeting || "Shubh Nav Varsh"} {display.symbol}
        </p>
        {display.headline ? (
          <h1 className={`font-display gold-text mt-4 font-black leading-[1.02] ${compact ? "text-4xl" : "text-5xl sm:text-7xl"}`}>
            {display.headline}
          </h1>
        ) : (
          <h1 className="font-display mt-4 leading-[0.95]">
            <span className={`block font-semibold italic text-[#fff7e6] ${compact ? "text-3xl" : "text-4xl sm:text-6xl"}`}>Happy</span>
            <span
              className={`block bg-clip-text font-black uppercase tracking-tight text-transparent ${compact ? "text-5xl" : "text-6xl sm:text-8xl"}`}
              style={{ backgroundImage: `linear-gradient(100deg, #fff3c4, ${t.t1} 30%, #ffffff 50%, ${t.t2} 72%, ${t.t1})` }}
            >
              New Year
            </span>
          </h1>
        )}
        <p
          aria-label={`Year ${year}`}
          className={`font-display mt-1 font-black leading-none tracking-[0.08em] ${compact ? "text-6xl" : "text-7xl sm:text-9xl"}`}
          style={{ color: "transparent", WebkitTextStroke: `2px ${t.t1}`, textShadow: `0 0 34px ${t.t2}55` }}
        >
          {year}
        </p>

        <div className="mx-auto mt-7 flex max-w-md items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-300/80" />
          <Sparkles className="h-5 w-5 text-amber-300" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-300/80" />
        </div>

        <p className={`font-display mt-6 italic ${compact ? "text-xl" : "text-2xl sm:text-3xl"}`}>
          Dear{" "}
          <span className="bg-clip-text font-bold not-italic text-transparent" style={{ backgroundImage: `linear-gradient(92deg, ${t.t1}, ${t.t2}, ${t.t3})` }}>
            {display.recipient}
          </span>
          ,
        </p>
        <p className={`mx-auto mt-4 max-w-xl leading-relaxed text-[#fff7e6]/92 ${compact ? "text-sm" : "text-base sm:text-lg"}`}>
          {display.message}
        </p>
        <p className="font-display mt-6 text-xl italic text-amber-100">
          — With love, <span className="font-bold not-italic">{display.sender}</span>
        </p>

        {display.code && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-black/30 px-4 py-1.5 font-mono text-sm text-amber-100">
            <KeyRound className="h-4 w-4" /> {display.code}
          </p>
        )}

        {display.show_countdown && !compact && <Countdown year={year} />}

        <div className="mt-8 flex items-end justify-between px-1" aria-hidden="true">
          <Diya />
          <Heart className="mb-1 h-5 w-5 text-rose-400" fill="currentColor" />
          <Diya />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Mailbox Surprise — NORMAL professional mailbox (koi piece/panel    */
/*  nahi). Ek bada saaf mailbox smooth aata hai, photo pehle load      */
/*  hota hai, phir dhakkan khulta hai aur photo + message card ZOOM    */
/*  hokar bahar nikalta hai. Set kiye seconds ke baad professional     */
/*  OUT animation: card zoom hokar wapas mailbox ke andar, dhakkan     */
/*  band, phir poora mailbox glow ring + sparkles ke saath smooth      */
/*  upar uthkar fade ho jata hai — uske baad Grand Fireworks.          */
/* ------------------------------------------------------------------ */

interface MailboxConfig {
  recipient: string;
  sender: string;
  symbol: string;
  theme: ThemeKey;
  photoUrl: string;
  message: string;
  seconds: number;
}

type MailboxPhase = "enter" | "ready" | "open" | "return" | "exit";

function MailboxShow({
  config,
  year,
  onDone,
}: {
  config: MailboxConfig;
  year: number;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<MailboxPhase>("enter");
  const [photoState, setPhotoState] = useState<"none" | "loading" | "ready" | "error">(
    config.photoUrl ? "loading" : "none",
  );
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const t = THEMES[config.theme];
  const seconds = Math.min(30, Math.max(3, Math.round(config.seconds) || 8));

  /* Photo pehle load, phir mailbox open: dhakkan tabhi khulega jab
     photo ready ho (ya zyada der ho to cap ke baad khul jayega,
     photo aate hi fade-in ho jayega — blank kabhi nahi dikhega). */
  const resolvePhotoRef = useRef<(() => void) | null>(null);
  const photoReadyRef = useRef<Promise<void> | null>(null);
  if (photoReadyRef.current === null) {
    photoReadyRef.current = new Promise<void>((resolve) => {
      resolvePhotoRef.current = resolve;
    });
  }

  useEffect(() => {
    if (!config.photoUrl) {
      resolvePhotoRef.current?.();
      return;
    }
    let alive = true;
    const img = new Image();
    img.fetchPriority = "high";
    img.decoding = "async";
    img.onload = () => {
      if (!alive) return;
      setPhotoState("ready");
      const finish = () => resolvePhotoRef.current?.();
      if (typeof img.decode === "function") {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = () => {
      if (alive) setPhotoState("error");
      resolvePhotoRef.current?.();
    };
    img.src = config.photoUrl;
    return () => {
      alive = false;
    };
  }, [config.photoUrl]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });
    void (async () => {
      /* Normal mailbox smooth andar aata hai */
      await wait(reduced ? 250 : 780);
      if (cancelled) return;
      setPhase("ready");
      /* Photo load ka wait — cap ke saath, taaki slow link par atke nahi */
      await Promise.race([photoReadyRef.current ?? Promise.resolve(), wait(reduced ? 200 : 1700)]);
      if (cancelled) return;
      /* Dhakkan khulta hai, photo card zoom hokar bahar */
      setPhase("open");
      await wait(seconds * 1000);
      if (cancelled) return;
      /* OUT step 1: card zoom hokar wapas andar, dhakkan band */
      setPhase("return");
      await wait(reduced ? 300 : 1150);
      if (cancelled) return;
      /* OUT step 2: poora mailbox professional smooth exit */
      setPhase("exit");
      await wait(reduced ? 300 : 1150);
      if (cancelled) return;
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current();
      }
    })();
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [seconds]);

  const skip = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDoneRef.current();
  };

  const sparks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: 16 + ((i * 61) % 68),
        delay: (i % 7) * 0.38,
        size: 5 + ((i * 7) % 8),
        color: t.colors[i % t.colors.length] ?? "#f5b301",
      })),
    [t],
  );
  const exitSparks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const dist = 105 + ((i * 37) % 85);
        return {
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist * 0.68),
          size: 4 + ((i * 5) % 7),
          color: t.colors[i % t.colors.length] ?? "#f5b301",
        };
      }),
    [t],
  );

  const title =
    phase === "enter"
      ? "Tumhare liye ek mailbox aaya hai…"
      : phase === "ready"
        ? photoState === "loading"
          ? "Photo load ho raha hai…"
          : "Mailbox taiyaar hai!"
        : phase === "open"
          ? `${config.recipient}, tumhare liye ek surprise!`
          : "Ab Grand Fireworks…";

  const lidOpen = phase === "open";
  const cardOut = phase === "open";

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/60 px-4 backdrop-blur-[2px]"
      data-no-firework
      role="dialog"
      aria-modal="true"
      aria-label={`Mailbox surprise for ${config.recipient}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% 45%, transparent 40%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      <p
        aria-live="polite"
        className="mb-title-in font-display relative max-w-xl text-center text-2xl font-black text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)] sm:text-4xl"
        style={{
          opacity: phase === "exit" ? 0 : 1,
          transform: phase === "exit" ? "translateY(-14px)" : undefined,
          transition: "opacity 0.55s ease, transform 0.55s ease",
        }}
      >
        <Mailbox className="mb-1 mr-2 inline h-7 w-7 text-amber-300 sm:h-9 sm:w-9" aria-hidden="true" />
        {title}
      </p>

      <div className="mb-scene relative mt-2 h-[min(64vh,540px)] w-[min(92vw,460px)]">
        {/* Glow behind the mailbox */}
        <div
          aria-hidden="true"
          className="mb-glow absolute bottom-6 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full"
          style={{
            background: `radial-gradient(circle, ${t.t1}55 0%, ${t.t2}33 45%, transparent 70%)`,
            opacity: phase === "exit" ? 0 : undefined,
            transition: "opacity 0.7s ease",
          }}
        />
        {/* Ground shadow */}
        <div
          aria-hidden="true"
          className="absolute bottom-[-6px] left-1/2 h-8 w-64 -translate-x-1/2 rounded-full bg-black/60 blur-md transition-all duration-700"
          style={{
            opacity: phase === "enter" ? 0.3 : phase === "exit" ? 0 : 0.85,
            transform: `translateX(-50%) scaleX(${phase === "enter" ? 0.6 : phase === "exit" ? 0.35 : 1})`,
          }}
        />

        {/* Light rays — dhakkan khulte hi andar se roshni */}
        <div
          aria-hidden="true"
          className="mb-rays absolute bottom-[120px] left-1/2 z-10 h-[340px] w-[340px] -translate-x-1/2 rounded-full transition-opacity duration-700"
          style={{
            opacity: phase === "open" ? 0.5 : 0,
            background: `repeating-conic-gradient(from 0deg, ${t.t1}40 0deg 7deg, transparent 7deg 18deg)`,
            WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 68%)",
            maskImage: "radial-gradient(circle, black 0%, transparent 68%)",
          }}
        />

        {/* Sparks rising out of the open mailbox */}
        {phase === "open" &&
          sparks.map((sp, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="mb-spark absolute bottom-[190px] z-10 rounded-full"
              style={{
                left: `${sp.left}%`,
                width: sp.size,
                height: sp.size,
                background: sp.color,
                boxShadow: `0 0 12px 3px ${sp.color}88`,
                animationDelay: `${sp.delay}s`,
              }}
            />
          ))}

        {/* Photo + message card — mailbox ke andar se ZOOM hokar bahar
            nikalta hai, seconds tak rukta hai, phir zoom hokar wapas
            andar chala jata hai (professional out ka pehla step). */}
        <div
          className={`mb-card absolute bottom-[132px] left-1/2 z-20 w-[min(80vw,330px)] ${
            phase === "return" || phase === "exit" ? "mb-card-return" : "mb-card-zoom"
          }`}
          style={{
            transform: cardOut
              ? "translate(-50%, 0) rotateX(0deg) scale(1) rotate(0deg)"
              : phase === "return" || phase === "exit"
                ? "translate(-50%, 56%) rotateX(16deg) scale(0.42) rotate(2deg)"
                : "translate(-50%, 56%) rotateX(-16deg) scale(0.38) rotate(-2deg)",
            opacity: cardOut ? 1 : 0,
            transitionDelay: phase === "open" ? "0.28s" : "0s",
          }}
        >
          <div className={phase === "open" ? "mb-bob" : ""}>
            <div className="rounded-[20px] bg-[#fffaf0] p-3 pb-4 text-[#2a1600] shadow-[0_34px_80px_rgba(0,0,0,0.65)] ring-1 ring-amber-200">
              <div className="relative h-[185px] w-full overflow-hidden rounded-[14px] sm:h-[215px]">
                {config.photoUrl && photoState !== "error" ? (
                  <>
                    {photoState === "loading" && (
                      <div aria-hidden="true" className="mb-shimmer absolute inset-0" />
                    )}
                    <img
                      src={config.photoUrl}
                      alt={`${config.recipient} ke liye special photo`}
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{
                        opacity: photoState === "ready" ? 1 : 0,
                        transform: cardOut ? "scale(1)" : "scale(1.22)",
                        transition:
                          "opacity 0.5s ease, transform 1.5s cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                      fetchPriority="high"
                      decoding="async"
                      onLoad={() => setPhotoState("ready")}
                      onError={() => setPhotoState("error")}
                    />
                  </>
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-full w-full flex-col items-center justify-center text-white"
                    style={{ background: `linear-gradient(140deg, ${t.t1}, ${t.t2} 58%, ${t.t3})` }}
                  >
                    <span className="text-6xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]">{config.symbol}</span>
                    <span className="font-display mt-2 text-2xl font-black italic drop-shadow-[0_3px_10px_rgba(0,0,0,0.45)]">
                      Happy New Year {year}
                    </span>
                  </div>
                )}
              </div>
              <p className="font-display mt-3 text-lg font-bold italic leading-tight">
                Dear {config.recipient},
              </p>
              <p className="mt-1.5 line-clamp-4 text-[15px] font-medium leading-snug text-[#4a2c10]">
                {config.message}
              </p>
              <p className="mt-2.5 flex items-center gap-1.5 text-sm font-bold text-[#8a4b00]">
                — {config.sender} ki taraf se
                <Heart className="h-4 w-4 text-rose-500" fill="currentColor" aria-hidden="true" />
              </p>
            </div>
          </div>
        </div>

        {/* NORMAL mailbox — ek hi saaf body, ek dhakkan, post aur flag.
            Koi chhote pieces/panels nahi. */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 mx-auto w-[272px] sm:w-[312px] ${
            phase === "enter" ? "mb-enter" : ""
          } ${phase === "exit" ? "mb-exit" : ""}`}
          style={{ height: 292, transformStyle: "preserve-3d" }}
        >
          {/* Andar ki sunehri roshni */}
          <div
            className="absolute inset-x-8 bottom-[132px] z-[15] h-[84px] rounded-t-full transition-opacity duration-700"
            style={{
              opacity: phase === "open" ? 1 : phase === "ready" && photoState === "loading" ? 0.4 : 0,
              background:
                "radial-gradient(ellipse at 50% 100%, rgba(255,214,110,0.95), rgba(255,140,0,0.35) 58%, transparent 78%)",
            }}
          />

          {/* Flag — pole + jhanda */}
          <div className="absolute -right-1 bottom-[150px] z-40 flex flex-col items-center">
            <span className="block h-4 w-4 rounded-full shadow-[0_0_16px_4px_rgba(245,179,1,0.65)]" style={{ background: "radial-gradient(circle at 35% 30%, #fff3c4, #f5b301 55%, #8a4b12)" }} />
            <span className="relative block h-[104px] w-[7px] rounded-full" style={{ background: "linear-gradient(90deg, #8a4b12, #ffd98a, #8a4b12)" }}>
              <span
                className="mb-flag absolute left-[6px] top-[8px] block h-[34px] w-[52px] rounded-r-[14px] shadow-[0_8px_18px_rgba(0,0,0,0.4)]"
                style={{ background: `linear-gradient(120deg, ${t.t2}, ${t.t3})` }}
              />
            </span>
          </div>

          {/* Post + base */}
          <div
            className="absolute bottom-[10px] left-1/2 z-10 h-[52px] w-[38px] -translate-x-1/2 rounded-[6px]"
            style={{
              background: "linear-gradient(90deg, #2c1503, #8a4b12 45%, #d98a2b 55%, #2c1503)",
              boxShadow: "0 10px 22px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.35)",
            }}
          />
          <div
            className="absolute bottom-0 left-1/2 z-10 h-[16px] w-[190px] -translate-x-1/2 rounded-full"
            style={{
              background: `linear-gradient(180deg, rgba(255,255,255,0.35), rgba(0,0,0,0.3)), linear-gradient(90deg, ${t.t3}, ${t.t1}, ${t.t2})`,
              boxShadow: "0 14px 28px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.5)",
            }}
          />

          {/* Body — ek hi bada saaf hissa */}
          <div
            className="absolute inset-x-0 bottom-[42px] z-30 h-[142px] overflow-hidden rounded-b-[30px] rounded-t-[18px]"
            style={{
              background: [
                "linear-gradient(150deg, rgba(255,255,255,0.34), rgba(255,255,255,0) 42%, rgba(0,0,0,0.30))",
                `linear-gradient(155deg, ${t.t1} 0%, ${t.t2} 58%, ${t.t3} 115%)`,
              ].join(", "),
              border: "1px solid rgba(255,226,160,0.55)",
              boxShadow:
                "0 30px 60px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -18px 30px rgba(0,0,0,0.28)",
            }}
          >
            {/* Upar ki rim */}
            <div className="absolute inset-x-0 top-0 h-[14px]" style={{ background: "linear-gradient(180deg, rgba(255,243,196,0.9), rgba(138,75,18,0.55))" }} />
            {/* Letter slot */}
            <div
              className="absolute left-1/2 top-[30px] h-[12px] w-[58%] -translate-x-1/2 rounded-full"
              style={{
                background: "linear-gradient(180deg, rgba(0,0,0,0.78), rgba(0,0,0,0.45))",
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.85), 0 1px 0 rgba(255,255,255,0.4)",
              }}
            />
            {/* Beech ka emblem */}
            <div
              className="absolute left-1/2 top-[54px] flex h-[54px] w-[54px] -translate-x-1/2 items-center justify-center rounded-full text-[30px] text-amber-200"
              style={{
                background:
                  "radial-gradient(circle at 35% 28%, rgba(255,255,255,0.5), rgba(0,0,0,0.28) 70%), linear-gradient(150deg, #3a1c05, #14082e)",
                border: "1.5px solid rgba(255,226,160,0.8)",
                boxShadow: "0 10px 24px rgba(0,0,0,0.45), inset 0 2px 6px rgba(255,255,255,0.35)",
              }}
            >
              {config.symbol}
            </div>
            {/* Name plate */}
            <div
              className="font-display absolute inset-x-7 bottom-[14px] flex h-[32px] items-center justify-center truncate rounded-[10px] px-2 text-base font-black italic text-white sm:text-lg"
              style={{
                background: "linear-gradient(180deg, rgba(20,8,46,0.72), rgba(20,8,46,0.55))",
                border: "1px solid rgba(255,226,160,0.55)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 18px rgba(0,0,0,0.35)",
                textShadow: "0 2px 6px rgba(0,0,0,0.6)",
              }}
            >
              {config.recipient} ke liye
            </div>
          </div>

          {/* Dhakkan / lid — ek hi bada arch, hinge par khulta/band hota hai */}
          <div
            className="mb-lid absolute -inset-x-2 bottom-[178px] z-40 h-[88px]"
            style={{
              transform: lidOpen ? "rotateX(-106deg)" : "rotateX(0deg)",
              transitionDelay: phase === "return" ? "0.42s" : "0s",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden rounded-t-full"
              style={{
                background: [
                  "linear-gradient(160deg, rgba(255,255,255,0.52), rgba(255,255,255,0) 42%, rgba(0,0,0,0.32))",
                  `linear-gradient(165deg, #fff3c4 0%, ${t.t1} 36%, ${t.t2} 94%)`,
                ].join(", "),
                border: "1px solid rgba(255,226,160,0.65)",
                boxShadow:
                  "0 22px 44px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.65), inset 0 -14px 24px rgba(0,0,0,0.25)",
              }}
            >
              <span className="absolute left-1/2 top-[14px] flex h-8 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-black/25 text-base text-white ring-1 ring-white/45">
                {config.symbol}
              </span>
              <span className="absolute inset-x-0 bottom-0 h-[12px]" style={{ background: "linear-gradient(180deg, rgba(255,243,196,0.85), rgba(138,75,18,0.6))" }} />
            </div>
            {/* Hinges + latch */}
            <span className="absolute -bottom-[5px] left-[16%] h-[14px] w-[32px] rounded-[5px]" style={{ background: "linear-gradient(180deg, #ffe9a8, #b97a10 60%, #6b4306)", boxShadow: "0 4px 10px rgba(0,0,0,0.45)" }} />
            <span className="absolute -bottom-[5px] right-[16%] h-[14px] w-[32px] rounded-[5px]" style={{ background: "linear-gradient(180deg, #ffe9a8, #b97a10 60%, #6b4306)", boxShadow: "0 4px 10px rgba(0,0,0,0.45)" }} />
            <span className="absolute -bottom-[8px] left-1/2 h-[22px] w-[28px] -translate-x-1/2 rounded-[6px]" style={{ background: "linear-gradient(180deg, #fff3c4, #f5b301 55%, #8a4b12)", boxShadow: "0 6px 14px rgba(0,0,0,0.5)" }} />
          </div>

          {/* Professional OUT: glow ring + sparkle burst */}
          {phase === "exit" && (
            <>
              <span aria-hidden="true" className="mb-ring absolute bottom-[150px] left-1/2 z-[45] h-28 w-28 rounded-full border-2 border-amber-200/85" />
              {exitSparks.map((b, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="mb-burst absolute bottom-[176px] left-1/2 z-[45] rounded-full"
                  style={
                    {
                      width: b.size,
                      height: b.size,
                      background: b.color,
                      boxShadow: `0 0 12px 3px ${b.color}99`,
                      "--mb-dx": `${b.dx}px`,
                      "--mb-dy": `${b.dy}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </>
          )}
        </div>
      </div>

      {/* Seconds progress + skip */}
      <div
        className="pb-safe relative mt-1 flex flex-col items-center gap-3"
        style={{
          opacity: phase === "exit" ? 0 : 1,
          transition: "opacity 0.5s ease",
        }}
      >
        <div aria-hidden="true" className="h-1.5 w-56 overflow-hidden rounded-full bg-white/20">
          {phase === "open" && (
            <div
              className="mb-progress h-full w-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500"
              style={{ animationDuration: `${seconds}s` }}
            />
          )}
          {(phase === "enter" || phase === "ready") && (
            <div className="mb-loading-bar h-full w-1/3 rounded-full bg-gradient-to-r from-amber-300 to-rose-500" />
          )}
        </div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-white/75">
          <Timer className="h-4 w-4 text-amber-300" aria-hidden="true" />
          {phase === "ready" && photoState === "loading"
            ? "Photo load ho raha hai, mailbox taiyaar hai…"
            : `Mailbox surprise · ${seconds} second`}
        </p>
        <button
          type="button"
          onClick={skip}
          className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/15 active:scale-95"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" /> Skip — seedha Grand Fireworks
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

interface WishForm {
  recipient: string;
  sender: string;
  message: string;
  theme: ThemeKey;
  headline: string;
  greeting: string;
  symbol: string;
  effect: EffectKey;
  music_url: string;
  music_title: string;
  show_countdown: boolean;
  mailbox_enabled: boolean;
  mailbox_photo_url: string;
  mailbox_message: string;
  mailbox_music_url: string;
  mailbox_seconds: number;
  code: string;
}

const EMPTY_FORM: WishForm = {
  recipient: "",
  sender: "SABUJ",
  message: PRESETS[0]?.message ?? "",
  theme: "royal",
  headline: "",
  greeting: "Shubh Nav Varsh",
  symbol: "✦",
  effect: "mixed",
  music_url: "",
  music_title: "",
  show_countdown: true,
  mailbox_enabled: true,
  mailbox_photo_url: "",
  mailbox_message: "",
  mailbox_music_url: "",
  mailbox_seconds: 8,
  code: "",
};

const inputCls =
  "w-full rounded-2xl border border-amber-200/30 bg-black/35 px-4 py-3 text-base text-white placeholder:text-white/35";
const labelCls = "mb-1.5 block text-sm font-bold text-amber-100";

function adminSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem("hny-admin-unlocked") === "1";
  } catch {
    return false;
  }
}

export function App() {
  const queryClient = useQueryClient();
  const year = useMemo(() => celebrationYear(), []);
  const controllerRef = useRef<FireworkController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mailboxAudioRef = useRef<HTMLAudioElement | null>(null);
  const testAudioRef = useRef<HTMLAudioElement | null>(null);
  const initialRouteRef = useRef<RouteInfo | null>(null);
  if (initialRouteRef.current === null) {
    initialRouteRef.current =
      typeof window !== "undefined" ? parseRoute() : { admin: false, example: false, code: null, payload: null };
  }
  const handledGiftRef = useRef<string>("");

  /* Example/demo sirf admin panel ke andar hai — normal user ko main page
     par button dikhega hi nahi, aur direct example link bhi admin login
     ke baad hi khulega. */
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => adminSessionUnlocked());
  const [pendingExampleAfterLogin, setPendingExampleAfterLogin] = useState(
    () => (initialRouteRef.current?.example ?? false) && !adminSessionUnlocked(),
  );
  const [route, setRoute] = useState<"home" | "admin" | "example">(() => {
    if (initialRouteRef.current?.admin) return "admin";
    if (initialRouteRef.current?.example) {
      return adminSessionUnlocked() ? "example" : "admin";
    }
    return "home";
  });
  const [selectedExampleId, setSelectedExampleId] = useState(EXAMPLE_TEMPLATES[0]?.id ?? "");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPasswordError, setAdminPasswordError] = useState("");
  const [checkingPassword, setCheckingPassword] = useState(false);
  const [displayWish, setDisplayWish] = useState<DisplayWish>(DEFAULT_WISH);
  const [notice, setNotice] = useState("");
  const [giftGate, setGiftGate] = useState<DisplayWish | null>(null);
  const [mailboxShow, setMailboxShow] = useState<MailboxConfig | null>(null);

  const [openCode, setOpenCode] = useState(initialRouteRef.current.code ?? "");
  const [openError, setOpenError] = useState("");
  const [opening, setOpening] = useState(false);

  const [form, setForm] = useState<WishForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [createdWish, setCreatedWish] = useState<Wish | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState("");
  const [search, setSearch] = useState("");

  const [settingsForm, setSettingsForm] = useState<SiteSettingsShape>({ ...DEFAULT_SETTINGS });
  const settingsTouchedRef = useRef(false);
  const [settingsError, setSettingsError] = useState("");

  const [templateName, setTemplateName] = useState("");
  const [templateError, setTemplateError] = useState("");

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [testingUrl, setTestingUrl] = useState("");

  /* ---------- data (Muse backend, local fallback on static hosting) ---------- */

  const list = useQuery({
    queryKey: ["wishes"],
    queryFn: async () => {
      try {
        const data = await api.listWishes({});
        return { ...data, local: false };
      } catch {
        return { wishes: loadLocal().wishes, isOwner: true, local: true };
      }
    },
  });
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      try {
        const data = await api.getSettings({});
        return { ...data, local: false };
      } catch {
        const local = loadLocal();
        return { ...local.settings, isOwner: true, local: true };
      }
    },
  });
  const templates = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      try {
        const data = await api.listTemplates({});
        return { ...data, local: false };
      } catch {
        return { templates: loadLocal().templates, isOwner: true, local: true };
      }
    },
    enabled: route === "admin",
  });

  const isOwner = list.data?.isOwner ?? settings.data?.isOwner ?? false;
  const localMode = list.data?.local ?? settings.data?.local ?? false;
  const wishes = list.data?.wishes ?? [];
  const customTemplates = templates.data?.templates ?? [];
  const totalViews = wishes.reduce((sum, w) => sum + w.views, 0);
  const siteUrl = settings.data?.site_url ?? "";
  const effectiveSiteUrl = detectedSiteUrl(siteUrl);
  const globalMusicUrl = settings.data?.music_url ?? "";
  const globalMusicTitle = settings.data?.music_title ?? "";
  const globalMailboxEnabled = settings.data?.mailbox_enabled ?? true;
  const globalMailboxPhotoUrl = settings.data?.mailbox_photo_url ?? "";
  const globalMailboxMessage = settings.data?.mailbox_message ?? "";
  const globalMailboxMusicUrl = settings.data?.mailbox_music_url ?? "";
  const globalMailboxSeconds = settings.data?.mailbox_seconds ?? 8;

  useEffect(() => {
    if (settings.data && !settingsTouchedRef.current) {
      setSettingsForm({
        site_url: settings.data.site_url,
        music_url: settings.data.music_url,
        music_title: settings.data.music_title,
        mailbox_enabled: settings.data.mailbox_enabled ?? true,
        mailbox_photo_url: settings.data.mailbox_photo_url ?? "",
        mailbox_message: settings.data.mailbox_message ?? "",
        mailbox_music_url: settings.data.mailbox_music_url ?? "",
        mailbox_seconds: settings.data.mailbox_seconds ?? 8,
      });
    }
  }, [settings.data]);

  const selectedExample =
    EXAMPLE_TEMPLATES.find((item) => item.id === selectedExampleId) ?? EXAMPLE_TEMPLATES[0];
  const exampleWish: DisplayWish = selectedExample
    ? {
        recipient: "SABUJ",
        sender: "SABUJ",
        message: selectedExample.message,
        theme: selectedExample.theme,
        headline: selectedExample.headline,
        greeting: selectedExample.greeting,
        symbol: selectedExample.symbol,
        effect: selectedExample.effect,
        music_url: "",
        music_title: "",
        show_countdown: false,
        mailbox_enabled: true,
        mailbox_photo_url: selectedExample.photo,
        mailbox_message: selectedExample.mailboxMessage,
        mailbox_music_url: "",
        mailbox_seconds: selectedExample.seconds,
        code: null,
      }
    : DEFAULT_WISH;
  const display = route === "example" ? exampleWish : displayWish;
  const themeStyle = THEMES[display.theme];

  /* Mailbox photo + music pehle se background me load kar lo, taaki
     Grand Fireworks dabate hi sab fast-fast khule, der na lage. */
  useEffect(() => {
    const photo = display.mailbox_photo_url || globalMailboxPhotoUrl;
    if (photo) {
      const img = new Image();
      img.fetchPriority = "high";
      img.decoding = "async";
      img.src = photo;
    }
    const music = display.mailbox_music_url || globalMailboxMusicUrl;
    if (music) {
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = music;
    }
  }, [display.mailbox_photo_url, globalMailboxPhotoUrl, display.mailbox_music_url, globalMailboxMusicUrl]);
  const previewDisplay: DisplayWish = {
    recipient: form.recipient.trim() || "Friend",
    sender: form.sender.trim() || "SABUJ",
    message: form.message.trim() || (PRESETS[0]?.message ?? ""),
    theme: form.theme,
    headline: form.headline.trim(),
    greeting: form.greeting.trim(),
    symbol: form.symbol || "✦",
    effect: form.effect,
    music_url: form.music_url.trim(),
    music_title: form.music_title.trim(),
    show_countdown: form.show_countdown,
    mailbox_enabled: form.mailbox_enabled,
    mailbox_photo_url: form.mailbox_photo_url.trim(),
    mailbox_message: form.mailbox_message.trim(),
    mailbox_music_url: form.mailbox_music_url.trim(),
    mailbox_seconds: form.mailbox_seconds,
    code: form.code.trim() ? form.code.trim().toLowerCase() : null,
  };

  const showNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 3600);
  };

  /* ---------- music ---------- */

  const currentMusicUrl = route === "example" ? "" : display.music_url || globalMusicUrl;
  const currentMusicTitle = display.music_title || globalMusicTitle || "Celebration music";

  const playMusic = async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio || !currentMusicUrl) return false;
    try {
      await audio.play();
      return true;
    } catch {
      return false;
    }
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicPlaying) {
      audio.pause();
      return;
    }
    const ok = await playMusic();
    if (!ok) showNotice("Music play nahi hua — URL direct MP3 link hona chahiye. Admin panel se check karo.");
  };

  const testMusic = async (url: string) => {
    const clean = url.trim();
    if (!clean) {
      showNotice("Pehle music URL daalo, phir test karo.");
      return;
    }
    if (testingUrl === clean && testAudioRef.current) {
      testAudioRef.current.pause();
      setTestingUrl("");
      return;
    }
    testAudioRef.current?.pause();
    const audio = new Audio(clean);
    audio.loop = true;
    testAudioRef.current = audio;
    audio.onended = () => setTestingUrl("");
    try {
      await audio.play();
      setTestingUrl(clean);
      showNotice("Music chal raha hai — URL sahi hai!");
    } catch {
      setTestingUrl("");
      showNotice("Ye music URL play nahi ho raha. Direct .mp3 link use karo (YouTube/Spotify page link nahi chalega).");
    }
  };

  const stopTestMusic = () => {
    testAudioRef.current?.pause();
    setTestingUrl("");
  };

  /* ---------- navigation ---------- */

  const goExample = () => {
    stopTestMusic();
    setGiftGate(null);
    if (!adminUnlocked && !adminSessionUnlocked()) {
      setPendingExampleAfterLogin(true);
      setRoute("admin");
      window.history.replaceState(null, "", "#/admin");
      window.scrollTo({ top: 0 });
      showNotice("Example demo sirf admin login ke baad khulega.");
      return;
    }
    setPendingExampleAfterLogin(false);
    setRoute("example");
    window.history.replaceState(null, "", "#/example");
    window.scrollTo({ top: 0 });
  };
  const goAdmin = () => {
    stopTestMusic();
    setRoute("admin");
    window.history.replaceState(null, "", "#/admin");
    window.scrollTo({ top: 0 });
  };
  const submitAdminPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (checkingPassword) return;
    setCheckingPassword(true);
    setAdminPasswordError("");
    let ok = false;
    try {
      // Normal path: the server verifies the password (hash comparison),
      // so the password itself is never in the page code.
      const data = await api.verifyAdminPassword({ password: adminPassword });
      ok = data.ok;
    } catch {
      // Static hosting (ZIP wali website) has no server: compare SHA-256
      // hashes locally instead. Only hashes live in the page, not the password.
      try {
        const normalized = adminPassword.trim().toUpperCase().replace(/\s+/g, "");
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
        const hex = [...new Uint8Array(digest)]
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        ok =
          hex === "d134c4cc150f5e98480712bae6fec677cc7e29772891be51981d885bbfdacc5e" ||
          hex === "89828162a02e98ccf39ec15725dd83acf22b512d776ecdc193414a2b2bc9127e";
      } catch {
        ok = false;
      }
    }
    setCheckingPassword(false);
    if (ok) {
      setAdminUnlocked(true);
      setAdminPassword("");
      try {
        window.sessionStorage.setItem("hny-admin-unlocked", "1");
      } catch {
        /* session storage unavailable */
      }
      if (pendingExampleAfterLogin) {
        setPendingExampleAfterLogin(false);
        setRoute("example");
        window.history.replaceState(null, "", "#/example");
        window.scrollTo({ top: 0 });
        showNotice("Admin login ho gaya — Example demo khul gaya.");
      } else {
        showNotice("Admin panel khul gaya. Welcome, SABUJ!");
      }
    } else {
      setAdminPasswordError("Galat password hai. Sahi password likh kar dobara try karo.");
    }
  };
  const lockAdmin = () => {
    setAdminUnlocked(false);
    setPendingExampleAfterLogin(false);
    setAdminPassword("");
    if (route === "example") {
      setRoute("admin");
      window.history.replaceState(null, "", "#/admin");
    }
    try {
      window.sessionStorage.removeItem("hny-admin-unlocked");
    } catch {
      /* session storage unavailable */
    }
    showNotice("Admin panel lock ho gaya.");
  };
  const goHome = (code?: string | null) => {
    stopTestMusic();
    setRoute("home");
    window.history.replaceState(null, "", code ? `#/${code}` : "#/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const onHash = () => {
      const r = parseRoute();
      if (r.admin) setRoute("admin");
      else if (r.example) {
        if (adminSessionUnlocked()) {
          setPendingExampleAfterLogin(false);
          setRoute("example");
        } else {
          setPendingExampleAfterLogin(true);
          setRoute("admin");
        }
      }
      else if (r.code && r.code !== handledGiftRef.current) {
        setRoute("home");
        void openGiftFromLink(r.code, r.payload);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- opening wishes ---------- */

  async function fetchWish(code: string): Promise<DisplayWish | null> {
    try {
      const data = await api.getWish({ code });
      if (data.wish) return wishToDisplay(data.wish);
    } catch {
      /* static hosting — fall through to local */
    }
    const local = loadLocal().wishes.find((w) => w.code === code);
    return local ? wishToDisplay(local) : null;
  }

  async function openGiftFromLink(code: string, payload: string | null) {
    handledGiftRef.current = code;
    setOpenCode(code);
    setOpening(true);
    const fromPayload = payload ? decodeWishPayload(payload, code) : null;
    const found = (await fetchWish(code)) ?? fromPayload;
    setOpening(false);
    if (!found) {
      setOpenError(`No wish found for ${code}. Link dobara check karo, ya code sahi se daalo.`);
      window.setTimeout(
        () => document.getElementById("open")?.scrollIntoView({ behavior: "smooth" }),
        300,
      );
      return;
    }
    setOpenError("");
    setDisplayWish(found);
    setGiftGate(found);
  }

  // Gift link auto-fill on first load: ?code=… / #/code / /code
  useEffect(() => {
    const r = initialRouteRef.current;
    if (r && r.code && !r.admin && !r.example) {
      void openGiftFromLink(r.code, r.payload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Grand Fireworks sequence: pehle normal Mailbox Surprise (dhakkan
     khulta hai, photo card zoom hokar bahar, set seconds tak, phir
     professional out), uske baad full-screen Grand Fireworks. */
  const mailboxConfigFor = (wish: DisplayWish, ignoreGlobalSwitch = false): MailboxConfig | null => {
    if ((!globalMailboxEnabled && !ignoreGlobalSwitch) || !wish.mailbox_enabled) return null;
    return {
      recipient: wish.recipient,
      sender: wish.sender,
      symbol: wish.symbol,
      theme: wish.theme,
      photoUrl: wish.mailbox_photo_url || (ignoreGlobalSwitch ? "" : globalMailboxPhotoUrl),
      message:
        wish.mailbox_message ||
        (ignoreGlobalSwitch ? "" : globalMailboxMessage) ||
        wish.message,
      seconds:
        wish.mailbox_seconds > 0
          ? wish.mailbox_seconds
          : ignoreGlobalSwitch
            ? 8
            : globalMailboxSeconds,
    };
  };

  const stopMailboxMusic = () => {
    mailboxAudioRef.current?.pause();
    mailboxAudioRef.current = null;
  };

  const startGrandFinale = async () => {
    stopMailboxMusic();
    controllerRef.current?.grandFinale();
    if (currentMusicUrl) {
      const ok = await playMusic();
      if (!ok) showNotice("Grand Fireworks shuru! Music ke liye neeche Music button dabao.");
    }
  };

  const celebrateWith = async (wish: DisplayWish, ignoreGlobalSwitch = false) => {
    if (mailboxShow) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    const config = mailboxConfigFor(wish, ignoreGlobalSwitch);
    if (!config) {
      await startGrandFinale();
      return;
    }
    setMailboxShow(config);
    const mailboxMusic =
      wish.mailbox_music_url || (ignoreGlobalSwitch ? "" : globalMailboxMusicUrl);
    if (mailboxMusic) {
      // Mailbox ke andar ki custom music — animation khatm hote hi band,
      // phir normal celebration music ke saath Grand Fireworks.
      stopMailboxMusic();
      const audio = new Audio(mailboxMusic);
      audio.loop = true;
      mailboxAudioRef.current = audio;
      try {
        await audio.play();
      } catch {
        showNotice("Mailbox music play nahi hua — admin panel me direct MP3 link check karo.");
      }
    } else if (currentMusicUrl) {
      void playMusic();
    }
  };

  const celebrate = () => void celebrateWith(display);

  const finishMailbox = () => {
    setMailboxShow(null);
    void startGrandFinale();
  };

  const openManual = async (e: FormEvent) => {
    e.preventDefault();
    const code = openCode.trim().toLowerCase().replace(/^\/+/, "");
    if (!code) {
      setOpenError("Pehle apna gift code likho.");
      return;
    }
    setOpening(true);
    setOpenError("");
    const found = await fetchWish(code);
    setOpening(false);
    if (!found) {
      setOpenError(`No wish found for ${code}. Check the code and try again.`);
      return;
    }
    handledGiftRef.current = code;
    setDisplayWish(found);
    window.history.replaceState(null, "", `#/${code}`);
    showNotice(`Wish khul gayi, ${found.recipient}! Grand Fireworks dabao.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => controllerRef.current?.finale(), 350);
    if (found.music_url || globalMusicUrl) void playMusic();
  };

  // Tap / click anywhere in the sky = fireworks there. Drag = sparkles.
  useEffect(() => {
    let dragging = false;
    let lastSparkle = 0;
    const interactive = (target: EventTarget | null) =>
      target instanceof HTMLElement &&
      Boolean(target.closest("button, input, textarea, select, a, label, [data-no-firework]"));
    const onDown = (e: PointerEvent) => {
      if (interactive(e.target)) return;
      dragging = true;
      controllerRef.current?.launchAt(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging || interactive(e.target)) return;
      const now = performance.now();
      if (now - lastSparkle < 40) return;
      lastSparkle = now;
      controllerRef.current?.sparkle(e.clientX, e.clientY);
    };
    const onUp = () => {
      dragging = false;
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  /* ---------- admin mutations (backend or local fallback) ---------- */

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["wishes"] });
    void queryClient.invalidateQueries({ queryKey: ["settings"] });
    void queryClient.invalidateQueries({ queryKey: ["templates"] });
  };

  const saveWish = useMutation({
    mutationFn: async (): Promise<Wish> => {
      const payload = {
        recipient: form.recipient.trim(),
        sender: form.sender.trim(),
        message: form.message.trim(),
        theme: form.theme,
        code: form.code.trim().toLowerCase(),
        headline: form.headline.trim(),
        greeting: form.greeting.trim(),
        symbol: form.symbol || "✦",
        effect: form.effect,
        music_url: form.music_url.trim(),
        music_title: form.music_title.trim(),
        show_countdown: form.show_countdown,
        mailbox_enabled: form.mailbox_enabled,
        mailbox_photo_url: form.mailbox_photo_url.trim(),
        mailbox_message: form.mailbox_message.trim(),
        mailbox_music_url: form.mailbox_music_url.trim(),
        mailbox_seconds: Math.min(30, Math.max(3, Math.round(form.mailbox_seconds) || 8)),
      };
      if (!localMode) {
        const data =
          editingId !== null
            ? await api.updateWish({ id: editingId, ...payload })
            : await api.createWish(payload);
        return data.wish;
      }
      const local = loadLocal();
      let code = payload.code.replace(/^-+|-+$/g, "");
      if (code && code.length < 3) throw new Error("Custom code needs at least 3 characters.");
      if (!code) code = `${slugify(payload.recipient)}-${randomSuffix()}`;
      const clash = local.wishes.find((w) => w.code === code && w.id !== editingId);
      if (clash) throw new Error(`Code ${code} is already used. Pick another code.`);
      if (editingId !== null) {
        const idx = local.wishes.findIndex((w) => w.id === editingId);
        const existing = local.wishes[idx];
        if (!existing) throw new Error("That wish no longer exists.");
        const updated: Wish = { ...existing, ...payload, code };
        local.wishes[idx] = updated;
        saveLocal(local);
        return updated;
      }
      const created: Wish = {
        ...payload,
        code,
        id: Date.now(),
        views: 0,
        created_at: new Date().toISOString(),
      };
      local.wishes.unshift(created);
      saveLocal(local);
      return created;
    },
    onSuccess: (wish) => {
      setFormError("");
      setCreatedWish(wish);
      setEditingId(null);
      setDisplayWish(wishToDisplay(wish));
      invalidateAll();
      showNotice(`Wish ready: ${wish.code} — invite copy karke ${wish.recipient} ko bhej do.`);
    },
    onError: (error) => setFormError(error.message),
  });

  const deleteWish = useMutation({
    mutationFn: async (id: number) => {
      if (!localMode) return api.deleteWish({ id });
      const local = loadLocal();
      local.wishes = local.wishes.filter((w) => w.id !== id);
      saveLocal(local);
      return { ok: true };
    },
    onSuccess: () => {
      setConfirmDeleteId(null);
      invalidateAll();
      showNotice("Wish deleted.");
    },
    onError: (error) => showNotice(error.message),
  });

  const duplicateWish = useMutation({
    mutationFn: async (wish: Wish): Promise<Wish> => {
      if (!localMode) {
        const data = await api.duplicateWish({ id: wish.id });
        return data.wish;
      }
      const local = loadLocal();
      const copy: Wish = {
        ...wish,
        id: Date.now(),
        code: `${slugify(wish.recipient)}-${randomSuffix()}`,
        views: 0,
        created_at: new Date().toISOString(),
      };
      local.wishes.unshift(copy);
      saveLocal(local);
      return copy;
    },
    onSuccess: (wish) => {
      invalidateAll();
      showNotice(`Copy ban gayi: ${wish.code} — naam badal ke kisi aur ko bhej sakte ho.`);
    },
    onError: (error) => showNotice(error.message),
  });

  const saveSettings = useMutation({
    mutationFn: async () => {
      const payload: SiteSettingsShape = {
        site_url: settingsForm.site_url.trim().replace(/\/+$/, ""),
        music_url: settingsForm.music_url.trim(),
        music_title: settingsForm.music_title.trim(),
        mailbox_enabled: settingsForm.mailbox_enabled,
        mailbox_photo_url: settingsForm.mailbox_photo_url.trim(),
        mailbox_message: settingsForm.mailbox_message.trim(),
        mailbox_music_url: settingsForm.mailbox_music_url.trim(),
        mailbox_seconds: Math.min(30, Math.max(3, Math.round(settingsForm.mailbox_seconds) || 8)),
      };
      if (!localMode) return api.updateSettings(payload);
      const local = loadLocal();
      local.settings = payload;
      saveLocal(local);
      return { ...payload, isOwner: true };
    },
    onSuccess: () => {
      setSettingsError("");
      settingsTouchedRef.current = false;
      invalidateAll();
      showNotice("Settings save ho gayi — ab invites mein full link + music jayega.");
    },
    onError: (error) => setSettingsError(error.message),
  });

  const saveTemplate = useMutation({
    mutationFn: async (): Promise<CustomTemplate> => {
      const payload = {
        name: templateName.trim(),
        theme: form.theme,
        message: form.message.trim(),
        headline: form.headline.trim(),
        greeting: form.greeting.trim(),
        symbol: form.symbol || "✦",
        effect: form.effect,
        music_url: form.music_url.trim(),
        music_title: form.music_title.trim(),
        show_countdown: form.show_countdown,
        mailbox_enabled: form.mailbox_enabled,
        mailbox_photo_url: form.mailbox_photo_url.trim(),
        mailbox_message: form.mailbox_message.trim(),
        mailbox_music_url: form.mailbox_music_url.trim(),
        mailbox_seconds: Math.min(30, Math.max(3, Math.round(form.mailbox_seconds) || 8)),
      };
      if (!localMode) {
        const data = await api.createTemplate(payload);
        return data.template;
      }
      const local = loadLocal();
      const created: CustomTemplate = { ...payload, id: Date.now(), created_at: new Date().toISOString() };
      local.templates.unshift(created);
      saveLocal(local);
      return created;
    },
    onSuccess: (template) => {
      setTemplateName("");
      setTemplateError("");
      invalidateAll();
      showNotice(`Custom template "${template.name}" save ho gaya.`);
    },
    onError: (error) => setTemplateError(error.message),
  });

  const deleteTemplate = useMutation({
    mutationFn: async (id: number) => {
      if (!localMode) return api.deleteTemplate({ id });
      const local = loadLocal();
      local.templates = local.templates.filter((t) => t.id !== id);
      saveLocal(local);
      return { ok: true };
    },
    onSuccess: () => {
      invalidateAll();
      showNotice("Template deleted.");
    },
    onError: (error) => showNotice(error.message),
  });

  /* ---------- admin helpers ---------- */

  const patchForm = (patch: Partial<WishForm>) => setForm((f) => ({ ...f, ...patch }));

  const applyPreset = (preset: Preset) => {
    patchForm({
      theme: preset.theme,
      headline: preset.headline,
      greeting: preset.greeting,
      symbol: preset.symbol,
      effect: preset.effect,
      message: preset.message,
    });
    showNotice(`Template "${preset.name}" lag gaya — naam likh ke customize karo.`);
    document.getElementById("wish-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const applyExampleTemplate = (example: ExampleTemplate) => {
    patchForm({
      theme: example.theme,
      headline: example.headline,
      greeting: example.greeting,
      symbol: example.symbol,
      effect: example.effect,
      message: example.message,
      mailbox_enabled: true,
      mailbox_photo_url: "",
      mailbox_message: example.mailboxMessage,
      mailbox_seconds: example.seconds,
    });
    goAdmin();
    showNotice(
      `"${example.name}" admin form me bhar diya hai — bas apni photo ka direct link daal do, phir wish banao.`,
    );
    window.setTimeout(
      () => document.getElementById("wish-form")?.scrollIntoView({ behavior: "smooth" }),
      250,
    );
  };

  const applyCustomTemplate = (t: CustomTemplate) => {
    patchForm({
      theme: t.theme,
      headline: t.headline,
      greeting: t.greeting,
      symbol: t.symbol,
      effect: t.effect,
      message: t.message || form.message,
      music_url: t.music_url,
      music_title: t.music_title,
      show_countdown: t.show_countdown,
      mailbox_enabled: t.mailbox_enabled ?? true,
      mailbox_photo_url: t.mailbox_photo_url ?? "",
      mailbox_message: t.mailbox_message ?? "",
      mailbox_music_url: t.mailbox_music_url ?? "",
      mailbox_seconds: t.mailbox_seconds ?? 8,
    });
    showNotice(`Custom template "${t.name}" lag gaya.`);
    document.getElementById("wish-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const onSubmitWish = (e: FormEvent) => {
    e.preventDefault();
    if (!form.recipient.trim()) return setFormError("Recipient ka naam likho — kiske liye wish hai?");
    if (!form.sender.trim()) return setFormError("Sender ka naam likho.");
    if (!form.message.trim()) return setFormError("Wish message likho, ya upar se ek template chuno.");
    if (form.music_url.trim() && !/^https?:\/\/[^\s]+$/i.test(form.music_url.trim())) {
      return setFormError("Music URL full link hona chahiye, https:// se shuru.");
    }
    if (form.mailbox_photo_url.trim() && !/^https?:\/\/[^\s]+$/i.test(form.mailbox_photo_url.trim())) {
      return setFormError("Mailbox photo URL full link hona chahiye, https:// se shuru.");
    }
    if (form.mailbox_music_url.trim() && !/^https?:\/\/[^\s]+$/i.test(form.mailbox_music_url.trim())) {
      return setFormError("Mailbox music URL full link hona chahiye, https:// se shuru.");
    }
    setFormError("");
    saveWish.mutate();
  };

  const startEdit = (wish: Wish) => {
    setEditingId(wish.id);
    setForm({
      recipient: wish.recipient,
      sender: wish.sender,
      message: wish.message,
      theme: wish.theme,
      headline: wish.headline,
      greeting: wish.greeting,
      symbol: wish.symbol,
      effect: wish.effect,
      music_url: wish.music_url,
      music_title: wish.music_title,
      show_countdown: wish.show_countdown,
      mailbox_enabled: wish.mailbox_enabled ?? true,
      mailbox_photo_url: wish.mailbox_photo_url ?? "",
      mailbox_message: wish.mailbox_message ?? "",
      mailbox_music_url: wish.mailbox_music_url ?? "",
      mailbox_seconds: wish.mailbox_seconds ?? 8,
      code: wish.code,
    });
    setCreatedWish(null);
    setFormError("");
    document.getElementById("wish-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sender: form.sender });
    setFormError("");
  };

  const previewWish = (wish: Wish) => {
    setDisplayWish(wishToDisplay(wish));
    handledGiftRef.current = wish.code;
    goHome(wish.code);
    window.setTimeout(() => controllerRef.current?.finale(), 400);
  };

  const doCopy = async (key: string, text: string, label: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(""), 2000);
      showNotice(`${label} copied — ab bhej do!`);
    } else {
      showNotice("Copy nahi hua. Text select karke manually copy karo.");
    }
  };

  const exportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ exported_at: new Date().toISOString(), wishes, templates: customTemplates, settings: settings.data ?? null }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "happy-new-year-wishes-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showNotice("Backup download ho gaya.");
  };

  const filteredWishes = wishes.filter((w) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return w.recipient.toLowerCase().includes(q) || w.code.includes(q) || w.message.toLowerCase().includes(q);
  });

  const musicHint = (url: string) =>
    /youtube\.com|youtu\.be|spotify\.com|instagram\.com/i.test(url)
      ? "Ye page link hai — direct .mp3 file ka link chahiye, warna play nahi hoga."
      : "";

  /* ---------- render ---------- */

  return (
    <div className="relative min-h-screen overflow-x-clip text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="#07051f" />
      <FireworksCanvas theme={display.theme} effect={display.effect} soundOn controllerRef={controllerRef} />

      {/* Nebula glows (radial gradients — no expensive blur filters) + moon */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1]">
        <div className="absolute inset-0" style={{ background: `radial-gradient(560px circle at 12% 30%, ${themeStyle.t2}38, transparent 65%), radial-gradient(620px circle at 88% 68%, ${themeStyle.t3}30, transparent 65%), radial-gradient(700px circle at 50% -10%, rgba(245,179,1,0.20), transparent 65%)` }} />
        <div className="absolute right-[7%] top-[9%] h-14 w-14 rounded-full bg-[#fff3c4] shadow-[0_0_50px_18px_rgba(255,226,150,0.35)]">
          <div className="absolute left-2 top-2 h-11 w-11 rounded-full bg-[#0a0730]/85" />
        </div>
      </div>
      <Skyline />
      <MarigoldGarland />
      <Lantern left="3%" delay={0} color="#ff2e88" className="hidden sm:block" />
      <Lantern left="10%" delay={1.2} color="#f5b301" className="hidden md:block" />
      <Lantern left="88%" delay={0.6} color="#00d9c0" className="hidden sm:block" />
      <Lantern left="94%" delay={1.7} color="#ff8a00" className="hidden md:block" />

      {currentMusicUrl && (
        <audio
          ref={audioRef}
          src={currentMusicUrl}
          loop
          preload="none"
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
          onError={() => setMusicPlaying(false)}
        />
      )}

      {route === "home" ? (
        <main className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-28 pt-20 sm:pt-24">
          <section aria-label="New Year greeting" className="rise-in">
            <div className="float-slow mx-auto max-w-3xl">
              <HeroCard display={display} year={year} />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={celebrate}
                className="grand-pulse inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-7 py-3.5 text-base font-extrabold text-white transition hover:brightness-110 active:scale-95"
              >
                <Rocket className="h-5 w-5" /> Grand Fireworks
              </button>
              {currentMusicUrl && (
                <button
                  type="button"
                  aria-pressed={musicPlaying}
                  aria-label={musicPlaying ? `Pause music: ${currentMusicTitle}` : `Play music: ${currentMusicTitle}`}
                  onClick={() => void toggleMusic()}
                  className="glass-soft inline-flex items-center gap-2.5 rounded-full px-5 py-3 font-bold text-[#fff7e6] transition hover:bg-white/15 active:scale-95"
                >
                  {musicPlaying ? <Pause className="h-5 w-5 text-amber-300" /> : <Play className="h-5 w-5 text-amber-300" />}
                  <span className="max-w-[160px] truncate">{currentMusicTitle}</span>
                  {musicPlaying && (
                    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="eq-bar block w-[3px] rounded bg-amber-300" style={{ height: "100%", animationDelay: `${i * 0.18}s` }} />
                      ))}
                    </span>
                  )}
                </button>
              )}
              <a
                href="#open"
                className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold text-[#fff7e6] transition hover:bg-white/15 active:scale-95"
              >
                <Gift className="h-5 w-5 text-rose-300" /> Open Your Wish
              </a>
            </div>
            <p className="mt-4 text-center text-sm text-[#fff7e6]/72">
              Grand Fireworks dabate hi normal mailbox khulega — photo zoom hokar bahar aayegi, phir professional out animation ke baad poori screen par fireworks!
            </p>
          </section>

          {/* Open a wish by gift code */}
          <section id="open" aria-label="Open a personalized wish" className="rise-in mx-auto mt-14 max-w-2xl scroll-mt-24">
            <div className="glass-soft rounded-[1.6rem] p-6 sm:p-8" data-no-firework>
              <h2 className="font-display flex items-center gap-2.5 text-2xl font-bold sm:text-3xl">
                <KeyRound className="h-7 w-7 text-amber-300" /> Open Your Wish
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#fff7e6]/78">
                Kisi ne tumhare liye special wish bheji hai? Link khulte hi gift code{" "}
                <span className="font-bold text-amber-200">auto-fill</span> ho jata hai — ya apna secret code
                yahan daalo, jaise <span className="font-mono text-amber-200">rahul-x7k2</span>.
              </p>
              <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => void openManual(e)}>
                <label className="sr-only" htmlFor="open-code">Gift code</label>
                <div className="flex flex-1 items-center rounded-2xl border border-amber-200/30 bg-black/35 px-4">
                  <KeyRound className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <input
                    id="open-code"
                    value={openCode}
                    onChange={(e) => setOpenCode(e.target.value.toLowerCase().replace(/^\/+/, ""))}
                    placeholder="your-gift-code"
                    autoComplete="off"
                    className="w-full bg-transparent px-1.5 py-3 font-mono text-base text-white placeholder:text-white/35"
                  />
                  {openCode.trim().length >= 3 && (
                    <Check className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
                  )}
                </div>
                <button
                  type="submit"
                  disabled={opening}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-6 py-3 font-extrabold text-white shadow-[0_12px_30px_rgba(255,46,136,0.4)] transition hover:brightness-110 active:scale-95 disabled:opacity-60"
                >
                  <Gift className="h-5 w-5" /> {opening ? "Opening…" : "Open Wish"}
                </button>
              </form>
              {openCode.trim().length >= 3 && !openError && (
                <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-200">
                  <Sparkles className="h-4 w-4" /> Gift code ready hai — Open Wish dabao, phir Grand Fireworks!
                </p>
              )}
              {openError && (
                <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-100">
                  {openError}
                </p>
              )}
            </div>
          </section>

          <footer className="mt-16 text-center">
            <div className="flex items-end justify-center gap-8" aria-hidden="true">
              <Diya />
              <Diya className="scale-125" />
              <Diya />
            </div>
            <p className="font-display mt-5 text-xl italic text-amber-100">
              Shubh Nav Varsh — Happy New Year {year}
            </p>
            <p className="mt-1.5 text-sm text-[#fff7e6]/60">Made with love by SABUJ · Tap the sky, make a wish</p>
            {/* Hidden admin entry — deliberately tiny; /admin also works. */}
            <button
              type="button"
              aria-label="Admin login"
              onClick={goAdmin}
              className="mt-6 inline-flex items-center gap-1 text-[10px] font-medium tracking-widest text-white/25 transition hover:text-white/70"
            >
              <Crown className="h-3 w-3" /> admin
            </button>
          </footer>
        </main>
      ) : route === "example" && adminUnlocked ? (
        <main
          className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-28 pt-20 sm:pt-24"
          data-no-firework
        >
          <button
            type="button"
            onClick={goAdmin}
            className="glass-soft inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition hover:bg-white/15 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" /> Back to admin panel
          </button>

          <section aria-label="Mailbox example page" className="rise-in mt-6">
            <div className="glass rounded-[1.8rem] p-6 sm:p-9">
              <p className="text-[11px] font-bold uppercase tracking-[0.34em] text-amber-200/90">
                Normal Mailbox · Photo Zoom · Professional Out
              </p>
              <h2 className="font-display mt-3 flex flex-wrap items-center gap-3 text-3xl font-black sm:text-5xl">
                <Mailbox className="h-9 w-9 text-rose-300 sm:h-12 sm:w-12" />
                Example Page — Photo Template Check Karo
              </h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-[#fff7e6]/82">
                Bhai, ye admin-only page sirf check karne ke liye hai — normal user ko ye nahi
                dikhega. Neeche normal photos wale 3 ready
                example templates hain. Koi bhi template chuno, phir{" "}
                <span className="font-bold text-amber-200">Grand Fireworks Example Chalao</span>{" "}
                dabao — normal mailbox aayega, dhakkan khulega, photo zoom hokar bahar niklegi,
                message dikhega, phir card wapas andar aur mailbox professional out animation ke
                saath gayab hokar fireworks chalenge.
              </p>

              <div className="mt-7 grid gap-4 md:grid-cols-3">
                {EXAMPLE_TEMPLATES.map((example) => {
                  const active = selectedExample?.id === example.id;
                  const theme = THEMES[example.theme];
                  return (
                    <article
                      key={example.id}
                      className={`overflow-hidden rounded-[1.5rem] border bg-black/25 transition ${
                        active
                          ? "border-amber-300 shadow-[0_0_28px_rgba(245,179,1,0.38)]"
                          : "border-white/15"
                      }`}
                    >
                      <img
                        src={example.photo}
                        alt={example.photoAlt}
                        className="h-44 w-full object-cover"
                        loading="eager"
                        decoding="async"
                      />
                      <div className="p-4">
                        <p className="flex items-center gap-2 font-extrabold text-white">
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 rounded-full"
                            style={{
                              background: `conic-gradient(${theme.t1}, ${theme.t2}, ${theme.t3}, ${theme.t1})`,
                            }}
                          />
                          {example.symbol} {example.name}
                        </p>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#fff7e6]/75">
                          {example.mailboxMessage}
                        </p>
                        <p className="mt-3 text-xs font-bold text-amber-100/85">
                          {theme.label} · {example.seconds} second photo
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            aria-pressed={active}
                            aria-label={`Example template chuno: ${example.name}`}
                            onClick={() => setSelectedExampleId(example.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold transition active:scale-95 ${
                              active
                                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-[#2a1600]"
                                : "bg-white/12 text-white hover:bg-white/20"
                            }`}
                          >
                            {active ? <Check className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            {active ? "Selected" : "Ye Template Chuno"}
                          </button>
                          <a
                            href={example.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-white/55 underline-offset-4 transition hover:text-amber-200 hover:underline"
                          >
                            Photo source
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {selectedExample && (
                <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_0.9fr]">
                  <div>
                    <p className="mb-2.5 flex items-center gap-2 text-sm font-bold text-amber-100">
                      <Eye className="h-4 w-4" /> Selected example aisa dikhega
                    </p>
                    <HeroCard display={exampleWish} year={year} compact />
                  </div>
                  <div className="rounded-[1.5rem] border border-rose-300/35 bg-gradient-to-br from-rose-500/14 via-fuchsia-600/10 to-amber-400/12 p-5">
                    <h3 className="font-display flex items-center gap-2 text-xl font-bold">
                      <Mailbox className="h-5 w-5 text-rose-300" /> Animation me kya hoga?
                    </h3>
                    <ol className="mt-4 grid gap-3 text-sm leading-relaxed text-[#fff7e6]/85">
                      <li><span className="font-extrabold text-amber-200">1.</span> Normal mailbox smooth aayega — koi chocolate jaise pieces nahi.</li>
                      <li><span className="font-extrabold text-amber-200">2.</span> Photo pehle load hogi, phir dhakkan upar khulega.</li>
                      <li><span className="font-extrabold text-amber-200">3.</span> Photo + message card zoom hokar bahar niklega aur {selectedExample.seconds} second rukega.</li>
                      <li><span className="font-extrabold text-amber-200">4.</span> Professional out: card zoom hokar wapas andar, dhakkan band, mailbox glow ke saath smooth gayab.</li>
                      <li><span className="font-extrabold text-amber-200">5.</span> Uske baad full-screen Grand Fireworks.</li>
                    </ol>
                    <img
                      src={selectedExample.photo}
                      alt={selectedExample.photoAlt}
                      className="mt-5 h-40 w-full rounded-2xl object-cover ring-1 ring-white/25"
                      decoding="async"
                    />
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => void celebrateWith(exampleWish, true)}
                        className="grand-pulse inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-3.5 font-extrabold text-white transition hover:brightness-110 active:scale-95"
                      >
                        <Rocket className="h-5 w-5" /> Grand Fireworks Example Chalao
                      </button>
                      <button
                        type="button"
                        onClick={() => applyExampleTemplate(selectedExample)}
                        className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-3.5 font-bold transition hover:bg-white/15 active:scale-95"
                      >
                        <Sparkles className="h-5 w-5 text-amber-300" /> Admin Me Template Bharo
                      </button>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-white/55">
                      Admin me template bharne ke baad bas apni photo ka direct link daalna hai.
                      Wish create hote hi share message me uska full URL automatic aa jayega.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      ) : (
        /* ================= ADMIN (hidden route: /admin) ================= */
        <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-28 pt-20 sm:pt-24" data-no-firework>
          <button
            type="button"
            onClick={() => goHome(displayWish.code)}
            className="glass-soft inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition hover:bg-white/15 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" /> Back to greeting
          </button>

          {!adminUnlocked ? (
            <section aria-label="Admin password" className="rise-in mx-auto mt-14 max-w-md">
              <div className="glass rounded-[1.8rem] p-8 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/15">
                  <Lock className="h-8 w-8 text-amber-300" />
                </span>
                <h2 className="font-display mt-5 text-3xl font-black">Admin Password</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#fff7e6]/80">
                  Admin panel kholne ke liye password likho. Sahi password par hi panel khulega.
                </p>
                <form className="mt-6 grid gap-3" onSubmit={(e) => void submitAdminPassword(e)}>
                  <label className="sr-only" htmlFor="admin-password">Admin password</label>
                  <input
                    {...FIELDS.verifyAdminPassword.password}
                    id="admin-password"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Password likho"
                    autoComplete="current-password"
                    className={`${inputCls} text-center font-mono`}
                  />
                  {adminPasswordError && (
                    <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-100">
                      {adminPasswordError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={checkingPassword}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-3.5 font-extrabold text-white transition hover:brightness-110 active:scale-95 disabled:opacity-60"
                  >
                    <KeyRound className="h-5 w-5" /> {checkingPassword ? "Check ho raha hai…" : "Admin Panel Kholo"}
                  </button>
                </form>
              </div>
            </section>
          ) : list.isPending ? (
            <p className="mt-16 text-center text-white/70">Admin panel load ho raha hai…</p>
          ) : (
            <section aria-label="Admin panel" className="rise-in mt-6">
              <div className="glass rounded-[1.8rem] p-6 sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display flex items-center gap-2.5 text-3xl font-black sm:text-4xl">
                      <Crown className="h-8 w-8 text-amber-300" /> Admin Panel
                    </h2>
                    <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#fff7e6]/78">
                      Har bande ke naam ki alag wish banao — theme, headline, music, fireworks aur Mailbox Surprise (photo, message, custom music, seconds) sab customize karo.
                      Invite link khulte hi gift code auto-fill hoga aur Grand Fireworks button aayega.
                      {localMode && " (Static hosting mode: wishes is device par save hoti hain aur link ke andar travel karti hain.)"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="glass-soft rounded-2xl px-4 py-2.5 text-center">
                      <p className="text-2xl font-extrabold tabular-nums">{wishes.length}</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200/85">Wishes</p>
                    </div>
                    <div className="glass-soft rounded-2xl px-4 py-2.5 text-center">
                      <p className="text-2xl font-extrabold tabular-nums">{totalViews}</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200/85">Views</p>
                    </div>
                    <button
                      type="button"
                      onClick={exportBackup}
                      className="glass-soft inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition hover:bg-white/15 active:scale-95"
                    >
                      <Download className="h-4 w-4" /> Backup
                    </button>
                    <button
                      type="button"
                      onClick={lockAdmin}
                      className="glass-soft inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition hover:bg-white/15 active:scale-95"
                    >
                      <Lock className="h-4 w-4" /> Lock
                    </button>
                  </div>
                </div>

                {!isOwner && !localMode && (
                  <p role="note" className="mt-6 rounded-2xl border border-amber-300/40 bg-amber-400/12 px-5 py-3.5 text-sm font-semibold leading-relaxed text-amber-100">
                    Password sahi hai, panel khul gaya. Ek baat: ye Muse wala version hai, isliye wishes
                    save karne ke liye owner ke account/device se kholo. ZIP wali static website
                    (Vercel / Render / Railway) par password se hi sab kuch chalega.
                  </p>
                )}

                {/* ---- Site settings: full link + default music ---- */}
                <div className="glass-soft mt-8 rounded-3xl p-5 sm:p-6">
                  <h3 className="font-display flex items-center gap-2 text-xl font-bold">
                    <Link2 className="h-5 w-5 text-amber-300" /> Website Link + Default Music
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#fff7e6]/75">
                    Share message ke liye website URL <span className="font-bold text-amber-200">automatic detect</span> hota
                    hai — wish create hote hi uska full URL generated message ke andar aa jayega, alag se
                    link copy karke message me daalna nahi padega. Agar apni deployed website
                    (Vercel / Render / Railway) ka URL use karna hai to yahan save kar do, wahi sabse
                    pehle chalega. Default music har wish par chalega, jab tak wish ki apni music na ho.
                  </p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="site-url" className={labelCls}>Website ka full URL</label>
                      <input
                        {...FIELDS.updateSettings.site_url}
                        id="site-url"
                        value={settingsForm.site_url}
                        onChange={(e) => {
                          settingsTouchedRef.current = true;
                          setSettingsForm((s) => ({ ...s, site_url: e.target.value }));
                        }}
                        placeholder="Khaali chhodo — URL automatic detect hoga"
                        autoComplete="off"
                        className={inputCls}
                      />
                      <p className="mt-2 break-all rounded-xl bg-black/25 px-3 py-2 text-xs leading-relaxed text-emerald-100/90">
                        <Check className="mr-1 inline h-3.5 w-3.5" />
                        Abhi automatic URL: <span className="font-mono">{effectiveSiteUrl}</span>
                      </p>
                    </div>
                    <div>
                      <label htmlFor="global-music-title" className={labelCls}>Default music ka naam</label>
                      <input
                        {...FIELDS.updateSettings.music_title}
                        id="global-music-title"
                        value={settingsForm.music_title}
                        onChange={(e) => {
                          settingsTouchedRef.current = true;
                          setSettingsForm((s) => ({ ...s, music_title: e.target.value }));
                        }}
                        placeholder="e.g. Happy New Year Song"
                        className={inputCls}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="global-music-url" className={labelCls}>
                        <Music className="mr-1 inline h-4 w-4" /> Default music URL (direct MP3 link)
                      </label>
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <input
                          {...FIELDS.updateSettings.music_url}
                          id="global-music-url"
                          value={settingsForm.music_url}
                          onChange={(e) => {
                            settingsTouchedRef.current = true;
                            setSettingsForm((s) => ({ ...s, music_url: e.target.value }));
                          }}
                          placeholder="https://example.com/song.mp3"
                          autoComplete="off"
                          className={`${inputCls} flex-1`}
                        />
                        <button
                          type="button"
                          onClick={() => void testMusic(settingsForm.music_url)}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 px-5 py-3 font-bold transition hover:bg-white/20 active:scale-95"
                        >
                          {testingUrl === settingsForm.music_url.trim() && testingUrl ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          Test Play
                        </button>
                      </div>
                      {musicHint(settingsForm.music_url) && (
                        <p className="mt-2 text-sm font-semibold text-amber-200">{musicHint(settingsForm.music_url)}</p>
                      )}
                    </div>
                  </div>

                    <div className="mt-6 rounded-3xl border border-rose-300/35 bg-gradient-to-br from-rose-500/14 via-fuchsia-600/10 to-amber-400/12 p-5">
                      <h4 className="font-display flex items-center gap-2 text-lg font-bold">
                        <Mailbox className="h-5 w-5 text-rose-300" /> Default Mailbox Surprise (sab wishes ke liye)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#fff7e6]/78">
                        Grand Fireworks dabate hi ek normal saaf mailbox aayega. Photo pehle load hoga, phir dhakkan
                        upar khulega aur photo + message card zoom hokar bahar niklega. Set kiye seconds ke baad
                        card zoom hokar wapas andar jayega, dhakkan band hoga aur mailbox professional smooth
                        out animation ke saath gayab hokar poori screen par Grand Fireworks karega.
                      </p>
                      <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-bold text-[#fff7e6]">
                        <input type="checkbox" checked={settingsForm.mailbox_enabled}
                          onChange={(e) => setSettingsForm((st) => ({ ...st, mailbox_enabled: e.target.checked }))}
                          className="h-5 w-5 accent-rose-400" />
                        Mailbox Surprise ON rakho
                      </label>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label htmlFor="global-mailbox-photo" className={labelCls}>
                            <ImageIcon className="mr-1 inline h-4 w-4" /> Mailbox photo URL (direct image link, optional)
                          </label>
                          <input {...FIELDS.updateSettings.mailbox_photo_url} id="global-mailbox-photo" value={settingsForm.mailbox_photo_url}
                            onChange={(e) => setSettingsForm((st) => ({ ...st, mailbox_photo_url: e.target.value }))}
                            placeholder="https://example.com/photo.jpg" autoComplete="off" className={inputCls} />
                          {settingsForm.mailbox_photo_url.trim() && /^https?:\/\/[^\s]+$/i.test(settingsForm.mailbox_photo_url.trim()) && (
                            <img src={settingsForm.mailbox_photo_url.trim()} alt="Mailbox photo preview"
                              className="mt-2.5 h-28 w-full rounded-2xl object-cover ring-1 ring-white/25"
                              onError={(e) => { e.currentTarget.style.display = "none"; }} />
                          )}
                          <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                            Photo kisi free image-host par upload karke uska direct link paste karo. Photo na ho to
                            theme wala sundar card dikhega.
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="global-mailbox-message" className={labelCls}>
                            Mailbox ke andar wala message <span className="font-medium text-white/55">(khaali = wish message)</span>
                          </label>
                          <textarea {...FIELDS.updateSettings.mailbox_message} id="global-mailbox-message" value={settingsForm.mailbox_message} rows={3}
                            onChange={(e) => setSettingsForm((st) => ({ ...st, mailbox_message: e.target.value }))}
                            placeholder="Photo ke neeche ye message dikhega…"
                            className={`${inputCls} resize-y leading-relaxed`} />
                          <p className="mt-1.5 text-right text-xs tabular-nums text-white/45">{settingsForm.mailbox_message.length}/400</p>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="global-mailbox-music" className={labelCls}>
                            <Music className="mr-1 inline h-4 w-4" /> Mailbox ki custom music URL (direct MP3 link, optional)
                          </label>
                          <div className="flex flex-col gap-2.5 sm:flex-row">
                            <input {...FIELDS.updateSettings.mailbox_music_url} id="global-mailbox-music" value={settingsForm.mailbox_music_url}
                              onChange={(e) => setSettingsForm((st) => ({ ...st, mailbox_music_url: e.target.value }))}
                              placeholder="https://example.com/mailbox-song.mp3" autoComplete="off"
                              className={`${inputCls} flex-1`} />
                            <button type="button" onClick={() => void testMusic(settingsForm.mailbox_music_url)}
                              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 px-5 py-3 font-bold transition hover:bg-white/20 active:scale-95">
                              {testingUrl === settingsForm.mailbox_music_url.trim() && testingUrl ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                              Test Play
                            </button>
                          </div>
                          {musicHint(settingsForm.mailbox_music_url) && (
                            <p className="mt-2 text-sm font-semibold text-amber-200">{musicHint(settingsForm.mailbox_music_url)}</p>
                          )}
                          <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                            Ye music sirf mailbox animation ke time chalegi. Khatm hote hi normal celebration
                            music ke saath Grand Fireworks shuru hoga.
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="global-mailbox-seconds" className={labelCls}>
                            <Timer className="mr-1 inline h-4 w-4" /> Photo + message kitne second dikhe? (3–30 second)
                          </label>
                          <div className="flex flex-wrap items-center gap-3">
                            <input {...FIELDS.updateSettings.mailbox_seconds} type="range" aria-label="Mailbox seconds slider"
                              value={settingsForm.mailbox_seconds}
                              onChange={(e) => setSettingsForm((st) => ({ ...st, mailbox_seconds: Number(e.target.value) }))}
                              className="min-w-[160px] flex-1 accent-rose-400" />
                            <div className="flex items-center gap-1.5">
                              <input {...FIELDS.updateSettings.mailbox_seconds} id="global-mailbox-seconds"
                                value={settingsForm.mailbox_seconds}
                                onChange={(e) => setSettingsForm((st) => ({ ...st, mailbox_seconds: Math.min(30, Math.max(3, Number(e.target.value) || 3)) }))}
                                className="w-20 rounded-2xl border border-amber-200/30 bg-black/35 px-3 py-2.5 text-center text-base font-bold text-white" />
                              <span className="text-sm font-bold text-amber-100">second</span>
                            </div>
                            <div className="flex gap-1.5" role="group" aria-label="Quick seconds">
                              {[5, 8, 10, 15].map((sec) => (
                                <button key={sec} type="button" aria-pressed={settingsForm.mailbox_seconds === sec}
                                  aria-label={`Mailbox ${sec} second`}
                                  onClick={() => setSettingsForm((st) => ({ ...st, mailbox_seconds: sec }))}
                                  className={`rounded-full border px-3 py-1.5 text-sm font-bold transition active:scale-95 ${
                                    settingsForm.mailbox_seconds === sec
                                      ? "border-rose-300 bg-rose-500/30 text-white"
                                      : "border-white/20 bg-white/6 text-[#fff7e6]/85 hover:bg-white/12"
                                  }`}>
                                  {sec}s
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button type="button"
                        onClick={() => {
                          if (!settingsForm.mailbox_enabled) {
                            showNotice("Pehle Mailbox Surprise ON karo, phir preview dekho.");
                            return;
                          }
                          const preview: DisplayWish = {
                            ...DEFAULT_WISH,
                            mailbox_enabled: true,
                            mailbox_photo_url: settingsForm.mailbox_photo_url.trim(),
                            mailbox_message: settingsForm.mailbox_message.trim(),
                            mailbox_music_url: settingsForm.mailbox_music_url.trim(),
                            mailbox_seconds: settingsForm.mailbox_seconds,
                          };
                          setDisplayWish(preview);
                          void celebrateWith(preview, true);
                        }}
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-fuchsia-600 px-6 py-3 font-extrabold text-white shadow-[0_12px_30px_rgba(255,46,136,0.4)] transition hover:brightness-110 active:scale-95">
                        <Mailbox className="h-5 w-5" /> Default Mailbox Preview Karo
                      </button>
                    </div>

                  {settingsError && (
                    <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-100">
                      {settingsError}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={saveSettings.isPending}
                    onClick={() => saveSettings.mutate()}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 font-extrabold text-[#2a1600] transition hover:brightness-110 active:scale-95 disabled:opacity-60"
                  >
                    <Check className="h-5 w-5" /> {saveSettings.isPending ? "Save ho raha hai…" : "Save Settings"}
                  </button>
                </div>

                {/* ---- Mailbox example templates (photo ke saath check karo) ---- */}
                <div className="mt-10 rounded-3xl border border-fuchsia-300/35 bg-gradient-to-br from-fuchsia-500/14 via-rose-500/10 to-amber-400/12 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display flex items-center gap-2 text-2xl font-bold">
                        <Mailbox className="h-6 w-6 text-rose-300" /> Mailbox Example Templates
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#fff7e6]/78">
                        Normal photos ke saath 3 ready example templates bana diye hain. Ye example
                        sirf admin panel ke andar hai — normal user ko main page par nahi dikhega.
                        Example Page kholkar click karo aur check karo — photo zoom hokar bahar
                        aayegi aur professional out animation chalega.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={goExample}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 px-5 py-3 font-extrabold text-white shadow-[0_12px_30px_rgba(255,46,136,0.4)] transition hover:brightness-110 active:scale-95"
                    >
                      <Eye className="h-5 w-5" /> Example Page Kholo
                    </button>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {EXAMPLE_TEMPLATES.map((example) => (
                      <button
                        key={example.id}
                        type="button"
                        aria-label={`Example page par ${example.name} check karo`}
                        onClick={() => {
                          setSelectedExampleId(example.id);
                          goExample();
                        }}
                        className="group overflow-hidden rounded-2xl border border-white/15 bg-black/25 text-left transition hover:border-amber-300/60 active:scale-[0.98]"
                      >
                        <img
                          src={example.photo}
                          alt={example.photoAlt}
                          className="h-28 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="block p-3">
                          <span className="block text-sm font-extrabold text-white">
                            {example.symbol} {example.name}
                          </span>
                          <span className="mt-1 block text-xs text-white/60">
                            Click karke photo zoom + out animation check karo
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* ---- 10 preset templates ---- */}
                <h3 className="font-display mt-10 text-2xl font-bold">10 Preset Templates</h3>
                <p className="mt-1 text-sm text-[#fff7e6]/75">
                  Ek tap mein poora design lag jayega — phir neeche sab kuch apne hisaab se badal sakte ho.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {PRESETS.map((preset) => {
                    const t = THEMES[preset.theme];
                    const active = form.theme === preset.theme && form.message === preset.message;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Apply template ${preset.name}`}
                        onClick={() => applyPreset(preset)}
                        className={`rounded-3xl border p-4 text-left transition active:scale-95 ${
                          active ? "border-amber-300 shadow-[0_0_22px_rgba(245,179,1,0.4)]" : "border-white/15 hover:border-white/35"
                        }`}
                        style={{ background: `linear-gradient(150deg, ${t.t1}33, ${t.t2}2e 55%, ${t.t3}33)` }}
                      >
                        <span aria-hidden="true" className="block h-9 w-9 rounded-full border border-white/40" style={{ background: `conic-gradient(${t.t1}, ${t.t2}, ${t.t3}, ${t.t1})` }} />
                        <span className="mt-2.5 block text-sm font-extrabold leading-tight text-white">
                          {preset.symbol} {preset.name}
                        </span>
                        <span className="mt-1 block text-xs text-white/65">
                          {t.label} · {EFFECTS.find((e) => e.key === preset.effect)?.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* ---- Custom templates ---- */}
                <div className="mt-8 rounded-3xl border border-dashed border-amber-200/35 bg-black/20 p-5">
                  <h3 className="font-display text-xl font-bold">Mere Custom Templates</h3>
                  <p className="mt-1 text-sm text-[#fff7e6]/75">
                    Neeche jo design banaya hai, use naam dekar apna template save kar lo — agli wishes mein ek tap mein lagega.
                  </p>
                  <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
                    <label className="sr-only" htmlFor="template-name">Custom template name</label>
                    <input
                      {...FIELDS.createTemplate.name}
                      id="template-name"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="Template ka naam, e.g. Family Special"
                      className={`${inputCls} flex-1`}
                    />
                    <button
                      type="button"
                      disabled={saveTemplate.isPending}
                      onClick={() => {
                        if (!templateName.trim()) {
                          setTemplateError("Template ka naam likho.");
                          return;
                        }
                        setTemplateError("");
                        saveTemplate.mutate();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-rose-500 px-5 py-3 font-extrabold text-white transition hover:brightness-110 active:scale-95 disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4" /> Save Current Design
                    </button>
                  </div>
                  {templateError && (
                    <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-100">
                      {templateError}
                    </p>
                  )}
                  {customTemplates.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2.5">
                      {customTemplates.map((t) => {
                        const th = THEMES[t.theme];
                        return (
                          <li key={t.id} className="flex items-center gap-1 rounded-full border border-white/20 bg-white/8 py-1 pl-3 pr-1">
                            <button
                              type="button"
                              onClick={() => applyCustomTemplate(t)}
                              className="inline-flex items-center gap-2 text-sm font-bold"
                              aria-label={`Apply custom template ${t.name}`}
                            >
                              <span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: `conic-gradient(${th.t1}, ${th.t2}, ${th.t3}, ${th.t1})` }} />
                              {t.symbol} {t.name}
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete custom template ${t.name}`}
                              onClick={() => deleteTemplate.mutate(t.id)}
                              className="rounded-full p-1.5 text-rose-200 transition hover:bg-rose-500/30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* ---- All-in-one customize form + live preview ---- */}
                <h3 className="font-display mt-10 text-2xl font-bold" id="wish-form">
                  {editingId !== null ? "Wish Edit Karo" : "Nayi Wish Banao — All-in-One Customize"}
                </h3>
                <div className="mt-4 grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
                  <form onSubmit={onSubmitWish} className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="recipient" className={labelCls}>Kiske liye? (Recipient)</label>
                      <input {...FIELDS.createWish.recipient} id="recipient" value={form.recipient}
                        onChange={(e) => patchForm({ recipient: e.target.value })}
                        placeholder="e.g. Rahul, Priya, Mummy…" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="sender" className={labelCls}>Tumhara naam (Sender)</label>
                      <input {...FIELDS.createWish.sender} id="sender" value={form.sender}
                        onChange={(e) => patchForm({ sender: e.target.value })}
                        placeholder="SABUJ" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="headline" className={labelCls}>Badi headline <span className="font-medium text-white/55">(khaali = Happy New Year)</span></label>
                      <input {...FIELDS.createWish.headline} id="headline" value={form.headline}
                        onChange={(e) => patchForm({ headline: e.target.value })}
                        placeholder="e.g. Booyah New Year" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="greeting" className={labelCls}>Upar wali line (Greeting)</label>
                      <input {...FIELDS.createWish.greeting} id="greeting" value={form.greeting}
                        onChange={(e) => patchForm({ greeting: e.target.value })}
                        placeholder="Shubh Nav Varsh" className={inputCls} />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="wish-message" className={labelCls}>Wish message</label>
                      <textarea {...FIELDS.createWish.message} id="wish-message" value={form.message} rows={4}
                        onChange={(e) => patchForm({ message: e.target.value })}
                        placeholder="Dil se kuch khaas likho…"
                        className={`${inputCls} resize-y leading-relaxed`} />
                      <p className="mt-1.5 text-right text-xs tabular-nums text-white/45">{form.message.length}/600</p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className={labelCls} id="theme-label">Theme chuno (10 rang)</p>
                      <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby="theme-label">
                        {(Object.keys(THEMES) as ThemeKey[]).map((key) => {
                          const t = THEMES[key];
                          const active = form.theme === key;
                          return (
                            <button key={key} type="button" aria-pressed={active} aria-label={`Theme ${t.label}`}
                              onClick={() => patchForm({ theme: key })}
                              className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-bold transition active:scale-95 ${
                                active ? "border-amber-300 bg-amber-400/20 text-white shadow-[0_0_18px_rgba(245,179,1,0.35)]" : "border-white/20 bg-white/6 text-[#fff7e6]/85 hover:bg-white/12"
                              }`}>
                              <span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: `conic-gradient(${t.t1}, ${t.t2}, ${t.t3}, ${t.t1})` }} />
                              {t.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className={labelCls} id="effect-label">Fireworks style</p>
                      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="effect-label">
                        {EFFECTS.map((e) => (
                          <button key={e.key} type="button" aria-pressed={form.effect === e.key}
                            aria-label={`Fireworks style ${e.label}: ${e.hint}`}
                            onClick={() => patchForm({ effect: e.key })}
                            className={`rounded-full border px-3.5 py-2 text-sm font-bold transition active:scale-95 ${
                              form.effect === e.key ? "border-rose-300 bg-rose-500/25 text-white" : "border-white/20 bg-white/6 text-[#fff7e6]/85 hover:bg-white/12"
                            }`}>
                            {e.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className={labelCls} id="symbol-label">Symbol</p>
                      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="symbol-label">
                        {SYMBOLS.map((s) => (
                          <button key={s} type="button" aria-pressed={form.symbol === s} aria-label={`Symbol ${s}`}
                            onClick={() => patchForm({ symbol: s })}
                            className={`h-10 w-10 rounded-full border text-lg transition active:scale-95 ${
                              form.symbol === s ? "border-amber-300 bg-amber-400/25 text-amber-100" : "border-white/20 bg-white/6 text-white/80 hover:bg-white/12"
                            }`}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="wish-music-title" className={labelCls}>Is wish ki music ka naam</label>
                      <input {...FIELDS.createWish.music_title} id="wish-music-title" value={form.music_title}
                        onChange={(e) => patchForm({ music_title: e.target.value })}
                        placeholder="e.g. Rahul Special Song" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="custom-code" className={labelCls}>
                        Custom gift code <span className="font-medium text-white/55">(optional)</span>
                      </label>
                      <div className="flex items-center rounded-2xl border border-amber-200/30 bg-black/35 px-4">
                        <KeyRound className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                        <input {...FIELDS.createWish.code} id="custom-code" value={form.code}
                          onChange={(e) => patchForm({ code: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                          placeholder={form.recipient.trim() ? `${slugify(form.recipient)}-2027` : "rahul-2027"}
                          autoComplete="off"
                          className="w-full bg-transparent px-1.5 py-3 font-mono text-base text-white placeholder:text-white/35" />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="wish-music-url" className={labelCls}>
                        <Music className="mr-1 inline h-4 w-4" /> Is wish ki music URL (direct MP3 link, optional)
                      </label>
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <input {...FIELDS.createWish.music_url} id="wish-music-url" value={form.music_url}
                          onChange={(e) => patchForm({ music_url: e.target.value })}
                          placeholder="https://example.com/song.mp3" autoComplete="off"
                          className={`${inputCls} flex-1`} />
                        <button type="button" onClick={() => void testMusic(form.music_url)}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 px-5 py-3 font-bold transition hover:bg-white/20 active:scale-95">
                          {testingUrl === form.music_url.trim() && testingUrl ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          Test Play
                        </button>
                      </div>
                      {musicHint(form.music_url) && (
                        <p className="mt-2 text-sm font-semibold text-amber-200">{musicHint(form.music_url)}</p>
                      )}
                      <p className="mt-2 text-xs leading-relaxed text-white/55">
                        Music Grand Fireworks dabate hi chalegi. Direct .mp3 link best hai — kisi free file-host
                        par song upload karke uska direct link yahan paste karo.
                      </p>
                    </div>


                    <div className="rounded-3xl border border-rose-300/35 bg-gradient-to-br from-rose-500/14 via-fuchsia-600/10 to-amber-400/12 p-5 sm:col-span-2">
                      <h4 className="font-display flex items-center gap-2 text-lg font-bold">
                        <Mailbox className="h-5 w-5 text-rose-300" /> Is Wish Ka Mailbox Surprise
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#fff7e6]/78">
                        Grand Fireworks dabate hi ek normal saaf mailbox aayega. Photo pehle load hoga, phir dhakkan
                        upar khulega aur photo + message card zoom hokar bahar niklega. Set kiye seconds ke baad
                        card zoom hokar wapas andar jayega, dhakkan band hoga aur mailbox professional smooth
                        out animation ke saath gayab hokar poori screen par Grand Fireworks karega.
                      </p>
                      <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-bold text-[#fff7e6]">
                        <input type="checkbox" checked={form.mailbox_enabled}
                          onChange={(e) => patchForm({ mailbox_enabled: e.target.checked })}
                          className="h-5 w-5 accent-rose-400" />
                        Mailbox Surprise ON rakho
                      </label>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label htmlFor="wish-mailbox-photo" className={labelCls}>
                            <ImageIcon className="mr-1 inline h-4 w-4" /> Mailbox photo URL (direct image link, optional)
                          </label>
                          <input {...FIELDS.createWish.mailbox_photo_url} id="wish-mailbox-photo" value={form.mailbox_photo_url}
                            onChange={(e) => patchForm({ mailbox_photo_url: e.target.value })}
                            placeholder="https://example.com/photo.jpg" autoComplete="off" className={inputCls} />
                          {form.mailbox_photo_url.trim() && /^https?:\/\/[^\s]+$/i.test(form.mailbox_photo_url.trim()) && (
                            <img src={form.mailbox_photo_url.trim()} alt="Mailbox photo preview"
                              className="mt-2.5 h-28 w-full rounded-2xl object-cover ring-1 ring-white/25"
                              onError={(e) => { e.currentTarget.style.display = "none"; }} />
                          )}
                          <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                            Photo kisi free image-host par upload karke uska direct link paste karo. Photo na ho to
                            theme wala sundar card dikhega.
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="wish-mailbox-message" className={labelCls}>
                            Mailbox ke andar wala message <span className="font-medium text-white/55">(khaali = wish message)</span>
                          </label>
                          <textarea {...FIELDS.createWish.mailbox_message} id="wish-mailbox-message" value={form.mailbox_message} rows={3}
                            onChange={(e) => patchForm({ mailbox_message: e.target.value })}
                            placeholder="Photo ke neeche ye message dikhega…"
                            className={`${inputCls} resize-y leading-relaxed`} />
                          <p className="mt-1.5 text-right text-xs tabular-nums text-white/45">{form.mailbox_message.length}/400</p>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="wish-mailbox-music" className={labelCls}>
                            <Music className="mr-1 inline h-4 w-4" /> Mailbox ki custom music URL (direct MP3 link, optional)
                          </label>
                          <div className="flex flex-col gap-2.5 sm:flex-row">
                            <input {...FIELDS.createWish.mailbox_music_url} id="wish-mailbox-music" value={form.mailbox_music_url}
                              onChange={(e) => patchForm({ mailbox_music_url: e.target.value })}
                              placeholder="https://example.com/mailbox-song.mp3" autoComplete="off"
                              className={`${inputCls} flex-1`} />
                            <button type="button" onClick={() => void testMusic(form.mailbox_music_url)}
                              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 px-5 py-3 font-bold transition hover:bg-white/20 active:scale-95">
                              {testingUrl === form.mailbox_music_url.trim() && testingUrl ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                              Test Play
                            </button>
                          </div>
                          {musicHint(form.mailbox_music_url) && (
                            <p className="mt-2 text-sm font-semibold text-amber-200">{musicHint(form.mailbox_music_url)}</p>
                          )}
                          <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                            Ye music sirf mailbox animation ke time chalegi. Khatm hote hi normal celebration
                            music ke saath Grand Fireworks shuru hoga.
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="wish-mailbox-seconds" className={labelCls}>
                            <Timer className="mr-1 inline h-4 w-4" /> Photo + message kitne second dikhe? (3–30 second)
                          </label>
                          <div className="flex flex-wrap items-center gap-3">
                            <input {...FIELDS.createWish.mailbox_seconds} type="range" aria-label="Mailbox seconds slider"
                              value={form.mailbox_seconds}
                              onChange={(e) => patchForm({ mailbox_seconds: Number(e.target.value) })}
                              className="min-w-[160px] flex-1 accent-rose-400" />
                            <div className="flex items-center gap-1.5">
                              <input {...FIELDS.createWish.mailbox_seconds} id="wish-mailbox-seconds"
                                value={form.mailbox_seconds}
                                onChange={(e) => patchForm({ mailbox_seconds: Math.min(30, Math.max(3, Number(e.target.value) || 3)) })}
                                className="w-20 rounded-2xl border border-amber-200/30 bg-black/35 px-3 py-2.5 text-center text-base font-bold text-white" />
                              <span className="text-sm font-bold text-amber-100">second</span>
                            </div>
                            <div className="flex gap-1.5" role="group" aria-label="Quick seconds">
                              {[5, 8, 10, 15].map((sec) => (
                                <button key={sec} type="button" aria-pressed={form.mailbox_seconds === sec}
                                  aria-label={`Mailbox ${sec} second`}
                                  onClick={() => patchForm({ mailbox_seconds: sec })}
                                  className={`rounded-full border px-3 py-1.5 text-sm font-bold transition active:scale-95 ${
                                    form.mailbox_seconds === sec
                                      ? "border-rose-300 bg-rose-500/30 text-white"
                                      : "border-white/20 bg-white/6 text-[#fff7e6]/85 hover:bg-white/12"
                                  }`}>
                                  {sec}s
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button type="button"
                        onClick={() => {
                          if (!form.mailbox_enabled) {
                            showNotice("Pehle is wish ka Mailbox Surprise ON karo, phir preview dekho.");
                            return;
                          }
                          setDisplayWish(previewDisplay);
                          void celebrateWith(previewDisplay, true);
                        }}
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-fuchsia-600 px-6 py-3 font-extrabold text-white shadow-[0_12px_30px_rgba(255,46,136,0.4)] transition hover:brightness-110 active:scale-95">
                        <Mailbox className="h-5 w-5" /> Mailbox Animation Preview Karo
                      </button>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#fff7e6]/88 sm:col-span-2">
                      <input type="checkbox" checked={form.show_countdown}
                        onChange={(e) => patchForm({ show_countdown: e.target.checked })}
                        className="h-5 w-5 accent-amber-400" />
                      Card par New Year countdown dikhao
                    </label>

                    {formError && (
                      <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-100 sm:col-span-2">
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                      <button type="submit" disabled={saveWish.isPending}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-7 py-3.5 text-base font-extrabold text-white shadow-[0_14px_36px_rgba(255,90,0,0.45)] transition hover:brightness-110 active:scale-95 disabled:opacity-60">
                        <Sparkles className="h-5 w-5" />
                        {saveWish.isPending ? "Ban raha hai…" : editingId !== null ? "Save Changes" : "Create Wish Code"}
                      </button>
                      {editingId !== null && (
                        <button type="button" onClick={cancelEdit}
                          className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold transition hover:bg-white/15 active:scale-95">
                          <X className="h-4 w-4" /> Cancel edit
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:sticky lg:top-24">
                    <p className="mb-2.5 flex items-center gap-2 text-sm font-bold text-amber-100">
                      <Eye className="h-4 w-4" /> Live Preview — aisa dikhega
                    </p>
                    <HeroCard display={previewDisplay} year={year} compact />
                  </div>
                </div>

                {createdWish && (
                  <div className="mt-8 rounded-3xl border border-amber-300/50 bg-gradient-to-br from-amber-400/18 via-rose-500/14 to-fuchsia-600/14 p-5 sm:p-6">
                    <p className="flex items-center gap-2 font-bold text-amber-100">
                      <Check className="h-5 w-5 text-emerald-300" />
                      {createdWish.recipient} ki wish taiyaar hai!
                    </p>
                    <p className="mt-2 break-all font-mono text-2xl font-bold text-white sm:text-3xl">{createdWish.code}</p>
                    {shareLink(effectiveSiteUrl, createdWish) ? (
                      <p className="mt-2 break-all rounded-xl bg-black/30 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-amber-100/90">
                        {shareLink(effectiveSiteUrl, createdWish)}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-[#fff7e6]/80">
                        Full link ke liye upar <span className="font-bold text-amber-200">Website ka full URL</span> save
                        karo — phir invite mein poora link jayega aur gift code auto-fill hoga.
                      </p>
                    )}
                    <p className="mt-4 text-sm font-bold text-amber-100">
                      Share karo — professional message ready hai, naam + template ke saath aur is wish ka
                      full URL automatic message ke andar add hai. Alag se link copy-paste karne ki zaroorat nahi:
                    </p>
                    <div className="mt-2.5 max-h-56 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl bg-black/30 px-4 py-3 text-sm leading-relaxed text-[#fff7e6]/88">
                      {inviteText(createdWish, year, effectiveSiteUrl)}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2.5">
                      <a
                        href={whatsAppShareUrl(createdWish, year, effectiveSiteUrl)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Share ${createdWish.recipient} ki wish WhatsApp par`}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-green-600 px-5 py-2.5 font-extrabold text-white shadow-[0_12px_30px_rgba(37,211,102,0.4)] transition hover:brightness-110 active:scale-95"
                      >
                        <MessageCircle className="h-4 w-4" /> WhatsApp
                      </a>
                      <a
                        href={telegramShareUrl(createdWish, year, effectiveSiteUrl)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Share ${createdWish.recipient} ki wish Telegram par`}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 px-5 py-2.5 font-extrabold text-white shadow-[0_12px_30px_rgba(42,171,238,0.4)] transition hover:brightness-110 active:scale-95"
                      >
                        <Send className="h-4 w-4" /> Telegram
                      </a>
                      <button type="button"
                        onClick={() => void doCopy(`invite-${createdWish.id}`, inviteText(createdWish, year, effectiveSiteUrl), "Share message")}
                        className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition hover:bg-white/15 active:scale-95">
                        {copiedKey === `invite-${createdWish.id}` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        Copy Message
                      </button>
                      {shareLink(effectiveSiteUrl, createdWish) && (
                        <button type="button"
                          onClick={() => void doCopy(`link-${createdWish.id}`, shareLink(effectiveSiteUrl, createdWish), "Full link")}
                          className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition hover:bg-white/15 active:scale-95">
                          {copiedKey === `link-${createdWish.id}` ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                          Copy Full Link
                        </button>
                      )}
                      <button type="button"
                        onClick={() => void doCopy(`code-${createdWish.id}`, `${createdWish.code}`, "Gift code")}
                        className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition hover:bg-white/15 active:scale-95">
                        {copiedKey === `code-${createdWish.id}` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        Copy Code
                      </button>
                      <button type="button" onClick={() => previewWish(createdWish)}
                        className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition hover:bg-white/15 active:scale-95">
                        <Eye className="h-4 w-4" /> Preview
                      </button>
                    </div>
                  </div>
                )}

                {/* ---- Saved wishes ---- */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold">Tumhari banayi wishes</h3>
                  {wishes.length > 0 && (
                    <div className="flex items-center gap-2 rounded-full border border-amber-200/30 bg-black/35 px-4">
                      <Search className="h-4 w-4 text-amber-200/70" aria-hidden="true" />
                      <label className="sr-only" htmlFor="wish-search">Search wishes</label>
                      <input id="wish-search" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Naam ya code dhundho…"
                        className="w-44 bg-transparent py-2 text-sm text-white placeholder:text-white/35" />
                    </div>
                  )}
                </div>
                {wishes.length === 0 ? (
                  <p className="mt-3 rounded-2xl border border-dashed border-amber-200/35 bg-black/25 px-5 py-6 text-center text-sm leading-relaxed text-[#fff7e6]/75">
                    Abhi koi wish nahi bani. Upar ek template chuno, naam likho aur{" "}
                    <span className="font-bold text-amber-200">Create Wish Code</span> dabao — pehli wish 10 second mein taiyaar.
                  </p>
                ) : filteredWishes.length === 0 ? (
                  <p className="mt-3 rounded-2xl border border-dashed border-amber-200/35 bg-black/25 px-5 py-6 text-center text-sm text-[#fff7e6]/75">
                    "{search}" se koi wish nahi mili.
                  </p>
                ) : (
                  <ul className="mt-4 grid gap-3.5 sm:grid-cols-2">
                    {filteredWishes.map((wish) => {
                      const t = THEMES[wish.theme];
                      const link = shareLink(effectiveSiteUrl, wish);
                      return (
                        <li key={wish.id} className="glass-soft rounded-3xl p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-lg font-extrabold text-white">{wish.symbol} {wish.recipient}</p>
                              <p className="break-all font-mono text-sm text-amber-200">{wish.code}</p>
                            </div>
                            <span aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 rounded-full border border-white/40"
                              style={{ background: `conic-gradient(${t.t1}, ${t.t2}, ${t.t3}, ${t.t1})` }} />
                          </div>
                          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#fff7e6]/78">{wish.message}</p>
                          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/55">
                            <span className="inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> {wish.views} views</span>
                            <span>{t.label}</span>
                            <span>{EFFECTS.find((e) => e.key === wish.effect)?.label}</span>
                            {wish.music_url && <span className="inline-flex items-center gap-1"><Music className="h-3.5 w-3.5" /> Music</span>}
                            {wish.mailbox_enabled !== false && (
                              <span className="inline-flex items-center gap-1">
                                <Mailbox className="h-3.5 w-3.5" /> Mailbox {wish.mailbox_seconds ?? 8}s
                                {wish.mailbox_photo_url ? " · Photo" : ""}
                                {wish.mailbox_music_url ? " · Music" : ""}
                              </span>
                            )}
                            <span>{new Date(wish.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button type="button" onClick={() => previewWish(wish)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95">
                              <Eye className="h-4 w-4" /> Preview
                            </button>
                            <a
                              href={whatsAppShareUrl(wish, year, effectiveSiteUrl)}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Share ${wish.recipient} ki wish WhatsApp par`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-green-600 px-3.5 py-2 text-sm font-extrabold text-white transition hover:brightness-110 active:scale-95"
                            >
                              <MessageCircle className="h-4 w-4" /> WhatsApp
                            </a>
                            <a
                              href={telegramShareUrl(wish, year, effectiveSiteUrl)}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Share ${wish.recipient} ki wish Telegram par`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 px-3.5 py-2 text-sm font-extrabold text-white transition hover:brightness-110 active:scale-95"
                            >
                              <Send className="h-4 w-4" /> Telegram
                            </a>
                            <button type="button" aria-label={`Copy share message for ${wish.recipient}`}
                              onClick={() => void doCopy(`invite-${wish.id}`, inviteText(wish, year, effectiveSiteUrl), "Share message")}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95">
                              {copiedKey === `invite-${wish.id}` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                              Message
                            </button>
                            {link && (
                              <button type="button" aria-label={`Copy full link for ${wish.recipient}`}
                                onClick={() => void doCopy(`link-${wish.id}`, link, "Full link")}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95">
                                {copiedKey === `link-${wish.id}` ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                                Link
                              </button>
                            )}
                            <button type="button" aria-label={`Copy gift code for ${wish.recipient}`}
                              onClick={() => void doCopy(`code-${wish.id}`, `${wish.code}`, "Gift code")}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95">
                              {copiedKey === `code-${wish.id}` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                              Code
                            </button>
                            <button type="button" aria-label={`Edit wish for ${wish.recipient}`} onClick={() => startEdit(wish)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95">
                              <Pencil className="h-4 w-4" /> Edit
                            </button>
                            <button type="button" aria-label={`Duplicate wish for ${wish.recipient}`}
                              onClick={() => duplicateWish.mutate(wish)} disabled={duplicateWish.isPending}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition hover:bg-white/20 active:scale-95 disabled:opacity-60">
                              <Copy className="h-4 w-4" /> Duplicate
                            </button>
                            {confirmDeleteId === wish.id ? (
                              <>
                                <button type="button" onClick={() => deleteWish.mutate(wish.id)} disabled={deleteWish.isPending}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-2 text-sm font-extrabold text-white transition active:scale-95 disabled:opacity-60">
                                  Pakka delete?
                                </button>
                                <button type="button" onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-sm font-bold transition active:scale-95">
                                  Nahi
                                </button>
                              </>
                            ) : (
                              <button type="button" aria-label={`Delete wish for ${wish.recipient}`}
                                onClick={() => setConfirmDeleteId(wish.id)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/18 px-3.5 py-2 text-sm font-bold text-rose-200 transition hover:bg-rose-500/30 active:scale-95">
                                <Trash2 className="h-4 w-4" /> Delete
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <p className="mt-8 text-center text-xs leading-relaxed text-white/45">
                  Admin panel main page par nahi dikhta — page ke neeche chhote se "admin" par tap karo ya{" "}
                  <span className="font-mono text-amber-200/80">/admin</span> kholo, phir password daalo tab panel khulega.
                </p>
              </div>
            </section>
          )}
        </main>
      )}

      {/* ---- Gift gate: code auto-filled from link → Grand Fireworks ---- */}
      {giftGate && route === "home" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 px-4" data-no-firework role="dialog" aria-modal="true" aria-label="Your gift wish is ready">
          <div className="glass rise-in w-full max-w-md rounded-[2rem] p-7 text-center sm:p-9">
            <span className="gift-bounce mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-fuchsia-600 shadow-[0_18px_44px_rgba(255,46,136,0.55)]">
              <Gift className="h-10 w-10 text-white" />
            </span>
            <h2 className="font-display mt-5 text-3xl font-black leading-tight">
              Ek special gift<br />tumhare liye,{" "}
              <span className="bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(92deg, ${THEMES[giftGate.theme].t1}, ${THEMES[giftGate.theme].t2})` }}>
                {giftGate.recipient}
              </span>
              !
            </h2>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/15 px-4 py-1.5 font-mono text-sm font-bold text-emerald-100">
              <Check className="h-4 w-4" /> Gift code auto-filled: {giftGate.code}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#fff7e6]/82">
              {giftGate.sender} ne tumhare liye fireworks wish banayi hai
              {(giftGate.music_url || globalMusicUrl) ? " — music ke saath" : ""}.
              Button dabate hi pehle ek Mailbox Surprise khulega, phir poori screen par Grand Fireworks!
            </p>
            <button
              type="button"
              onClick={() => {
                setGiftGate(null);
                celebrate();
              }}
              className="grand-pulse mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-7 py-4 text-lg font-extrabold text-white transition hover:brightness-110 active:scale-95"
            >
              <Rocket className="h-6 w-6" /> Grand Fireworks
            </button>
            <button
              type="button"
              onClick={() => setGiftGate(null)}
              className="mt-4 text-sm font-semibold text-white/60 underline-offset-4 transition hover:text-white hover:underline"
            >
              Pehle card dekho
            </button>
          </div>
        </div>
      )}

      {mailboxShow && (
        <MailboxShow config={mailboxShow} year={year} onDone={finishMailbox} />
      )}

      {notice && (
        <div role="status" className="glass pb-safe fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl px-5 py-3.5 text-center text-sm font-bold text-white shadow-2xl">
          {notice}
        </div>
      )}
    </div>
  );
}
