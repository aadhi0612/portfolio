import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const WORDS = ["Agents", "Tools", "Cloud"];
const DURATION = 2200;

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    let raf = 0;
    let timeout: number | undefined;
    const start = performance.now();
    const tick = (now: number) => {
      const pct = Math.min(100, Math.floor(((now - start) / DURATION) * 100));
      setCount(pct);
      if (pct < 100) raf = requestAnimationFrame(tick);
      else timeout = window.setTimeout(onComplete, 350);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(timeout); };
  }, [onComplete]);

  useEffect(() => {
    const id = window.setInterval(() => setWordIndex((i) => (i + 1) % WORDS.length), 750);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div className="fixed inset-0 z-[9999] bg-bg" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <div className="grid-bg absolute inset-0" />
      <motion.span
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute left-8 top-8 font-mono text-xs uppercase tracking-[0.3em] text-cyan md:left-12 md:top-12"
      >
        aadhityaa.sb / portfolio
      </motion.span>
      <div className="absolute inset-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={wordIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="gradient-text font-display text-5xl font-bold md:text-7xl lg:text-8xl"
          >
            {WORDS[wordIndex]}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="absolute bottom-10 right-8 font-mono text-6xl tabular-nums text-white md:right-12 md:text-8xl">
        {String(count).padStart(3, "0")}
      </span>
      <div className="absolute bottom-0 left-0 right-0 h-[4px] bg-stroke/50">
        <div className="h-full w-full origin-left hot-gradient" style={{ transform: `scaleX(${count / 100})`, boxShadow: "0 0 12px rgba(34,211,238,0.6)" }} />
      </div>
    </motion.div>
  );
}
