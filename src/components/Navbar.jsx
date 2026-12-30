import { memo, useCallback, useEffect, useRef, useState } from "react";
import { navLinks, profile } from "../data/profile";
import { FiCommand, FiVolume2, FiVolumeX, FiMenu, FiX } from "react-icons/fi";
import { isMuted, toggleMuted, onMuteChange } from "../utils/sound";
import { navigateTo } from "../utils/router";

const SECTION_IDS = ["hero", ...navLinks.map((l) => l.href.replace("#", ""))];

function Navbar({ onOpenPalette, currentPath = "/" }) {
  const isProjectsPage = currentPath === "/projects";
  const [scrolled, setScrolled] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(
    isProjectsPage ? "projects" : "hero"
  );
  const progressBarRef = useRef(null);

  // GPU-composited scroll progress bar (scaleX) & throttled header state
  // Zero React re-renders per scroll pixel and zero layout reads inside scroll handler
  useEffect(() => {
    let maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let rafId = 0;

    const updateBounds = () => {
      maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const paintScroll = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const nextScrolled = scrollTop > 24;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      const bar = progressBarRef.current;
      if (bar) {
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
        bar.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(paintScroll);
    };

    const onResize = () => {
      updateBounds();
      onScroll();
    };

    const docObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            updateBounds();
            onScroll();
          })
        : null;
    docObserver?.observe(document.body);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    paintScroll();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      docObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Active section scroll spy on home; pin "projects" active on /projects
  useEffect(() => {
    if (isProjectsPage) {
      setActiveSection("projects");
      return;
    }

    const observed = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0.1,
      }
    );

    const scanSections = () => {
      for (let i = 0; i < SECTION_IDS.length; i++) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && !observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      }
    };

    scanSections();
    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(scanSections)
        : null;
    const mainEl = document.querySelector("main");
    if (mo && mainEl && observed.size < SECTION_IDS.length) {
      mo.observe(mainEl, { childList: true });
    }

    return () => {
      mo?.disconnect();
      observer.disconnect();
    };
  }, [isProjectsPage]);

  useEffect(() => {
    setMutedState(isMuted());
    return onMuteChange(setMutedState);
  }, []);

  // Lock body scroll while mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleNavClick = useCallback(
    (e, href) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      if (href === "#hero") {
        navigateTo("/");
      } else if (isProjectsPage && href === "#projects") {
        navigateTo("/projects");
      } else {
        navigateTo(href);
      }
    },
    [isProjectsPage]
  );

  const handleMobileLink = useCallback(
    (e, href) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      setMobileOpen(false);
      if (isProjectsPage && href === "#projects") {
        navigateTo("/projects");
      } else {
        navigateTo(href);
      }
    },
    [isProjectsPage]
  );

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      {/* GPU-composited scroll progress indicator */}
      <div className="h-[2px] bg-obsidian-line overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-emerald-glow via-diamond to-emerald-glow will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <nav
        aria-label="Main Navigation"
        className={`max-w-6xl mx-3 sm:mx-4 lg:mx-auto mt-2 py-2.5 rounded-2xl flex items-center justify-between px-4 sm:px-6 border transition-[background-color,border-color,box-shadow,transform] duration-200 ease-out ${
          scrolled
            ? "bg-[#0D1410]/90 backdrop-blur-md border-emerald-glow/20 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(236,243,236,0.08)]"
            : "bg-transparent border-transparent shadow-none translate-y-1"
        }`}
      >
        {/* Brand logo (Semantic span / anchor, not H1 to maintain single H1 hierarchy) */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, "#hero")}
          data-cursor-hover
          className="group flex items-center gap-1.5 font-bold tracking-tight text-base sm:text-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded-md px-1"
        >
          <span className="text-bone group-hover:text-white transition-colors">
            {profile.name.split(" ")[0]}
          </span>
          <span className="text-emerald-glow">.dev</span>
        </a>

        {/* Desktop navigation with active-section indicator */}
        <ul className="hidden md:flex items-center gap-1 text-[13px] font-body">
          {navLinks.map((l) => {
            const sectionId = l.href.replace("#", "");
            const isActive = activeSection === sectionId;
            return (
              <li key={l.href}>
                <a
                  href={isProjectsPage && l.href === "#projects" ? "/projects" : `/${l.href}`}
                  onClick={(e) => handleNavClick(e, l.href)}
                  data-cursor-hover
                  className={`relative px-3 py-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow ${
                    isActive
                      ? "text-emerald-glow font-medium bg-emerald-glow/10"
                      : "text-bone-dim hover:text-bone hover:bg-obsidian-alt/60"
                  }`}
                >
                  {l.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-[2px] bg-emerald-glow rounded-full" />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Action icons (Sound, Command Palette, Mobile Menu) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-cursor-hover
            data-no-sound
            onClick={() => toggleMuted()}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            title={muted ? "Sound: Off" : "Sound: On"}
            className="flex items-center justify-center text-bone-dim border border-obsidian-line rounded-lg w-9 h-9 hover:border-diamond/50 hover:text-diamond transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
          >
            {muted ? <FiVolumeX className="text-base" /> : <FiVolume2 className="text-base" />}
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            data-cursor-hover
            aria-label="Open command palette"
            className="hidden sm:flex items-center gap-2 text-xs text-bone-dim border border-obsidian-line rounded-lg px-3 py-2 hover:border-diamond/50 hover:text-diamond transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
          >
            <FiCommand className="text-sm" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden sm:inline text-[10px] bg-obsidian-alt px-1.5 py-0.5 rounded border border-obsidian-line text-bone-dim">
              Ctrl K
            </kbd>
          </button>

          {/* Mobile search trigger */}
          <button
            type="button"
            onClick={onOpenPalette}
            data-cursor-hover
            aria-label="Open quick search"
            className="sm:hidden flex items-center justify-center text-bone-dim border border-obsidian-line rounded-lg w-9 h-9 hover:border-diamond/50 hover:text-diamond transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
          >
            <FiCommand className="text-base" />
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            data-cursor-hover
            data-no-sound
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden flex items-center justify-center text-bone-dim border border-obsidian-line rounded-lg w-9 h-9 hover:border-diamond/50 hover:text-diamond transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
          >
            {mobileOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 top-0 z-40 bg-obsidian/85 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="glass pixel-border mx-4 mt-24 rounded-2xl p-5 flex flex-col gap-2 text-bone font-body shadow-panel border border-obsidian-line"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="eyebrow px-3 mb-1 text-[9px]">NAVIGATION</p>
            {navLinks.map((l) => {
              const sectionId = l.href.replace("#", "");
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={l.href}
                  href={isProjectsPage && l.href === "#projects" ? "/projects" : `/${l.href}`}
                  onClick={(e) => handleMobileLink(e, l.href)}
                  data-cursor-hover
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-base transition-colors ${
                    isActive
                      ? "bg-emerald-glow/15 text-emerald-glow font-semibold"
                      : "text-bone-dim hover:bg-obsidian-alt hover:text-bone"
                  }`}
                >
                  <span>{l.label}</span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-emerald-glow" />}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

export default memo(Navbar);
