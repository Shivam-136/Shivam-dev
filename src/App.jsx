import { useCallback, useEffect, useState, lazy, Suspense } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import CustomCursor from "./components/CustomCursor";
import CursorAura from "./components/CursorAura";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import GlobalClickSound from "./components/GlobalClickSound";
import useSmoothScroll from "./hooks/useSmoothScroll";

// Lazy-load below-the-fold sections, interactive overlays, and 3D ambient canvas
// so the critical initial bundle stays small and fast on mobile and low-end CPUs.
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
  const [canLoad3D, setCanLoad3D] = useState(false);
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

  // Prefetch below-the-fold chunks right after first paint (or immediately for hash links)
  // so scrolling and anchor navigation feel instantaneous while initial load stays lean.
  useEffect(() => {
    if (isNotFound) return;

    const prefetch = () => {
      loadAbout();
      loadProjects();
      loadSkills();
      loadTimeline();
      loadContact();
      loadFooter();
    };

    if (window.location.hash) {
      prefetch();
      return;
    }

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(prefetch, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(prefetch, 200);
    return () => clearTimeout(timer);
  }, [isNotFound]);

  // Lazy-load Three.js ambient background during idle time on desktop without reduced-motion
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (isMobile || reducedMotion) return;

    const mount = () => setCanLoad3D(true);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(mount, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(mount, 500);
    return () => clearTimeout(timer);
  }, []);

  if (isNotFound) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
        <NotFound />
      </Suspense>
    );
  }

  return (
    <>
      {canLoad3D && (
        <Suspense fallback={null}>
          <ThreeAmbientBackground />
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
