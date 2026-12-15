import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useScroll, useSpring } from "framer-motion";
import { techIcon } from "../lib/tech";


const EXTS = ["jpg", "jpeg", "png", "webp"];

/** Resolves /images/<file>, falling back to other extensions if the exact name isn't there. */
export function useImage(file: string) {
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [file]);
  const dot = file.lastIndexOf(".");
  const base = file.slice(0, dot);
  const own = file.slice(dot + 1).toLowerCase();
  const candidates = [own, ...EXTS.filter((e) => e !== own)].map((e) => `/images/${base}.${e}`);
  return {
    src: candidates[idx],
    failed: idx >= candidates.length,
    onError: () => setIdx((i) => i + 1),
  };
}

/** Shows /images/<file>; if the file isn't there yet, shows a labelled placeholder. */
export function ImageSlot({ file, className = "", alt = "", from = "#22d3ee", to = "#8b5cf6", contain = false }: {
  file: string; className?: string; alt?: string; from?: string; to?: string; contain?: boolean;
}) {
  const { src, failed, onError } = useImage(file);
  if (failed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
        style={{ background: `linear-gradient(135deg, ${from}33, ${to}33)` }}
      >
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="relative m-3 rounded-xl border border-dashed border-white/30 bg-black/30 px-3 py-2 text-center font-mono text-[10px] leading-relaxed text-white/80">
          <div className="text-[9px] uppercase tracking-widest text-white/50">add image</div>
          public/images/{file}
        </div>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={onError}
      className={`${contain ? "object-contain" : "object-cover"} ${className}`}
    />
  );
}

export function TechChip({ name }: { name: string }) {
  const icon = techIcon(name);
  const [broken, setBroken] = useState(false);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-stroke bg-white/5 px-3 py-1 text-xs text-text-primary/90">
      {icon && !broken && (
        <span className="flex h-4 w-4 items-center justify-center rounded bg-white p-[2px]">
          <img src={icon} alt="" className="h-full w-full object-contain" onError={() => setBroken(true)} />
        </span>
      )}
      {name}
    </span>
  );
}

/** Card with a cursor spotlight and subtle 3D tilt. */
export function SpotlightCard({ children, className = "", onClick, tilt = true }: {
  children: ReactNode; className?: string; onClick?: () => void; tilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    if (tilt) {
      const rx = ((y / r.height) - 0.5) * -6;
      const ry = ((x / r.width) - 0.5) * 6;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    }
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === "Enter" || e.key === " ") && onClick() : undefined}
      className={`group relative overflow-hidden rounded-3xl border border-stroke bg-surface/70 backdrop-blur transition-[transform,border-color] duration-200 hover:border-cyan/50 ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative">{children}</div>
    </div>
  );
}

export function Modal({ open, onClose, children, wide = false }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 30 }}
            transition={{ type: "spring", damping: 26, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[92vh] w-full overflow-y-auto rounded-3xl border border-stroke bg-bg shadow-2xl shadow-black/60 ${wide ? "max-w-5xl" : "max-w-3xl"}`}
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="sticky top-3 z-20 float-right mr-3 mt-3 flex h-9 w-9 items-center justify-center rounded-full border border-stroke bg-surface text-lg transition hover:scale-110 hover:bg-white hover:text-black"
            >
              ×
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Counter({ value, suffix = "", decimals = 0 }: { value: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1600);
      setN(value * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return (
    <span ref={ref}>
      {decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString()}
      {suffix}
    </span>
  );
}

export function PageHeader({ eyebrow, title, accent, sub }: { eyebrow: string; title: string; accent: string; sub: string }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative mb-12 pt-36 md:pt-44"
    >
      <div className="grid-bg pointer-events-none absolute inset-x-0 -top-10 h-80 opacity-70" />
      <p className="relative mb-4 font-mono text-xs uppercase tracking-[0.3em] text-cyan">{eyebrow}</p>
      <h1 className="relative text-5xl font-bold tracking-tight md:text-7xl">
        {title} <span className="gradient-text">{accent}</span>
      </h1>
      <p className="relative mt-5 max-w-2xl text-base text-muted md:text-lg">{sub}</p>
    </motion.header>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return <motion.div style={{ scaleX }} className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left hot-gradient" />;
}

export const container = "mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-14";

/** Fits a whole image (any aspect ratio) inside a fixed-ratio box, over a blurred copy of itself. */
export function FitImage({ file, ratio = "aspect-[4/3]", className = "", from, to }: {
  file: string; ratio?: string; className?: string; from?: string; to?: string;
}) {
  const { src, failed, onError } = useImage(file);
  if (failed) return <ImageSlot file={file} from={from} to={to} className={`${ratio} w-full ${className}`} />;
  return (
    <div className={`relative w-full overflow-hidden bg-black ${ratio}`}>
      <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
      <img src={src} alt="" loading="lazy" onError={onError} className={`relative h-full w-full object-contain ${className}`} />
    </div>
  );
}
