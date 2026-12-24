import { useCallback, useEffect, useState, lazy, Suspense } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import CustomCursor from "./components/CustomCursor";
import CursorAura from "./components/CursorAura";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import GlobalClickSound from "./components/GlobalClickSound";
import AmbientFallback from "./components/AmbientFallback";
import useSmoothScroll from "./hooks/useSmoothScroll";
import { getGpuTier, runAfterLoadIdle } from "./utils/gpuTier";

// Lazy-load below-the-fold sections, interactive overlays, and desktop WebGL scene
const loadAbout = () => import("./components/About");
const loadProjects = () => import("./components/Projects");
const loadSkills = () => import("./components/Skills");
const loadTimeline = () => import("./components/Timeline");
const loadContact = () => import("./components/Contact");
const loadFooter = () => import("./components/Footer");

const About = lazy(loadAbout);
const Projects = lazy(loadProjects);
const Skills = lazy(loadSkills);
const Timeline = lazy(loadTimeline);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);
const CommandPalette = lazy(() => import("./components/CommandPalette"));
const NotFound = lazy(() => import("./components/NotFound"));
const ThreeAmbientBackground = lazy(() =>
  import("./components/ThreeAmbientBackground")
);

gsap.registerPlugin(ScrollTrigger);

const SECTION_FALLBACK_ABOUT = (
  <section id="about" aria-hidden="true" className="min-h-[680px] bg-obsidian/95" />
);
const SECTION_FALLBACK_PROJECTS = (
  <section id="projects" aria-hidden="true" className="min-h-[560px] bg-obsidian/90" />
);
const SECTION_FALLBACK_SKILLS = (
  <section id="skills" aria-hidden="true" className="min-h-[600px] bg-obsidian/95" />
);
const SECTION_FALLBACK_TIMELINE = (
  <section id="experience" aria-hidden="true" className="min-h-[540px] bg-obsidian-panel/40" />
);
const SECTION_FALLBACK_CONTACT = (
  <section id="contact" aria-hidden="true" className="min-h-[580px] bg-obsidian-panel/60" />
);

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [ambientMode, setAmbientMode] = useState("none"); // none | fallback | medium | high
  const [isNotFound, setIsNotFound] = useState(false);

  useSmoothScroll();

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  // 404 client route check
  useEffect(() => {
    const path = window.location.pathname;
    if (path && path !== "/" && path !== "/index.html") {
      setIsNotFound(true);
    }
  }, []);

  // Keyboard shortcut for palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Defer below-the-fold prefetch until after load/idle (or immediately on hash link / interaction)
  // so Hero hydration, fonts, and LCP finish uncontested.
  useEffect(() => {
    if (isNotFound) return;

    let started = false;
    const prefetch = () => {
      if (started) return;
      started = true;
      loadAbout();
      loadProjects();
      loadSkills();
      loadTimeline();
      loadContact();
      loadFooter();
      window.removeEventListener("scroll", prefetch);
      window.removeEventListener("pointerdown", prefetch);
    };

    if (window.location.hash) {
      prefetch();
      return;
    }

    window.addEventListener("scroll", prefetch, { passive: true, once: true });
    window.addEventListener("pointerdown", prefetch, { passive: true, once: true });
    const cancel = runAfterLoadIdle(prefetch, 600, 1500);

    return () => {
      cancel();
      window.removeEventListener("scroll", prefetch);
      window.removeEventListener("pointerdown", prefetch);
    };
  }, [isNotFound]);

  // Evaluate GPU tier only after page load + LCP settle window.
  // Low-end/software GPUs receive the lightweight CSS ambient field without downloading Three.js.
  useEffect(() => {
    if (isNotFound) return;

    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 768px)");

    const applyTier = () => {
      if (mqReduced.matches || !mqDesktop.matches) {
        setAmbientMode("none");
        return;
      }
      const { tier } = getGpuTier();
      if (tier === "high" || tier === "medium") {
        setAmbientMode(tier);
      } else if (tier === "low") {
        setAmbientMode("fallback");
      } else {
        setAmbientMode("none");
      }
    };

    const cancel = runAfterLoadIdle(applyTier, 1200, 2200);
    mqReduced.addEventListener("change", applyTier);
    mqDesktop.addEventListener("change", applyTier);

    return () => {
      cancel();
      mqReduced.removeEventListener("change", applyTier);
      mqDesktop.removeEventListener("change", applyTier);
    };
  }, [isNotFound]);

  if (isNotFound) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
        <NotFound />
      </Suspense>
    );
  }

  return (
    <>
      {ambientMode === "fallback" && <AmbientFallback />}
      {(ambientMode === "high" || ambientMode === "medium") && (
        <Suspense fallback={<AmbientFallback />}>
          <ThreeAmbientBackground tier={ambientMode} />
        </Suspense>
      )}

      <CustomCursor />
      <CursorAura />

      <GlobalClickSound />

      <Navbar onOpenPalette={openPalette} />

      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onClose={closePalette} />
        </Suspense>
      )}

      {/* Recruiter-ready flow: Hero -> About -> Projects -> Skills -> Experience/Education -> Contact */}
      <main className="relative z-10">
        <Hero />
        <Suspense fallback={SECTION_FALLBACK_ABOUT}>
          <About />
        </Suspense>
        <Suspense fallback={SECTION_FALLBACK_PROJECTS}>
          <Projects />
        </Suspense>
        <Suspense fallback={SECTION_FALLBACK_SKILLS}>
          <Skills />
        </Suspense>
        <Suspense fallback={SECTION_FALLBACK_TIMELINE}>
          <Timeline />
        </Suspense>
        <Suspense fallback={SECTION_FALLBACK_CONTACT}>
          <Contact />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer className="relative z-10" />
      </Suspense>
    </>
  );
}
