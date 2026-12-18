import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { events, experience, profile, projects, roles, stats, type Project } from "../lib/data";
import NetworkBackground from "../components/NetworkBackground";
import Terminal from "../components/Terminal";
import ProjectCard from "../components/ProjectCard";
import { ProjectModal } from "../components/modals";
import { Counter, FitImage, ImageSlot, Reveal, SpotlightCard, TechChip, container } from "../components/ui";

const marquee = ["Python", "TypeScript", "React", "Next.js", "AWS", "GCP", "Azure", "Terraform", "Docker", "Kubernetes", "FastAPI", "Go", "PostgreSQL", "Raspberry Pi", "OpenCV", "GraphQL"];

function SectionTitle({ eyebrow, title, accent, to, cta }: { eyebrow: string; title: string; accent: string; to?: string; cta?: string }) {
  return (
    <Reveal className="mb-10 flex items-end justify-between gap-6">
      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-cyan">{eyebrow}</p>
        <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
          {title} <span className="gradient-text">{accent}</span>
        </h2>
      </div>
      {to && (
        <Link to={to} className="group hidden shrink-0 items-center gap-2 rounded-full border border-stroke px-5 py-2.5 text-sm transition hover:border-cyan hover:bg-white/5 md:inline-flex">
          {cta} <span className="transition group-hover:translate-x-1">→</span>
        </Link>
      )}
    </Reveal>
  );
}

export default function Home() {
  const root = useRef<HTMLElement>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [open, setOpen] = useState<Project | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setRoleIndex((i) => (i + 1) % roles.length), 2200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(".name-reveal", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1 }, 0.1)
        .fromTo(".blur-in", { opacity: 0, filter: "blur(10px)", y: 20 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.9, stagger: 0.1 }, 0.25);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* HERO */}
      <section ref={root} className="relative flex min-h-screen items-center overflow-hidden pb-16 pt-32">
        <NetworkBackground />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
        <div className={`${container} relative z-10 grid items-center gap-14 lg:grid-cols-[1fr_1.2fr]`}>
          <div>
            <p className="blur-in mb-6 inline-flex items-center gap-2 rounded-full border border-cyan/40 bg-cyan/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-cyan">
              <span className="h-2 w-2 animate-pulse rounded-full bg-lime" /> {profile.tagline}
            </p>
            <h1 className="name-reveal text-6xl font-bold leading-[0.95] tracking-tight md:text-8xl xl:text-9xl">
              Aadhityaa <span className="gradient-text">SB</span>
            </h1>
            <p className="blur-in mt-6 text-xl md:text-3xl">
              A{" "}
              <span key={roleIndex} className="inline-block animate-role-fade-in font-semibold text-cyan">
                {roles[roleIndex]}
              </span>{" "}
              from Chennai.
            </p>
            <p className="blur-in mt-5 max-w-xl text-base text-muted md:text-lg">
              6+ years shipping production AI: planner-led multi-agent runtimes, custom MCP servers, GraphRAG and guardrailed workflows across AWS, GCP and Azure.
            </p>
            <div className="blur-in mt-9 flex flex-wrap gap-4">
              <Link to="/projects" className="rounded-full accent-gradient px-8 py-4 text-sm font-semibold text-black transition hover:scale-105 hover:shadow-lg hover:shadow-cyan/30">
                Explore projects →
              </Link>
              <a href={profile.resume} target="_blank" rel="noreferrer" className="rounded-full border-2 border-white/30 px-8 py-4 text-sm font-semibold transition hover:scale-105 hover:border-white hover:bg-white/10">
                Download resume ↓
              </a>
              <Link to="/contact" className="rounded-full px-6 py-4 text-sm font-semibold text-muted transition hover:text-white">
                Say hi ↗
              </Link>
            </div>
            <div className="blur-in mt-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs text-muted">
              {["AWS Community Builder", "252+ events", "Speaker · TechX 2024", "AWS Community Day 2026"].map((t) => (
                <span key={t} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-pink" />{t}</span>
              ))}
            </div>
          </div>

          <div className="blur-in flex justify-center lg:justify-end">
            <div className="w-full max-w-3xl">
              <Terminal />
              <div className="mt-4 flex flex-wrap gap-3">
                <div className="rounded-2xl border border-stroke bg-surface/90 px-5 py-3 backdrop-blur">
                  <div className="gradient-text font-display text-3xl font-bold">6+ yrs</div>
                  <div className="text-xs text-muted">production AI</div>
                </div>
                <div className="rounded-2xl border border-stroke bg-surface/90 px-5 py-3 backdrop-blur">
                  <div className="font-display text-3xl font-bold text-lime">MCP</div>
                  <div className="text-xs text-muted">custom servers & tools</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TECH MARQUEE */}
      <section className="overflow-hidden border-y border-stroke bg-surface/40 py-6">
        <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-4 hover:[animation-play-state:paused]">
          {[...marquee, ...marquee].map((t, i) => (
            <TechChip key={i} name={t} />
          ))}
        </div>
      </section>

      {/* ABOUT + STATS */}
      <section className={`${container} grid gap-12 py-24 lg:grid-cols-[420px_1fr] lg:gap-16`}>
        <Reveal>
          <div className="relative mx-auto max-w-sm lg:max-w-none">
            <div className="absolute -inset-3 rounded-[2rem] opacity-70 blur-xl animated-gradient" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/20">
              <ImageSlot file={profile.photo} className="aspect-square w-full" from="#22d3ee" to="#f472b6" alt="Aadhityaa SB" />
            </div>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-cyan">about</p>
            <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
              Turning requirements into <span className="gradient-text">production AI</span>
            </h2>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted md:text-lg">{profile.about}</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.05}>
                <SpotlightCard className="p-5" tilt={false}>
                  <div className="gradient-text font-display text-4xl font-bold md:text-5xl">
                    <Counter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="mt-2 text-sm text-muted">{s.label}</div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className={`${container} py-16`}>
        <SectionTitle eyebrow="selected work" title="Featured" accent="projects" to="/projects" cta="All projects" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {["agent-runtime", "mcp-servers", "robot-arm"].map((id) => projects.find((p) => p.id === id)!).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <ProjectCard p={p} onOpen={setOpen} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* EXPERIENCE TIMELINE */}
      <section className={`${container} py-16`}>
        <SectionTitle eyebrow="journey" title="Career" accent="timeline" to="/experience" cta="Full experience" />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {experience.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.08}>
              <Link to="/experience">
                <SpotlightCard className="h-full p-6">
                  <div className="mb-4 h-1 w-12 rounded-full" style={{ background: e.color }} />
                  <div className="font-mono text-[11px] uppercase tracking-widest text-muted">{e.period}</div>
                  <h3 className="mt-2 text-xl font-bold">{e.company}</h3>
                  <div className="text-sm font-medium" style={{ color: e.color }}>{e.role}</div>
                  <p className="mt-3 text-sm text-muted">{e.summary}</p>
                </SpotlightCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* COMMUNITY TEASER */}
      <section className={`${container} py-16`}>
        <SectionTitle eyebrow="on stage" title="Talks &" accent="community" to="/community" cta="See all events" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {events.slice(0, 3).map((ev, i) => (
            <Reveal key={ev.id} delay={i * 0.08}>
              <Link to="/community">
                <SpotlightCard className="h-full">
                  <FitImage file={ev.images[0]} ratio="aspect-[16/9]" from="#f472b6" to="#8b5cf6" />
                  <div className="p-5">
                    <div className="font-mono text-[11px] uppercase tracking-widest text-pink">{ev.kind} · {ev.when}</div>
                    <h3 className="mt-2 text-lg font-bold">{ev.title}</h3>
                    <p className="mt-1 text-sm text-muted">{ev.summary}</p>
                  </div>
                </SpotlightCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Feedback */}
      <section className={`${container} py-16`} aria-labelledby="home-feedback">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-stroke bg-white/[0.03] p-8 md:flex-row md:items-center md:p-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">feedback</p>
              <h2 id="home-feedback" className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">How did this site <span className="gradient-text">land?</span></h2>
              <p className="mt-3 max-w-xl text-muted">Spotted something to improve, or found it useful? Leave a quick note. It goes privately to me.</p>
            </div>
            <Link to="/feedback" className="shrink-0 rounded-full bg-white px-8 py-4 font-semibold text-black transition hover:scale-105 hover:shadow-xl hover:shadow-cyan/30">
              Share feedback →
            </Link>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className={`${container} py-20`}>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-stroke p-10 text-center md:p-16">
            <div className="absolute inset-0 opacity-30 animated-gradient" />
            <div className="absolute inset-0 bg-bg/70" />
            <div className="relative">
              <h2 className="text-4xl font-bold tracking-tight md:text-6xl">
                Have an agent <span className="gradient-text">to build?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted">Let's turn it into something that ships, with docs and runbooks your team can own.</p>
              <a href={`mailto:${profile.email}`} className="mt-8 inline-block rounded-full bg-white px-10 py-4 font-semibold text-black transition hover:scale-105 hover:shadow-xl hover:shadow-cyan/30">
                {profile.email}
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <ProjectModal project={open} onClose={() => setOpen(null)} />
    </>
  );
}
