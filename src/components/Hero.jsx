import { memo, useEffect, useRef, useState, lazy, Suspense } from "react";
import gsap from "gsap";
import { profile, resumeAvailable } from "../data/profile";
import { FiDownload, FiArrowRight } from "react-icons/fi";
import { smoothScrollTo } from "../utils/scroll";
import { downloadResume } from "../utils/downloadResume";

const MinecraftBlock3D = lazy(() => import("./MinecraftBlock3D"));

const ROLES = [
  "Full Stack Developer",
  "AI Application Engineer",
  "Backend Developer",
  "Problem Solver",
];

const TYPE_SPEED_MS = 62;
const DELETE_SPEED_MS = 34;
const HOLD_FULL_MS = 1800;
const HOLD_EMPTY_MS = 320;

const RoleTypewriter = memo(function RoleTypewriter({ prefersReducedMotion, active }) {
  const [roleText, setRoleText] = useState(ROLES[0]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setRoleText(ROLES[0]);
      return;
    }
    if (!active) return;

    let mounted = true;
    let roleIndex = 0;
    let timer;

    const wait = (ms) =>
      new Promise((resolve) => {
        timer = setTimeout(resolve, ms);
      });

    async function typeLoop() {
      setRoleText(ROLES[0]);
      await wait(HOLD_FULL_MS);

      while (mounted) {
        if (document.hidden) {
          await wait(400);
          continue;
        }
        const currentWord = ROLES[roleIndex % ROLES.length];
        for (let i = currentWord.length - 1; i >= 0; i--) {
          if (!mounted) return;
          setRoleText(currentWord.slice(0, i));
          await wait(DELETE_SPEED_MS);
        }

        await wait(HOLD_EMPTY_MS);
        roleIndex = (roleIndex + 1) % ROLES.length;

        const nextWord = ROLES[roleIndex];
        for (let i = 1; i <= nextWord.length; i++) {
          if (!mounted) return;
          setRoleText(nextWord.slice(0, i));
          await wait(TYPE_SPEED_MS);
        }

        await wait(HOLD_FULL_MS);
      }
    }

    typeLoop();
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [prefersReducedMotion, active]);

  return <span>{roleText}</span>;
});

function Hero() {
  const heroRef = useRef(null);
  const layersRef = useRef([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [canLoad3DBlock, setCanLoad3DBlock] = useState(false);
  const [inView, setInView] = useState(true);

  // Track whether Hero is in the viewport to pause decorative animations & typewriter
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Track prefers-reduced-motion dynamically
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Lazy-load Three.js cube during browser idle time on tablet/desktop without reduced-motion
  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let idleId = 0;

    const cancelPending = () => {
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
        idleId = 0;
      }
      clearTimeout(timer);
      timer = 0;
    };

    const evaluate = () => {
      cancelPending();
      if (mqDesktop.matches && !mqReduced.matches) {
        const load = () => setCanLoad3DBlock(true);
        if (typeof window.requestIdleCallback === "function") {
          idleId = window.requestIdleCallback(load, { timeout: 1200 });
        } else {
          timer = setTimeout(load, 400);
        }
      } else {
        setCanLoad3DBlock(false);
      }
    };

    evaluate();
    mqDesktop.addEventListener("change", evaluate);
    mqReduced.addEventListener("change", evaluate);
    return () => {
      cancelPending();
      mqDesktop.removeEventListener("change", evaluate);
      mqReduced.removeEventListener("change", evaluate);
    };
  }, []);

  // Entrance timeline (respects prefers-reduced-motion)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.12 });
      tl.from(".hero-eyebrow", {
        opacity: 0,
        y: 12,
        duration: 0.45,
        ease: "power2.out",
      })
        .from(
          ".hero-title-line",
          {
            opacity: 0,
            y: 28,
            stagger: 0.08,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.2"
        )
        .from(
          ".hero-sub",
          { opacity: 0, y: 14, duration: 0.5, ease: "power2.out" },
          "-=0.3"
        )
        .from(
          ".hero-cta",
          {
            opacity: 0,
            y: 14,
            stagger: 0.09,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "transform",
          },
          "-=0.25"
        )
        .from(
          ".hero-block",
          {
            opacity: 0,
            y: 24,
            scale: 0.9,
            duration: 0.55,
            ease: "power2.out",
            clearProps: "transform",
          },
          "-=0.45"
        );
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Subtle GPU-accelerated mouse-responsive parallax
  useEffect(() => {
    if (prefersReducedMotion) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const el = heroRef.current;
    if (!el) return;

    const movers = layersRef.current
      .filter(Boolean)
      .map((layer) => ({
        depth: Number(layer.dataset.depth || 1),
        xTo: gsap.quickTo(layer, "x", { duration: 0.65, ease: "power2.out" }),
        yTo: gsap.quickTo(layer, "y", { duration: 0.65, ease: "power2.out" }),
      }));

    if (!movers.length) return;

    let vw = window.innerWidth || 1;
    let vh = window.innerHeight || 1;
    const onResize = () => {
      vw = window.innerWidth || 1;
      vh = window.innerHeight || 1;
    };

    const onMove = (e) => {
      const x = (e.clientX / vw - 0.5) * 2;
      const y = (e.clientY / vh - 0.5) * 2;
      movers.forEach(({ depth, xTo, yTo }) => {
        xTo(x * 16 * depth);
        yTo(y * 12 * depth);
      });
    };

    const onLeave = () => {
      movers.forEach(({ xTo, yTo }) => {
        xTo(0);
        yTo(0);
      });
    };

    window.addEventListener("resize", onResize, { passive: true });
    el.addEventListener("mousemove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("resize", onResize);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      layersRef.current.forEach((layer) => {
        if (layer) gsap.set(layer, { clearProps: "transform" });
      });
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="hero"
      ref={heroRef}
      data-inview={inView ? "true" : "false"}
      className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden bg-obsidian/90 pt-32 pb-24 sm:pt-28 lg:pt-20 lg:pb-20"
    >
      {/* Subtle radial-masked pixel grid background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(52,211,153,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.09) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 75% 70% at 50% 48%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 70% at 50% 48%, #000 35%, transparent 100%)",
        }}
      />

      {/* Subtle emerald radial glow behind hero content */}
      <div
        aria-hidden="true"
        className="hero-ambient-glow absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 46% 38% at 50% 47%, rgba(52,211,153,0.14) 0%, rgba(16,185,129,0.06) 40%, transparent 72%), radial-gradient(circle 280px at 84% 50%, rgba(94,234,212,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Pixel-art diamond cross decorative element with parallax depth */}
      <div
        ref={(el) => (layersRef.current[0] = el)}
        data-depth="0.9"
        aria-hidden="true"
        className="absolute top-24 left-[6%] sm:left-auto sm:right-[14%] lg:top-24 lg:right-[14%] pointer-events-none z-0 opacity-85 will-change-transform"
      >
        <div
          className="animate-float-slow scale-[0.55] sm:scale-75 lg:scale-95 origin-top-left sm:origin-center will-change-transform"
          style={{
            imageRendering: "pixelated",
          }}
        >
          <div
            className="relative w-14 h-14 bg-diamond"
            style={{
              boxShadow: "0 0 0 2px #000, 0 0 28px rgba(94,234,212,0.32)",
            }}
          >
            <div
              className="absolute -top-3 left-3 w-8 h-3 bg-diamond"
              style={{ boxShadow: "0 0 0 2px #000" }}
            />
            <div
              className="absolute -bottom-3 left-3 w-8 h-3 bg-diamond"
              style={{ boxShadow: "0 0 0 2px #000" }}
            />
            <div
              className="absolute top-3 -left-3 w-3 h-8 bg-diamond"
              style={{ boxShadow: "0 0 0 2px #000" }}
            />
            <div
              className="absolute top-3 -right-3 w-3 h-8 bg-diamond"
              style={{ boxShadow: "0 0 0 2px #000" }}
            />
          </div>
        </div>
      </div>

      {/* Subtle emerald corner geometric frame accent (left side depth balance) */}
      <div
        ref={(el) => (layersRef.current[1] = el)}
        data-depth="0.55"
        aria-hidden="true"
        className="hidden md:block absolute bottom-[22%] left-[7%] lg:left-[8%] pointer-events-none z-0 opacity-65 will-change-transform"
      >
        <div
          className="w-7 h-7 border-2 border-emerald-glow/45 bg-emerald-glow/10 animate-float"
          style={{
            boxShadow: "0 0 0 2px #000, 0 0 20px rgba(52,211,153,0.2)",
            animationDelay: "1.2s",
          }}
        />
      </div>

      {/* 3D Minecraft grass cube: subtly scaled on desktop, clear of centered text on all sizes */}
      <div className="hero-3d-block absolute top-20 right-4 sm:top-20 sm:right-6 md:top-24 md:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:right-[3%] xl:right-[6%] w-14 h-14 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-48 lg:h-48 xl:w-52 xl:h-52 pointer-events-none lg:pointer-events-auto z-0 opacity-85 lg:opacity-95">
        <div
          ref={(el) => (layersRef.current[2] = el)}
          data-depth="0.35"
          className="w-full h-full flex items-center justify-center will-change-transform"
        >
          {canLoad3DBlock ? (
            <Suspense fallback={<FloatingBlock size={52} />}>
              <MinecraftBlock3D className="w-full h-full" />
            </Suspense>
          ) : (
            <FloatingBlock size={44} />
          )}
        </div>
      </div>

      {/* Centered Hero Content */}
      <div className="relative z-10 max-w-2xl xl:max-w-3xl text-center px-5 sm:px-8">
        <p className="hero-eyebrow eyebrow mb-6 inline-flex items-center gap-2.5 px-4 py-1.5 bg-emerald-glow/10 border border-emerald-glow/25 rounded-full backdrop-blur-sm shadow-[0_0_24px_-8px_rgba(52,211,153,0.45)]">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            {!prefersReducedMotion && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-glow opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-glow" />
          </span>
          AVAILABLE FOR FULL STACK &amp; AI ROLES
        </p>

        {/* Single H1 hierarchy for the entire page */}
        <h1 className="font-display text-center">
          <span className="hero-title-line block pb-1 text-[2.2rem] sm:text-5xl md:text-6xl xl:text-[4.5rem] font-bold leading-[1.08] tracking-[-0.03em] text-transparent bg-clip-text bg-gradient-to-b from-white via-bone to-emerald-glow/85 drop-shadow-[0_6px_28px_rgba(52,211,153,0.16)]">
            {profile.name}
          </span>
          <span className="sr-only">
            {ROLES.join(", ")}
          </span>
          <span
            aria-hidden="true"
            className="hero-title-line mt-4 min-h-[1.5em] flex items-center justify-center text-lg sm:text-2xl md:text-[1.75rem] font-medium tracking-[-0.01em] text-emerald-glow"
          >
            <RoleTypewriter prefersReducedMotion={prefersReducedMotion} active={inView} />
            <span
              className={`inline-block w-[3px] h-[0.95em] bg-emerald-glow ml-1.5 align-middle shadow-[0_0_10px_rgba(52,211,153,0.75)] ${
                prefersReducedMotion ? "opacity-90" : "hero-caret"
              }`}
            />
          </span>
        </h1>

        {/* Clear value proposition line */}
        <p className="hero-sub mt-6 sm:mt-7 text-[0.95rem] sm:text-lg text-bone-dim max-w-xl mx-auto font-body leading-relaxed">
          {profile.tagline}
        </p>

        {/* Two recruiter-focused CTAs */}
        <div className="mt-9 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 max-w-xs sm:max-w-none mx-auto">
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo("#projects");
            }}
            data-cursor-hover
            className="hero-cta hero-cta-primary mc-btn group flex items-center justify-center gap-2.5 bg-emerald-glow text-obsidian font-semibold px-7 py-3.5 text-sm sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            <span>View Projects</span>
            <FiArrowRight className="text-lg transition-transform duration-200 ease-out group-hover:translate-x-1" />
          </a>

          {resumeAvailable && (
            <button
              type="button"
              onClick={() =>
                downloadResume(
                  profile.resumeUrl,
                  "Shivam_Chhanchhan_Full_Stack_Developer_Resume.pdf"
                )
              }
              data-cursor-hover
              className="hero-cta hero-cta-secondary mc-btn glass group flex items-center justify-center gap-2.5 text-bone font-medium px-7 py-3.5 text-sm sm:text-base hover:text-emerald-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            >
              <FiDownload className="text-lg text-emerald-glow transition-transform duration-200 ease-out group-hover:translate-y-0.5" />
              <span>Download Resume</span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo("#about");
        }}
        data-cursor-hover
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-bone-dim hover:text-emerald-glow transition-colors duration-200 flex flex-col items-center gap-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded px-2 py-1"
      >
        <span className="eyebrow !text-[9px]">SCROLL</span>
        <span
          className={`w-[2px] h-7 bg-gradient-to-b from-emerald-glow/80 to-transparent ${
            prefersReducedMotion ? "" : "animate-pulse"
          }`}
        />
      </a>
    </section>
  );
}

function FloatingBlock({ size = 44 }) {
  return (
    <div
      className="hero-block relative animate-float pointer-events-none"
      style={{
        width: size,
        height: size,
        background: "#5D8A3A",
        boxShadow: `0 0 0 2px #000, ${Math.round(size * 0.16)}px ${Math.round(size * 0.16)}px 0 0 rgba(0,0,0,0.5), 0 0 22px -4px rgba(52,211,153,0.32)`,
        imageRendering: "pixelated",
      }}
    >
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{ height: "32%", background: "#8B5A2B", boxShadow: "0 -2px 0 0 #000" }}
      />
    </div>
  );
}

export default memo(Hero);
