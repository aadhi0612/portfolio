// Imports LinkedIn data-export posts into src/content/posts/*.json and downloads their photos.
// Usage: node scripts/import-archive.mjs <extracted-archive-dir>
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h.replace(/^\uFEFF/, ""), r[i] ?? ""])));
}

/** The export wraps every line of commentary in literal quotes; strip them and tidy blank lines. */
export function cleanText(raw) {
  return raw.split("\n").map((l) => l.trim().replace(/^"+|"+$/g, "").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

const EVENT_RE = /\b(summit|community day|meetup|workshop|session|conference|conf\b|speak|speaker|talk|webinar|hackathon|kickstart|techx|user group|bootcamp|keynote|panel|re:invent|reinvent|stage)\b/i;
export const kindOf = (text) => (EVENT_RE.test(text) ? "event" : "post");

export function titleOf(text) {
  const line = text.normalize("NFKC").split("\n").map((l) => l.replace(/["“”]/g, "").trim()).find((l) => l && !/^#/.test(l)) ?? "";
  const clean = line.replace(/[^\p{L}\p{N}\s.,:;!?'’&()/+\-|@#]/gu, "").replace(/\s+/g, " ").trim();
  return clean.length > 110 ? clean.slice(0, 107).trimEnd() + "…" : clean;
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
/** "You uploaded a feed photo on April 29, 2024 at 8:43 AM (GMT)" -> "2024-04-29 08:43" (minute key) */
export function mediaMinute(desc) {
  const m = desc.match(/on (\w+) (\d+), (\d{4}) at (\d+):(\d+) (AM|PM)/);
  if (!m) return null;
  let h = Number(m[4]) % 12 + (m[6] === "PM" ? 12 : 0);
  const p = (n) => String(n).padStart(2, "0");
  return `${m[3]}-${p(MONTHS.indexOf(m[1]) + 1)}-${p(m[2])} ${p(h)}:${m[5]}`;
}

// Posts whose photo links are missing from the archive reuse photos already in public/images.
const EVENT_PHOTOS = {
  "2026-07-27": ["event-community-day-1.jpg", "event-community-day-2.jpg", "event-community-day-3.jpg"],
  "2026-03-18": ["event-ug-puducherry-1.jpg", "event-ug-puducherry-2.jpg", "event-ug-puducherry-3.jpg"],
};

async function main(dir) {
  const root = resolve(fileURLToPath(import.meta.url), "../..");
  const shares = parseCsv(readFileSync(join(dir, "Shares.csv"), "utf8"));
  const media = parseCsv(readFileSync(join(dir, "Rich_Media.csv"), "utf8"));
  const byMinute = new Map();
  for (const m of media) {
    if (!/\/dms\/image\//.test(m["Media Link"])) continue;
    const k = mediaMinute(m["Date/Time"]);
    if (k) byMinute.set(k, [...(byMinute.get(k) ?? []), m["Media Link"]]);
  }
  mkdirSync(join(root, "src/content/posts"), { recursive: true });
  mkdirSync(join(root, "public/images/posts"), { recursive: true });
  let imgs = 0, withImgs = 0, failed = 0;
  for (const s of shares) {
    const urn = decodeURIComponent(s.ShareLink).match(/(\d{15,})/)?.[1];
    if (!urn) continue;
    const id = `p${urn}`, date = s.Date.replace(" ", "T") + "Z", text = cleanText(s.ShareCommentary);
    const links = byMinute.get(s.Date.slice(0, 16)) ?? [];
    const images = [];
    for (const [i, u] of links.entries()) {
      try {
        const res = await fetch(u);
        if (!res.ok) throw new Error(String(res.status));
        const ext = (res.headers.get("content-type") ?? "").includes("png") ? "png" : "jpg";
        const name = `posts/${id}-${i + 1}.${ext}`;
        writeFileSync(join(root, "public/images", name), Buffer.from(await res.arrayBuffer()));
        images.push(name); imgs++;
      } catch { failed++; }
    }
    if (!images.length && EVENT_PHOTOS[s.Date.slice(0, 10)]) images.push(...EVENT_PHOTOS[s.Date.slice(0, 10)]);
    if (images.length) withImgs++;
    const post = { id, date, title: titleOf(text) || (s.SharedUrl ? "Shared a link" : "Shared on LinkedIn"), kind: kindOf(text), text, url: s.ShareLink, images };
    if (s.SharedUrl) post.sharedUrl = s.SharedUrl;
    writeFileSync(join(root, "src/content/posts", `${s.Date.slice(0, 10)}-${id}.json`), JSON.stringify(post, null, 2));
  }
  console.log(`posts: ${shares.length}, photos downloaded: ${imgs} (${withImgs} posts), failed: ${failed}`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(resolve(process.argv[2]));
