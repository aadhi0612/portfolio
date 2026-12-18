// Fills in photos from LinkedIn's public embed pages: for own posts with no photo, and for reposts whose
// original post has photos. Usage: node scripts/fetch-embed-images.mjs <extracted-archive-dir>
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv, cleanText } from "./import-archive.mjs";

const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** Post photo URLs in an embed page, one per photo (largest variant), excluding avatars and logos. */
export function imageUrls(html) {
  const best = new Map();
  for (const m of html.matchAll(/https:\/\/media\.licdn\.com\/dms\/image\/[^"'\s)<]+/g)) {
    const u = decode(m[0]);
    if (/profile-|company-logo|logo_/.test(u)) continue;
    const key = u.split("/").slice(-3, -1).join("/"); // photo id + variant-independent part
    const size = Number(u.match(/_(\d+)\//)?.[1] ?? 0);
    if (!best.has(key) || size > best.get(key).size) best.set(key, { u, size });
  }
  return [...best.values()].map((v) => v.u);
}

export function repostInfo(html) {
  const c = html.match(/main-feed-activity-embed-card__commentary">([\s\S]*?)<\/p>/);
  const text = c ? cleanText(decode(c[1].replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, ""))) : "";
  const flat = decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
  const author = flat.match(/reposted this (.+?) \d+\s?(?:h|d|w|mo|yr)\b/)?.[1]?.trim() ?? "";
  return { text, author };
}

async function embed(urn) {
  const res = await fetch(`https://www.linkedin.com/embed/feed/update/${urn}`, { headers: { "User-Agent": UA } });
  if (res.status === 429 || res.status === 999) throw new Error(`rate limited (${res.status})`);
  return res.ok ? await res.text() : "";
}

async function save(id, urls, root) {
  const out = [];
  for (const [i, u] of urls.entries()) {
    const res = await fetch(u, { headers: { "User-Agent": UA } });
    if (!res.ok) continue;
    const ext = (res.headers.get("content-type") ?? "").includes("png") ? "png" : "jpg";
    const name = `posts/${id}-${i + 1}.${ext}`;
    writeFileSync(join(root, "public/images", name), Buffer.from(await res.arrayBuffer()));
    out.push(name);
  }
  return out;
}

async function main(dir) {
  const root = resolve(fileURLToPath(import.meta.url), "../..");
  const pdir = join(root, "src/content/posts");
  let ownFilled = 0, repostsAdded = 0, checked = 0;

  for (const f of readdirSync(pdir)) {
    const p = JSON.parse(readFileSync(join(pdir, f), "utf8"));
    if (p.kind === "repost" || p.images.some((i) => i.startsWith("posts/"))) continue;
    const urn = decodeURIComponent(p.url).match(/urn:li:\w+:\d+/)?.[0];
    if (!urn) continue;
    const urls = imageUrls(await embed(urn)); checked++;
    if (urls.length) { const got = await save(p.id, urls, root); if (got.length) { p.images = got; writeFileSync(join(pdir, f), JSON.stringify(p, null, 2)); ownFilled++; } }
    await sleep(300);
  }

  const reposts = parseCsv(readFileSync(join(dir, "InstantReposts.csv"), "utf8"));
  for (const r of reposts) {
    const urn = decodeURIComponent(r.Link).match(/urn:li:\w+:\d+/)?.[0];
    if (!urn) continue;
    const id = `r${urn.split(":").pop()}`;
    const html = await embed(urn); checked++;
    const urls = imageUrls(html);
    if (urls.length) {
      const images = await save(id, urls, root);
      if (images.length) {
        const { text, author } = repostInfo(html);
        const title = (text.normalize("NFKC").split("\n").find((l) => l.trim()) ?? "Reposted post").slice(0, 110).replace(/[\uD800-\uDFFF\uFFFD]+$/, "");
        const post = { id, date: r.Date.replace(" ", "T") + "Z", title: author ? `${title}` : title, kind: "repost", author, text, url: r.Link, images };
        writeFileSync(join(pdir, `${r.Date.slice(0, 10)}-${id}.json`), JSON.stringify(post, null, 2));
        repostsAdded++;
      }
    }
    if (checked % 50 === 0) console.log(`checked ${checked}, own filled ${ownFilled}, reposts with photos ${repostsAdded}`);
    await sleep(300);
  }
  console.log(`DONE checked ${checked}, own filled ${ownFilled}, reposts with photos ${repostsAdded}`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(resolve(process.argv[2]));
