import { NavLink, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { profile } from "../lib/data";

const links = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/experience", label: "Experience" },
  { to: "/skills", label: "Skills" },
  { to: "/community", label: "Community" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 flex justify-center px-3 pt-4 md:pt-6">
      <div
        className={`flex max-w-full items-center gap-1 rounded-full border border-white/15 bg-surface/80 px-2 py-2 backdrop-blur-xl transition-shadow ${
          scrolled ? "shadow-lg shadow-black/40" : ""
        }`}
      >
        <Link to="/" aria-label="Home" className="group relative mr-1 h-9 w-9 shrink-0 rounded-full p-[2px] transition-transform hover:scale-110">
          <span className="absolute inset-0 rounded-full animated-gradient" />
          <span className="relative flex h-full w-full items-center justify-center rounded-full bg-bg font-display text-[13px] font-bold">AS</span>
        </Link>

        <div className="flex items-center overflow-x-auto [scrollbar-width:none]">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `shrink-0 rounded-full px-3 py-1.5 text-xs transition-colors sm:px-4 sm:py-2 sm:text-sm ${
                  isActive ? "bg-white text-black font-medium" : "text-muted hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <a
          href={profile.resume}
          target="_blank"
          rel="noreferrer"
          className="ml-1 hidden shrink-0 rounded-full accent-gradient px-4 py-2 text-sm font-semibold text-black transition-transform hover:scale-105 md:block"
        >
          Resume ↓
        </a>
      </div>
    </nav>
  );
}
