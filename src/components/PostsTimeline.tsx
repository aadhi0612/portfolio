import { useMemo, useState } from "react";
import { posts, type Post } from "../lib/data";
import { ImageSlot, Reveal } from "./ui";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "event", label: "Events" },
  { key: "post", label: "Posts" },
  { key: "repost", label: "Reposts" },
] as const;
const PAGE = 15;

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function PostCard({ p }: { p: Post }) {
  const [open, setOpen] = useState(false);
  const [img, setImg] = useState(0);
  const [embed, setEmbed] = useState(false);
  const long = p.text.length > 280;
  const body = open || !long ? p.text : p.text.slice(0, 280).trimEnd() + "…";
  return (
    <article className="overflow-hidden rounded-2xl border border-stroke bg-white/[0.03]">
      {p.images.length > 0 && (
        <div className="relative bg-black/30">
          <ImageSlot file={p.images[img]} alt={p.title} contain className="max-h-[420px] w-full" />
          {p.images.length > 1 && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {p.images.map((_, i) => (
                <button key={i} aria-label={`Photo ${i + 1}`} onClick={() => setImg(i)}
                  className={`h-2 w-2 rounded-full ${i === img ? "bg-white" : "bg-white/40"}`} />
              ))}
            </div>
          )}
        </div>
      )}
      <div className="p-5">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-muted">
          <time dateTime={p.date}>{fmt(p.date)}</time>
          <span className="rounded-full border border-stroke px-2 py-0.5 text-pink">{p.kind}</span>
          {p.images.length > 1 && <span>{p.images.length} photos</span>}
          {p.author && <span className="normal-case tracking-normal">by {p.author}</span>}
        </div>
        <h3 className="mt-2 text-lg font-bold">{p.title}</h3>
        {p.text && <p className="mt-2 whitespace-pre-line text-sm text-muted">{body}</p>}
        <div className="mt-3 flex gap-4 text-sm">
          {long && <button onClick={() => setOpen(!open)} className="text-cyan hover:underline">{open ? "Show less" : "Read more"}</button>}
          <button onClick={() => setEmbed(!embed)} className="text-cyan hover:underline">{embed ? "Hide original post" : "Show original post"}</button>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">View on LinkedIn ↗</a>
          {p.sharedUrl && <a href={p.sharedUrl} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">Shared link ↗</a>}
        </div>
        {embed && (
          <iframe
            title={`LinkedIn post: ${p.title}`}
            src={p.url.replace("/feed/update/", "/embed/feed/update/")}
            loading="lazy"
            className="mt-4 h-[560px] w-full rounded-xl border border-stroke bg-white"
            allowFullScreen
          />
        )}
      </div>
    </article>
  );
}

export default function PostsTimeline() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [shown, setShown] = useState(PAGE);
  const list = useMemo(() => posts.filter((p) => filter === "all" || p.kind === filter), [filter]);
  const visible = list.slice(0, shown);

  const groups: { year: string; items: Post[] }[] = [];
  for (const p of visible) {
    const year = p.date.slice(0, 4);
    const g = groups[groups.length - 1];
    if (g && g.year === year) g.items.push(p); else groups.push({ year, items: [p] });
  }

  return (
    <section className="mt-20" aria-labelledby="timeline">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="timeline" className="font-display text-3xl font-bold md:text-4xl">Every post, <span className="gradient-text">newest first</span></h2>
          <p className="mt-1 text-sm text-muted">{list.length} LinkedIn posts from {posts[posts.length - 1] ? posts[posts.length - 1].date.slice(0, 4) : ""} to today.</p>
        </div>
        <div className="flex gap-2" role="tablist">
          {FILTERS.map((f) => (
            <button key={f.key} role="tab" aria-selected={filter === f.key} onClick={() => { setFilter(f.key); setShown(PAGE); }}
              className={`rounded-full border px-4 py-1.5 text-sm ${filter === f.key ? "border-transparent bg-white text-black" : "border-stroke text-muted hover:text-white"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {groups.map((g) => (
        <div key={g.year} className="mb-10">
          <div className="mb-4 font-display text-2xl font-bold text-white/70">{g.year}</div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {g.items.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.05}><PostCard p={p} /></Reveal>
            ))}
          </div>
        </div>
      ))}
      {shown < list.length && (
        <div className="text-center">
          <button onClick={() => setShown(shown + PAGE)} className="rounded-full border border-stroke px-6 py-2 text-sm hover:bg-white/10">
            Show more ({list.length - shown} left)
          </button>
        </div>
      )}
    </section>
  );
}
