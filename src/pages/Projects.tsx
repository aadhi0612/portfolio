import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, projects, type Category, type Project } from "../lib/data";
import ProjectCard from "../components/ProjectCard";
import { ProjectModal } from "../components/modals";
import { PageHeader, container } from "../components/ui";

export default function Projects() {
  const [filter, setFilter] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Project | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (filter === "All" || p.category === filter) &&
        (!q || `${p.title} ${p.summary} ${p.stack.join(" ")} ${p.bullets.join(" ")}`.toLowerCase().includes(q))
    );
  }, [filter, query]);

  return (
    <div className={container}>
      <PageHeader eyebrow="projects" title="Things I've" accent="built" sub="Agent runtimes, MCP servers, governance platforms and robots. Click any card for the full story, stack and visuals." />

      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["All", ...categories] as const).map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                filter === c ? "border-transparent bg-white font-semibold text-black" : "border-stroke text-muted hover:border-cyan hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tech, e.g. Terraform, MCP…"
          className="w-full rounded-full border border-stroke bg-surface px-5 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-cyan md:w-80"
        />
      </div>

      <motion.div layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
              <ProjectCard p={p} onOpen={setOpen} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <p className="py-20 text-center text-muted">No projects match that filter.</p>}

      <ProjectModal project={open} onClose={() => setOpen(null)} />
    </div>
  );
}
