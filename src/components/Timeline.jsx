import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experienceEducation } from "../data/profile";
import {
  FiBriefcase,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiCode,
} from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

function getEntryMeta(type = "") {
  const lower = type.toLowerCase();
  if (lower.includes("education")) {
    return {
      icon: FiBookOpen,
      tone: "diamond",
      nodeClass: "border-diamond/80 text-diamond shadow-[0_0_16px_-3px_rgba(94,234,212,0.55)]",
      pillClass: "text-diamond bg-diamond/10 border-diamond/25",
    };
  }
  if (lower.includes("internship")) {
    return {
      icon: FiBriefcase,
      tone: "emerald",
      nodeClass: "border-emerald-glow text-emerald-glow shadow-[0_0_18px_-2px_rgba(52,211,153,0.65)]",
      pillClass: "text-emerald-glow bg-emerald-glow/12 border-emerald-glow/35",
    };
  }
  return {
    icon: FiCode,
    tone: "emerald-soft",
    nodeClass: "border-emerald-glow/75 text-emerald-glow shadow-[0_0_14px_-4px_rgba(52,211,153,0.45)]",
    pillClass: "text-bone-dim bg-obsidian-alt border-obsidian-line",
  };
}

function Timeline() {
  const sectionRef = useRef(null);
  const railProgressRef = useRef(null);
  const [inView, setInView] = useState(false);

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

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".timeline-reveal", {
        opacity: 0,
        y: 22,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".timeline-entry", {
        opacity: 0,
        y: 24,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".timeline-list",
          start: "top 85%",
          once: true,
        },
      });

      if (railProgressRef.current) {
        gsap.fromTo(
          railProgressRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".timeline-list",
              start: "top 80%",
              end: "bottom 65%",
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      data-inview={inView ? "true" : "false"}
      className="relative py-16 sm:py-20 px-5 sm:px-6 bg-obsidian-panel/40 border-t border-obsidian-line/40 overflow-hidden"
    >
      {/* Subtle emerald radial background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 46% 36% at 12% 28%, rgba(52,211,153,0.08) 0%, transparent 72%), radial-gradient(ellipse 42% 32% at 88% 76%, rgba(94,234,212,0.06) 0%, transparent 72%)",
        }}
      />

      {/* Subtle Minecraft-inspired floating geometric accents */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute top-24 right-[5%] pointer-events-none opacity-55"
      >
        <div
          className="w-6 h-6 border-2 border-diamond/40 bg-diamond/10 animate-float-slow"
          style={{ boxShadow: "0 0 0 2px #000, 0 0 18px rgba(94,234,212,0.18)" }}
        />
      </div>
      <div
        aria-hidden="true"
        className="hidden lg:block absolute bottom-20 left-[5%] pointer-events-none opacity-45"
      >
        <div
          className="w-4 h-4 border-2 border-emerald-glow/40 bg-emerald-glow/10 animate-float"
          style={{
            boxShadow: "0 0 0 2px #000",
            animationDelay: "1.1s",
          }}
        />
      </div>

      <div className="relative z-10 max-w-[960px] mx-auto">
        {/* Section Header */}
        <div className="timeline-reveal flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="eyebrow">BACKGROUND</p>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-bone leading-[1.15] tracking-[-0.025em]">
              Experience &amp; Education
            </h2>
            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-12 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
              <span className="w-2 h-[3px] bg-emerald-glow/60" />
              <span className="w-1 h-[3px] bg-emerald-glow/35" />
            </div>
          </div>
          <p className="text-bone-dim text-xs sm:text-sm max-w-sm font-body leading-relaxed">
            Internship experience, independent engineering work, and academic foundation.
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="timeline-list relative space-y-6 sm:space-y-7">
          {/* Base rail mathematically centered on nodes (w-8 => 16px, w-10 => 20px) */}
          <div
            aria-hidden="true"
            className="absolute left-[15px] sm:left-[19px] top-5 bottom-5 w-[2px] bg-obsidian-line"
          />
          {/* Scroll-linked emerald glowing connector line */}
          <div
            ref={railProgressRef}
            aria-hidden="true"
            className="absolute left-[15px] sm:left-[19px] top-5 bottom-5 w-[2px] origin-top will-change-transform bg-gradient-to-b from-emerald-glow via-diamond/80 to-emerald-glow/40 shadow-[0_0_10px_rgba(52,211,153,0.45)]"
          />

          {experienceEducation.map((item) => {
            const meta = getEntryMeta(item.type);
            const Icon = meta.icon;

            return (
              <div
                key={item.id || `${item.title}-${item.period}`}
                className="timeline-entry relative pl-12 sm:pl-16"
              >
                {/* Glowing pixel node centered on the rail */}
                <div
                  aria-hidden="true"
                  className={`absolute left-0 top-5 w-8 h-8 sm:w-10 sm:h-10 bg-obsidian border-2 flex items-center justify-center z-10 ${meta.nodeClass}`}
                >
                  <Icon size={15} className="sm:w-[17px] sm:h-[17px]" />
                </div>

                {/* Horizontal connector tick into card */}
                <span
                  aria-hidden="true"
                  className={`absolute left-8 sm:left-10 top-[35px] sm:top-[39px] w-4 sm:w-6 h-[2px] ${
                    meta.tone === "diamond" ? "bg-diamond/45" : "bg-emerald-glow/45"
                  }`}
                />

                {/* Card */}
                <article className="timeline-card glass pixel-border group relative p-5 sm:p-6">
                  {/* Bottom-right pixel corner notch */}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 transition-colors pointer-events-none ${
                      meta.tone === "diamond"
                        ? "border-diamond/40 group-hover:border-diamond"
                        : "border-emerald-glow/40 group-hover:border-emerald-glow"
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    {item.period ? (
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-body font-medium px-2.5 py-0.5 border ${
                          meta.tone === "diamond"
                            ? "text-diamond bg-diamond/10 border-diamond/25"
                            : "text-emerald-glow bg-emerald-glow/10 border-emerald-glow/25"
                        }`}
                      >
                        <FiCalendar size={11} className="shrink-0" />
                        <span>{item.period}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-body font-medium text-bone-dim px-2.5 py-0.5 border border-obsidian-line bg-obsidian-alt">
                        <FiCalendar size={11} className="shrink-0 text-emerald-glow" />
                        <span>Add joining date</span>
                      </span>
                    )}

                    <span
                      className={`text-[8.5px] font-pixel uppercase tracking-wider px-2 py-1 border ${meta.pillClass}`}
                    >
                      {item.type}
                    </span>
                  </div>

                  <h3 className="font-display text-lg sm:text-[1.18rem] text-bone font-bold leading-snug group-hover:text-emerald-glow transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-sm font-body text-diamond/90 mt-1 mb-3 font-medium">
                    {item.subtitle}
                  </p>

                  <p className="text-bone-dim text-xs sm:text-[0.9rem] leading-relaxed font-body mb-4">
                    {item.details}
                  </p>

                  {item.highlights?.length > 0 && (
                    <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-obsidian-line">
                      {item.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-xs text-bone/90 font-body leading-snug"
                        >
                          <FiCheckCircle
                            size={13}
                            className={`shrink-0 mt-0.5 ${
                              meta.tone === "diamond"
                                ? "text-diamond"
                                : "text-emerald-glow"
                            }`}
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(Timeline);
