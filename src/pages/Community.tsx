import { useState } from "react";
import { events, builderCenterUrl, type Event } from "../lib/data";
import PostsTimeline from "../components/PostsTimeline";
import { EventModal } from "../components/modals";
import { FitImage, PageHeader, Reveal, SpotlightCard, Counter, container } from "../components/ui";

export default function Community() {
  const [open, setOpen] = useState<Event | null>(null);

  return (
    <div className={container}>
      <PageHeader eyebrow="community" title="Stage &" accent="community" sub="Speaking, organizing and teaching since 2023: 252+ events, mostly in person, from meetup rooms to 5000-person conferences. Click an event for photos and details." />

      <a href={builderCenterUrl} target="_blank" rel="noopener noreferrer"
        className="mb-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stroke bg-white/[0.04] px-6 py-4 hover:bg-white/10">
        <span><span className="font-mono text-[11px] uppercase tracking-widest text-muted">AWS Builder Center</span><br /><span className="font-bold">See my community badges and contributions</span></span>
        <span className="text-cyan">builder.aws.com/community/@aadhityaa ↗</span>
      </a>

      <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { v: 252, s: "+", l: "events since 2023" },
          { v: 152, s: "+", l: "in person" },
          { v: 100, s: "", l: "virtual" },
          { v: 5000, s: "+", l: "largest audience" },
        ].map((x) => (
          <SpotlightCard key={x.l} className="p-5 text-center" tilt={false}>
            <div className="gradient-text font-display text-4xl font-bold md:text-5xl"><Counter value={x.v} suffix={x.s} /></div>
            <div className="mt-1 text-sm text-muted">{x.l}</div>
          </SpotlightCard>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {events.map((ev, i) => (
          <Reveal key={ev.id} delay={(i % 3) * 0.08}>
            <SpotlightCard onClick={() => setOpen(ev)} className="h-full">
              <div className="relative overflow-hidden">
                <FitImage file={ev.images[0]} from="#f472b6" to="#8b5cf6" className="transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-pink backdrop-blur">{ev.kind}</span>
                {ev.images.length > 1 && (
                  <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 font-mono text-[11px] backdrop-blur">{ev.images.length} photos</span>
                )}
              </div>
              <div className="p-6">
                <div className="font-mono text-[11px] uppercase tracking-widest text-muted">{ev.when}</div>
                <h3 className="mt-2 text-xl font-bold md:text-2xl">{ev.title}</h3>
                <p className="mt-2 text-sm text-muted">{ev.summary}</p>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      <PostsTimeline />

      <EventModal event={open} onClose={() => setOpen(null)} />
    </div>
  );
}
