import { useState } from "react";
import { profile } from "../lib/data";
import { PageHeader, SpotlightCard, container } from "../components/ui";

const linktree = "https://linktr.ee/aadhi0612";
const field = "w-full rounded-2xl border border-stroke bg-bg/60 px-5 py-3.5 text-sm outline-none transition placeholder:text-muted focus:border-cyan";

export default function Contact() {
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [msg, setMsg] = useState("");

  // No backend: this opens the visitor's mail client with the message prefilled.
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${msg}\n\n— ${name} (${from})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio message from ${name}`)}&body=${encodeURIComponent(body)}`;
  };

  const channels = [
    { k: "Email", v: profile.email, href: `mailto:${profile.email}` },
    { k: "WhatsApp", v: profile.phone, href: `https://wa.me/${profile.phone.replace(/\D/g, "")}` },
    { k: "Linktree", v: "linktr.ee/aadhi0612", href: linktree },
    ...profile.socials.filter((s) => s.label !== "Website").map((s) => ({ k: s.label, v: s.href.replace("https://", ""), href: s.href })),
  ];

  return (
    <div className={container}>
      <PageHeader eyebrow="contact" title="Let's" accent="build something" sub="Agentic AI, MCP tooling, GraphRAG, cloud platforms or a talk for your community. I reply fast." />

      <div className="grid gap-8 lg:grid-cols-2">
        <SpotlightCard className="p-8 md:p-10" tilt={false}>
          <form onSubmit={send} className="space-y-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={field} />
            <input required type="email" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your email" className={field} />
            <textarea required rows={6} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="What are you building?" className={field} />
            <button className="w-full rounded-full accent-gradient py-4 font-semibold text-black transition hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan/30">
              Send message →
            </button>
            <p className="text-center text-xs text-muted">Opens your email app with the message ready to send.</p>
          </form>
        </SpotlightCard>

        <div className="space-y-4">
          {channels.map((c) => (
            <a key={c.k} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="block">
              <SpotlightCard className="flex items-center justify-between p-6" tilt={false}>
                <div>
                  <div className="font-mono text-xs uppercase tracking-widest text-cyan">{c.k}</div>
                  <div className="mt-1 break-all text-lg font-semibold">{c.v}</div>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stroke transition group-hover:bg-white group-hover:text-black">↗</span>
              </SpotlightCard>
            </a>
          ))}
          <div className="flex items-center gap-3 rounded-2xl border border-stroke px-6 py-4 text-sm text-muted">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime" />
            </span>
            Based in {profile.location} · Available for projects
          </div>
        </div>
      </div>
    </div>
  );
}
