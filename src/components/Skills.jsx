import { memo, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MarqueeRow from "./MarqueeRow";
import MiniVoxel3D from "./MiniVoxel3D";
import { skillCategories, allSkillsList } from "../data/profile";
import { techIcons, defaultTechIcon } from "../data/techIcons";
import {
  FiLayout,
  FiServer,
  FiDatabase,
  FiTool,
  FiCpu,
} from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_ICONS = {
  frontend: FiLayout,
  backend: FiServer,
  database: FiDatabase,
  tools: FiTool,
  ai: FiCpu,
};

const rowA = allSkillsList.filter((_, i) => i % 2 === 0);
const rowB = allSkillsList.filter((_, i) => i % 2 !== 0);

function getDesktopCardPlacement(index, total) {
  if (total === 1) {
    return "md:col-span-2 md:max-w-lg md:w-full md:mx-auto lg:col-span-4 lg:col-start-2";
  }
  // Balanced 3-column row 1 + 2 centered cards in row 2 on desktop (6-column grid)
  if (total === 5) {
    if (index === 3) {
      return "lg:col-span-2 lg:col-start-2";
    }
    if (index === 4) {
      return "md:col-span-2 md:max-w-[calc(50%-0.625rem)] md:w-full md:mx-auto lg:max-w-none lg:col-span-2 lg:col-start-4";
    }
  }
  return "lg:col-span-2";
}

function Skills() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const hasMountedRef = useRef(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [inView, setInView] = useState(false);

  // Pause continuous marquee & floating accents when Skills leaves the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "150px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const displayedCategories = useMemo(
    () =>
      selectedCategory === "all"
        ? skillCategories
        : skillCategories.filter((c) => c.categoryKey === selectedCategory),
    [selectedCategory]
  );

  // Scoped vertical scroll reveal (respects prefers-reduced-motion)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".skills-reveal", {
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

      gsap.from(".skill-card-item", {
        opacity: 0,
        y: 22,
        duration: 0.5,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".skills-grid",
          start: "top 86%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Smooth transition when toggling category filters
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const grid = gridRef.current;
    if (!grid) return;

    const cards = grid.querySelectorAll(".skill-card-item");
    if (!cards.length) return;

    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 14, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.32,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform",
      }
    );

    return () => tween.kill();
  }, [selectedCategory]);

  const totalCount = displayedCategories.length;

  return (
    <section
      id="skills"
      ref={sectionRef}
      data-inview={inView ? "true" : "false"}
      className="relative py-16 sm:py-20 bg-obsidian/95 border-t border-obsidian-line/40 overflow-hidden"
    >
      {/* Subtle emerald radial background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 52% 40% at 50% 28%, rgba(52,211,153,0.08) 0%, transparent 72%), radial-gradient(circle 280px at 12% 72%, rgba(94,234,212,0.05) 0%, transparent 70%)",
        }}
      />

      {/* Subtle Minecraft-inspired floating geometric corner accent */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute top-24 left-[4%] pointer-events-none opacity-55"
      >
        <div
          className="w-6 h-6 border-2 border-emerald-glow/40 bg-emerald-glow/10 animate-float"
          style={{
            boxShadow: "0 0 0 2px #000, 0 0 18px rgba(52,211,153,0.18)",
            animationDelay: "0.8s",
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1080px] mx-auto px-5 sm:px-6">
        {/* Section Header */}
        <div className="skills-reveal flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 sm:mb-7">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="eyebrow">TECHNICAL INVENTORY</p>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-bone leading-[1.15] tracking-[-0.025em]">
              Skills &amp; Technology Stack
            </h2>
            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-12 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
              <span className="w-2 h-[3px] bg-emerald-glow/60" />
              <span className="w-1 h-[3px] bg-emerald-glow/35" />
            </div>
            <p className="text-bone-dim text-xs sm:text-sm max-w-xl font-body mt-3 leading-relaxed">
              Grouped by core engineering domain. Every technology listed is actively used to build, secure, and ship full-stack applications.
            </p>
          </div>
          <div aria-hidden="true" className="w-11 h-11 shrink-0 opacity-90 hidden sm:block">
            <MiniVoxel3D className="w-full h-full" top="#8A8A8A" side="#5f5f5f" />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="skills-reveal flex flex-wrap items-center gap-2 mb-8"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            data-cursor-hover
            onClick={() => setSelectedCategory("all")}
            className={`skill-filter-btn px-3 py-1.5 text-xs font-body font-medium transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${
              selectedCategory === "all"
                ? "is-active bg-emerald-glow text-obsidian font-semibold"
                : "bg-obsidian-panel text-bone-dim hover:text-bone border border-obsidian-line hover:border-emerald-glow/50"
            }`}
          >
            <span>All Categories</span>
            <span
              className={`ml-1.5 text-[9px] font-pixel tabular-nums ${
                selectedCategory === "all" ? "text-obsidian/75" : "text-emerald-glow/75"
              }`}
            >
              {skillCategories.length}
            </span>
          </button>

          {skillCategories.map((cat) => {
            const isActive = selectedCategory === cat.categoryKey;
            return (
              <button
                key={cat.categoryKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-cursor-hover
                onClick={() => setSelectedCategory(cat.categoryKey)}
                className={`skill-filter-btn px-3 py-1.5 text-xs font-body font-medium transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${
                  isActive
                    ? "is-active bg-emerald-glow text-obsidian font-semibold"
                    : "bg-obsidian-panel text-bone-dim hover:text-bone border border-obsidian-line hover:border-emerald-glow/50"
                }`}
              >
                <span>{cat.title}</span>
                <span
                  className={`ml-1.5 text-[9px] font-pixel tabular-nums ${
                    isActive ? "text-obsidian/75" : "text-emerald-glow/75"
                  }`}
                >
                  {cat.skills.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Grid: 3 cols row 1 + 2 centered cols row 2 on desktop */}
        <div
          ref={gridRef}
          className="skills-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5 items-stretch lg:auto-rows-fr"
        >
          {displayedCategories.map((category, index) => {
            const CategoryIcon = CATEGORY_ICONS[category.categoryKey] || FiTool;
            const placement = getDesktopCardPlacement(index, totalCount);

            return (
              <article
                key={category.categoryKey}
                className={`skill-card-item skill-card glass pixel-border group relative p-5 flex flex-col h-full ${placement}`}
              >
                {/* Bottom-right pixel corner notch */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-glow/40 group-hover:border-emerald-glow transition-colors pointer-events-none"
                />

                {/* Card Header */}
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-obsidian-line">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 shrink-0 bg-emerald-glow/10 border border-emerald-glow/30 flex items-center justify-center text-emerald-glow group-hover:bg-emerald-glow/15 group-hover:border-emerald-glow/60 transition-colors">
                      <CategoryIcon size={15} />
                    </span>
                    <h3 className="font-display text-[1.02rem] font-bold text-bone truncate">
                      {category.title}
                    </h3>
                  </div>

                  <span className="shrink-0 text-[9px] font-pixel text-emerald-glow/90 bg-emerald-glow/10 border border-emerald-glow/20 px-2 py-1 tabular-nums">
                    {category.skills.length}
                  </span>
                </div>

                {/* Consistent Skill Badges */}
                <div className="flex flex-wrap gap-2 content-start flex-1">
                  {category.skills.map((skillName) => {
                    const tech = techIcons[skillName] || defaultTechIcon;
                    const Icon = tech.icon;
                    return (
                      <div
                        key={skillName}
                        className="inline-flex items-center gap-2 min-h-[30px] bg-obsidian-alt/90 border border-obsidian-line hover:border-emerald-glow/55 hover:bg-emerald-glow/10 px-2.5 py-1 transition-[color,background-color,border-color] duration-200 group/chip"
                      >
                        <Icon
                          size={15}
                          style={{ color: tech.color }}
                          className="shrink-0"
                        />
                        <span className="text-[11.5px] sm:text-xs text-bone/85 group-hover/chip:text-bone font-body font-medium leading-none">
                          {skillName}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Seamless CSS Infinite Technology Marquee */}
      <div className="mt-12 sm:mt-14 space-y-3 overflow-hidden w-full">
        <MarqueeRow items={rowA} direction="left" speed={48} />
        <MarqueeRow items={rowB} direction="right" speed={52} />
      </div>
    </section>
  );
}

export default memo(Skills);
