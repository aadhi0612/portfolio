import { useState } from "react";
import type { Event, Job, Project } from "../lib/data";
import { ImageSlot, Modal, TechChip, useImage } from "./ui";

/** Shows any aspect ratio uncropped, over a blurred copy of itself. */
function Stage({ file, from, to }: { file: string; from?: string; to?: string }) {
  const { src, failed, onError } = useImage(file);
  if (failed) return <ImageSlot file={file} from={from} to={to} className="h-[260px] w-full rounded-2xl border border-stroke sm:h-[420px]" />;
  return (
    <div className="relative h-[260px] w-full overflow-hidden rounded-2xl border border-stroke bg-black sm:h-[420px]">
      <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
      <img src={src} alt="" onError={onError} className="relative h-full w-full object-contain" />
    </div>
  );
}

function Gallery({ images, video, from, to }: { images: string[]; video?: string; from?: string; to?: string }) {
  const [i, setI] = useState(0);
  // With a video, it is slide 0 and plays right away; photos follow.
  const items = video ? [video, ...images] : images;
  const isVideo = !!video && i === 0;
  return (
    <div>
      {isVideo ? (
        <div className="h-[260px] w-full overflow-hidden rounded-2xl border border-stroke bg-black sm:h-[420px]">
          <video src={`/images/${video}`} poster={`/images/${images[0]}`} controls autoPlay muted loop playsInline className="h-full w-full object-contain" />
        </div>
      ) : (
        <Stage file={items[i]} from={from} to={to} />
      )}
      {items.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {items.map((f, idx) => (
            <button
              key={f}
              onClick={() => setI(idx)}
              aria-label={`${video && idx === 0 ? "Video" : "Image"} ${idx + 1}`}
              className={`relative overflow-hidden rounded-xl border-2 transition ${idx === i ? "border-cyan" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              {video && idx === 0 ? (
                <>
                  <ImageSlot file={images[0]} from={from} to={to} className="aspect-video w-full" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-lg">▶</span>
                </>
              ) : (
                <ImageSlot file={f} from={from} to={to} className="aspect-video w-full" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const label = "mb-3 font-mono text-xs uppercase tracking-[0.25em] text-cyan";

export function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  return (
    <Modal open={!!project} onClose={onClose} wide>
      {project && (
        <div className="p-6 sm:p-10">
          <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
            <span className="rounded-full border border-stroke px-3 py-1 text-cyan">{project.category}</span>
            {project.org}
          </div>
          <h2 className="mb-8 max-w-3xl text-3xl font-bold md:text-5xl">{project.title}</h2>
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Gallery images={project.images} video={project.video} from={project.from} to={project.to} />
            </div>
            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-stroke bg-surface p-6">
                <div className="gradient-text font-display text-6xl font-bold">{project.metric.value}</div>
                <div className="mt-1 text-sm text-muted">{project.metric.label}</div>
              </div>
              <div className={`${label} mt-6`}>Stack</div>
              <div className="flex flex-wrap gap-2">{project.stack.map((s) => <TechChip key={s} name={s} />)}</div>
            </div>
          </div>
          <div className={`${label} mt-10`}>What I built</div>
          <ul className="space-y-3">
            {project.bullets.map((b) => (
              <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-text-primary/90">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full accent-gradient" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}

export function JobModal({ job, onClose }: { job: Job | null; onClose: () => void }) {
  return (
    <Modal open={!!job} onClose={onClose} wide>
      {job && (
        <div className="p-6 sm:p-10">
          <div className="mb-8 flex items-center gap-5">
            <ImageSlot file={job.logo} from={job.color} to="#8b5cf6" contain className="h-20 w-20 shrink-0 rounded-2xl border border-stroke bg-white/5 p-2" />
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-muted">{job.period} · {job.place}</div>
              <h2 className="mt-1 text-3xl font-bold md:text-4xl">{job.company}</h2>
              <div className="gradient-text text-lg font-semibold">{job.role}</div>
            </div>
          </div>
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className={label}>Highlights</div>
              <ul className="space-y-3">
                {job.bullets.map((b) => (
                  <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-text-primary/90">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: job.color }} />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-2">
              <Gallery images={job.images} from={job.color} />
              <div className={`${label} mt-6`}>Tech stack</div>
              <div className="flex flex-wrap gap-2">{job.stack.map((s) => <TechChip key={s} name={s} />)}</div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function EventModal({ event, onClose }: { event: Event | null; onClose: () => void }) {
  return (
    <Modal open={!!event} onClose={onClose} wide>
      {event && (
        <div className="p-6 sm:p-10">
          <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
            <span className="rounded-full border border-stroke px-3 py-1 text-pink">{event.kind}</span>
            {event.when}
          </div>
          <h2 className="mb-8 max-w-3xl text-3xl font-bold md:text-5xl">{event.title}</h2>
          <Gallery images={event.images} from="#f472b6" to="#8b5cf6" />
          <p className="mt-8 text-lg text-text-primary/90">{event.summary}</p>
          <ul className="mt-5 space-y-3">
            {event.details.map((d) => (
              <li key={d} className="flex gap-3 text-[15px] leading-relaxed text-text-primary/90">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pink" />
                {d}
              </li>
            ))}
          </ul>
          {event.deck && (
            <a href={event.deck.href} download className="mt-8 inline-block rounded-full accent-gradient px-7 py-3 text-sm font-semibold text-black transition hover:scale-105">
              {event.deck.label} ↓
            </a>
          )}
        </div>
      )}
    </Modal>
  );
}
