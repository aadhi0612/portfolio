import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { skillGroups } from "../lib/data";
import { PageHeader, SpotlightCard, TechChip, container } from "../components/ui";

export default function Skills() {
  const [active, setActive] = useState(0);
  const group = skillGroups[active];

  return (
    <div className={container}>
      <PageHeader eyebrow="skills" title="Toolkit &" accent="stack" sub="Pick a domain to see what's in it. Everything here is something I've used in production or a live demo." />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          {skillGroups.map((g, i) => (
            <button
              key={g.group}
              onClick={() => setActive(i)}
              className={`group flex shrink-0 items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition ${
                i === active ? "border-transparent bg-white text-black" : "border-stroke bg-surface/60 text-text-primary hover:border-cyan"
              }`}
            >
              <span className="font-display font-semibold">{g.group}</span>
              <span className={`font-mono text-xs ${i === active ? "text-black/60" : "text-muted"}`}>{g.items.length}</span>
            </button>
          ))}
        </div>

        <SpotlightCard className="min-h-[24rem] p-8 md:p-10" tilt={false}>
          <AnimatePresence mode="wait">
            <motion.div key={group.group} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
              <div className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">{String(active + 1).padStart(2, "0")} / {skillGroups.length}</div>
              <h2 className="mt-2 text-3xl font-bold md:text-4xl"><span className="gradient-text">{group.group}</span></h2>
              <div className="mt-8 flex flex-wrap gap-3">
                {group.items.map((it, i) => (
                  <motion.div key={it} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }} whileHover={{ scale: 1.08 }}>
                    <TechChip name={it} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </SpotlightCard>
      </div>
    </div>
  );
}
