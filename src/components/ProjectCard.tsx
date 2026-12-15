import type { Project } from "../lib/data";
import { FitImage, SpotlightCard } from "./ui";

export default function ProjectCard({ p, onOpen }: { p: Project; onOpen: (p: Project) => void }) {
  return (
    <SpotlightCard onClick={() => onOpen(p)} className="h-full">
      <div className="relative overflow-hidden">
        {p.video ? (
          <video
            src={`/images/${p.video}`}
            poster={`/images/${p.images[0]}`}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <FitImage file={p.images[0]} ratio="aspect-[16/10]" from={p.from} to={p.to} className="transition-transform duration-700 group-hover:scale-105" />
        )}
        {p.video && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 font-mono text-[11px] backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pink" /> LIVE DEMO
          </span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-white backdrop-blur">
          {p.category}
        </span>
      </div>
      <div className="p-6">
        <div className="font-mono text-[11px] uppercase tracking-widest text-muted">{p.org}</div>
        <h3 className="mt-2 text-xl font-bold leading-snug md:text-2xl">{p.title}</h3>
        <p className="mt-2 text-sm text-muted">{p.summary}</p>
        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="gradient-text font-display text-3xl font-bold">{p.metric.value}</span>
            <span className="text-xs text-muted">{p.metric.label}</span>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-stroke transition group-hover:bg-white group-hover:text-black">↗</span>
        </div>
      </div>
    </SpotlightCard>
  );
}
