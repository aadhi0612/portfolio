import { useState } from "react";
import { education, experience, type Job } from "../lib/data";
import { JobModal } from "../components/modals";
import { ImageSlot, PageHeader, Reveal, SpotlightCard, TechChip, container } from "../components/ui";

export default function Experience() {
  const [open, setOpen] = useState<Job | null>(null);

  return (
    <div className={container}>
      <PageHeader eyebrow="experience" title="Where I've" accent="worked" sub="From founding a hardware startup to leading AI delivery across three clouds. Open any role for the full detail." />

      <div className="relative grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="relative space-y-8 pl-8 md:pl-12">
          <div className="absolute bottom-0 left-[11px] top-2 w-px accent-gradient md:left-[19px]" />
          {experience.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.05}>
              <div className="relative">
                <span className="absolute -left-[29px] top-8 h-4 w-4 rounded-full border-4 border-bg md:-left-[41px]" style={{ background: e.color, boxShadow: `0 0 16px ${e.color}` }} />
                <SpotlightCard onClick={() => setOpen(e)} className="p-6 md:p-8">
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <ImageSlot file={e.logo} contain from={e.color} className="h-20 w-20 shrink-0 rounded-2xl border border-stroke bg-white/5 p-2" />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-xs uppercase tracking-widest text-muted">{e.period} · {e.place}</div>
                      <h3 className="mt-1 text-2xl font-bold md:text-3xl">{e.company}</h3>
                      <div className="text-lg font-medium" style={{ color: e.color }}>{e.role}</div>
                      <p className="mt-3 text-muted">{e.summary}</p>
                      <ul className="mt-4 space-y-2 text-sm text-text-primary/85">
                        {e.bullets.slice(0, 2).map((b) => (
                          <li key={b} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: e.color }} />{b}</li>
                        ))}
                      </ul>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {e.stack.slice(0, 5).map((s) => <TechChip key={s} name={s} />)}
                      </div>
                      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan transition group-hover:gap-3">
                        View all {e.bullets.length} highlights →
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            </Reveal>
          ))}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SpotlightCard className="p-6" tilt={false}>
              <div className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-cyan">Education</div>
              {education.map((ed) => (
                <div key={ed.title} className="mb-5 last:mb-0">
                  <div className="font-display text-lg font-bold">{ed.title}</div>
                  <div className="text-sm text-muted">{ed.place}</div>
                  <div className="font-mono text-xs text-pink">{ed.when}</div>
                  <p className="mt-1 text-sm text-text-primary/80">{ed.note}</p>
                </div>
              ))}
            </SpotlightCard>
          </Reveal>
          <Reveal delay={0.08}>
            <SpotlightCard className="p-6" tilt={false}>
              <div className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-cyan">Hands-on leadership</div>
              <p className="text-sm leading-relaxed text-text-primary/85">
                Managed and mentored teams of 10+, assigning tasks, reviewing designs and code, and hiring: 500+ candidates evaluated, 20 onboarded, headcount grown 200%.
              </p>
            </SpotlightCard>
          </Reveal>
          <Reveal delay={0.16}>
            <a href="/Aadhityaa_SB_Resume.pdf" target="_blank" rel="noreferrer" className="block rounded-2xl accent-gradient p-5 text-center font-semibold text-black transition hover:scale-[1.02]">
              Download full resume (PDF) ↓
            </a>
          </Reveal>
        </aside>
      </div>

      <JobModal job={open} onClose={() => setOpen(null)} />
    </div>
  );
}
