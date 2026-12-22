import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, stats, showPlaceholders } from "../data/profile";
import MiniVoxel3D from "./MiniVoxel3D";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import {
  FiCamera,
  FiExternalLink,
  FiLayers,
  FiFolder,
  FiClock,
  FiTrendingUp,
} from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

const CORE_FOCUS = [
  "MERN Stack",
  "React.js & Next.js",
  "Node.js & Express.js",
  "REST APIs",
  "MongoDB",
  "Auth & Authorization",
  "AI Integration",
  "Java & DSA",
];

const STAT_ICONS = [FiLayers, FiFolder, FiClock, FiTrendingUp];

function About() {
  const sectionRef = useRef(null);
  const idCardRef = useRef(null);
  const numRefs = useRef([]);
  const [imgError, setImgError] = useState(false);
  const [inView, setInView] = useState(false);

  // Pause continuous ID border conic-gradient spin when section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Smooth scroll reveal + number-counting animations (respects prefers-reduced-motion)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      numRefs.current.forEach((el, i) => {
        if (el && stats[i]) {
          el.textContent = stats[i].value.toLocaleString();
        }
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(".about-reveal", {
        opacity: 0,
        y: 26,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".about-stat-card", {
        opacity: 0,
        y: 22,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-stats-grid",
          start: "top 86%",
          once: true,
        },
      });

      numRefs.current.forEach((el, i) => {
        if (!el || !stats[i]) return;
        const target = stats[i].value;
        const counter = { val: 0 };
        let lastInt = 0;
        el.textContent = "0";

        ScrollTrigger.create({
          trigger: ".about-stats-grid",
          start: "top 86%",
          once: true,
          onEnter: () => {
            gsap.to(counter, {
              val: target,
              duration: target >= 100 ? 1.5 : 1.15,
              delay: i * 0.08,
              ease: "power2.out",
              onUpdate: () => {
                const next = Math.floor(counter.val);
                if (next !== lastInt) {
                  lastInt = next;
                  el.textContent = next.toLocaleString();
                }
              },
              onComplete: () => {
                el.textContent = target.toLocaleString();
              },
            });
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Subtle GPU-accelerated hover tilt on the Developer ID card
  useEffect(() => {
    const card = idCardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const rotX = gsap.quickTo(card, "rotationX", {
      duration: 0.4,
      ease: "power2.out",
    });
    const rotY = gsap.quickTo(card, "rotationY", {
      duration: 0.4,
      ease: "power2.out",
    });

    gsap.set(card, { transformPerspective: 900, transformStyle: "preserve-3d" });

    let rect = null;
    const invalidateRect = () => {
      rect = null;
    };
    const onEnter = () => {
      rect = card.getBoundingClientRect();
    };
    const onMove = (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(x * 10);
      rotX(-y * 10);
    };

    const onLeave = () => {
      rect = null;
      rotX(0);
      rotY(0);
    };

    card.addEventListener("mouseenter", onEnter, { passive: true });
    card.addEventListener("mousemove", onMove, { passive: true });
    card.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", invalidateRect, { passive: true });
    window.addEventListener("resize", invalidateRect, { passive: true });
    return () => {
      card.removeEventListener("mouseenter", onEnter);
      card.removeEventListener("mousemove", onMove);
      card.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", invalidateRect);
      window.removeEventListener("resize", invalidateRect);
      gsap.set(card, { clearProps: "transform" });
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      data-inview={inView ? "true" : "false"}
      className="relative py-24 sm:py-28 px-5 sm:px-6 bg-obsidian/95 border-t border-obsidian-line/40 overflow-hidden"
    >
      {/* Subtle emerald radial background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 52% 40% at 18% 36%, rgba(52,211,153,0.09) 0%, transparent 70%), radial-gradient(ellipse 40% 34% at 86% 72%, rgba(94,234,212,0.06) 0%, transparent 72%)",
        }}
      />

      {/* Subtle corner pixel grid accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-64 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(52,211,153,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.07) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage: "linear-gradient(to bottom, #000 10%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 10%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Section header */}
        <div className="about-reveal flex items-start justify-between gap-6 mb-4">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            <p className="eyebrow">ABOUT ME</p>
          </div>
          <div aria-hidden="true" className="w-12 h-12 shrink-0 opacity-90">
            <MiniVoxel3D
              className="w-full h-full"
              top="#5EEAD4"
              side="#2b8f80"
              spin="slow"
            />
          </div>
        </div>

        <div className="about-reveal mb-12 sm:mb-14">
          <h2 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-bold text-bone leading-[1.15] tracking-[-0.025em] max-w-3xl">
            Engineering scalable web apps block by block.
          </h2>
          <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
            <span className="w-14 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
            <span className="w-2 h-[3px] bg-emerald-glow/60" />
            <span className="w-1 h-[3px] bg-emerald-glow/35" />
          </div>
        </div>

        {/* Profile ID Card + Bio Content */}
        <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-center mb-14 sm:mb-16">
          {/* Developer ID Card */}
          <div className="about-reveal md:col-span-5 lg:col-span-4 flex flex-col items-center">
            <div ref={idCardRef} className="about-id-wrapper w-full max-w-[290px]">
              <div className="about-id-border p-[2px]">
                <div className="relative z-10 bg-obsidian-panel p-4 flex flex-col gap-3.5 shadow-panel">
                  {/* Pixel corner notches */}
                  <span
                    aria-hidden="true"
                    className="absolute top-1 left-1 w-2 h-2 border-t-2 border-l-2 border-emerald-glow/80"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 w-2 h-2 border-t-2 border-r-2 border-emerald-glow/80"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-1 w-2 h-2 border-b-2 border-l-2 border-emerald-glow/80"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-glow/80"
                  />

                  {/* ID card top header */}
                  <div className="flex items-center justify-between text-[9px] font-pixel tracking-wider border-b border-obsidian-line pb-2.5">
                    <span className="text-bone-dim">DEV ID // 001</span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-glow">
                      <span
                        className="w-1.5 h-1.5 bg-emerald-glow shadow-[0_0_6px_#34D399]"
                        aria-hidden="true"
                      />
                      ONLINE
                    </span>
                  </div>

                  {/* Avatar frame */}
                  <div className="relative group aspect-square w-full overflow-hidden bg-obsidian-alt border border-emerald-glow/30">
                    {!imgError ? (
                      <img
                        src={profile.photoUrl}
                        alt="Shivam Chhanchhan — Full Stack Developer"
                        width="256"
                        height="256"
                        loading="lazy"
                        decoding="async"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-obsidian-alt">
                        <FiCamera className="text-3xl text-emerald-glow mb-2" />
                        <p className="text-xs text-bone font-medium">
                          [ADD PHOTO HERE]
                        </p>
                        <p className="text-[10px] text-bone-dim mt-1">
                          /public/photo.jpg
                        </p>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent pointer-events-none"
                    />
                  </div>

                  {/* ID card identity footer */}
                  <div className="pt-0.5 space-y-2 text-center">
                    <p className="font-display text-lg font-bold text-bone tracking-tight leading-none">
                      {profile.name}
                    </p>
                    <div className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 bg-emerald-glow/10 border border-emerald-glow/30">
                      <span
                        className="w-1.5 h-1.5 bg-diamond"
                        aria-hidden="true"
                      />
                      <span className="font-pixel text-[8px] sm:text-[9px] uppercase tracking-wider text-emerald-glow">
                        Full Stack Developer
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {showPlaceholders && (
              <p className="text-[11px] text-bone-dim/70 text-center mt-3 max-w-[220px]">
                Drop photo in{" "}
                <code className="text-emerald-glow">/public/photo.jpg</code>
              </p>
            )}
          </div>

          {/* About Copy & Social Links */}
          <div className="about-reveal md:col-span-7 lg:col-span-8 flex flex-col justify-center">
            <div className="glass pixel-border relative p-6 sm:p-8 space-y-5">
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-glow/50 pointer-events-none"
              />
              <div className="space-y-4">
                {profile.aboutLines.map((line, idx) => (
                  <p
                    key={idx}
                    className={`font-body text-[0.95rem] sm:text-base lg:text-[1.05rem] leading-relaxed ${
                      idx === 0 ? "text-bone" : "text-bone-dim"
                    }`}
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* Compact Core Focus Chips */}
              <div className="pt-4 border-t border-obsidian-line">
                <p className="font-pixel text-[9px] uppercase tracking-wider text-emerald-glow/85 mb-3">
                  CORE FOCUS
                </p>
                <div className="flex flex-wrap gap-2">
                  {CORE_FOCUS.map((item) => (
                    <span
                      key={item}
                      className="text-[11px] sm:text-xs font-body font-medium text-bone/90 bg-obsidian-alt border border-emerald-glow/20 hover:border-emerald-glow/55 hover:text-emerald-glow px-2.5 py-1 transition-colors duration-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Modern Icon-Based Social Buttons */}
              <div className="pt-3 flex flex-wrap items-center gap-3.5">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-hover
                  aria-label="Open Shivam Chhanchhan's GitHub profile in a new tab"
                  className="mc-btn about-social-btn about-social-github group inline-flex items-center gap-2.5 bg-obsidian-alt hover:bg-emerald-glow/10 text-bone hover:text-emerald-glow px-4 py-2.5 text-sm font-body font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                >
                  <FaGithub
                    size={17}
                    className="text-bone group-hover:text-emerald-glow transition-colors"
                  />
                  <span>GitHub</span>
                  <FiExternalLink
                    size={13}
                    className="text-bone-dim group-hover:text-emerald-glow transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>

                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-hover
                  aria-label="Open Shivam Chhanchhan's LinkedIn profile in a new tab"
                  className="mc-btn about-social-btn about-social-linkedin group inline-flex items-center gap-2.5 bg-obsidian-alt hover:bg-diamond/10 text-bone hover:text-diamond px-4 py-2.5 text-sm font-body font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-diamond focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                >
                  <FaLinkedin
                    size={17}
                    className="text-diamond transition-transform duration-200 group-hover:scale-105"
                  />
                  <span>LinkedIn</span>
                  <FiExternalLink
                    size={13}
                    className="text-bone-dim group-hover:text-diamond transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards with smooth counting animation */}
        <div className="about-stats-grid grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((s, idx) => {
            const Icon = STAT_ICONS[idx] || FiLayers;
            return (
              <div
                key={s.label}
                className="about-stat-card glass pixel-border group relative p-5 sm:p-6 text-center transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_-16px_rgba(52,211,153,0.45)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-glow/40 group-hover:border-emerald-glow transition-colors"
                />

                <div className="mx-auto mb-3 w-9 h-9 bg-emerald-glow/10 border border-emerald-glow/30 flex items-center justify-center text-emerald-glow group-hover:bg-emerald-glow/15 group-hover:border-emerald-glow/60 transition-colors">
                  <Icon size={17} />
                </div>

                <p className="font-display text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-glow to-diamond tabular-nums">
                  <span ref={(el) => (numRefs.current[idx] = el)}>
                    {s.value.toLocaleString()}
                  </span>
                  {s.suffix}
                </p>

                <p className="text-bone-dim group-hover:text-bone text-xs sm:text-[13px] mt-1.5 font-body font-medium leading-snug transition-colors">
                  {s.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(About);
