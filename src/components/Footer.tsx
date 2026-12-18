import { Link } from "react-router-dom";
import { profile } from "../lib/data";
import { container } from "./ui";

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-stroke bg-bg/80">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div className={`${container} relative grid gap-10 py-14 md:grid-cols-3`}>
        <div>
          <div className="font-display text-2xl font-bold">
            Aadhityaa <span className="gradient-text">SB</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted">{profile.tagline}</p>
          <div className="mt-5 flex items-center gap-2 text-sm text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
            </span>
            Available for projects
          </div>
        </div>
        <div className="text-sm">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-cyan">Explore</div>
          <div className="grid grid-cols-2 gap-2 text-muted">
            {["projects", "experience", "skills", "community", "feedback", "contact"].map((p) => (
              <Link key={p} to={`/${p}`} className="capitalize transition hover:text-white">{p}</Link>
            ))}
          </div>
        </div>
        <div className="text-sm">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-cyan">Connect</div>
          <div className="flex flex-col gap-2 text-muted">
            <a href={`mailto:${profile.email}`} className="transition hover:text-white">{profile.email}</a>
            {profile.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="transition hover:text-white">{s.label} ↗</a>
            ))}
          </div>
        </div>
      </div>
      <div className="relative border-t border-stroke py-5 text-center font-mono text-xs text-muted">
        © 2026 Aadhityaa SB · Chennai, India
      </div>
    </footer>
  );
}
