import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "../data/profile";
import {
  FiExternalLink,
  FiGithub,
  FiUser,
  FiTrendingUp,
  FiEye,
  FiX,
  FiCheckCircle,
  FiLayers,
  FiAlertCircle,
  FiCode,
} from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

const FILTERS = [
  { key: "all", label: "All Projects" },
  { key: "fullstack", label: "Full Stack" },
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend" },
  { key: "ai", label: "AI Applications" },
];

const CATEGORY_LABELS = {
  fullstack: "Full Stack",
  frontend: "Frontend",
  backend: "Backend",
  ai: "AI",
};

function matchesFilter(project, filterKey) {
  if (filterKey === "all") return true;
  if (Array.isArray(project.categories)) {
    return project.categories.includes(filterKey);
  }
  return false;
}

function Projects() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const hasMountedRef = useRef(false);
  const triggerBtnRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState(null);

  const filterCounts = useMemo(() => {
    const counts = {};
    FILTERS.forEach((f) => {
      counts[f.key] = projects.filter((p) => matchesFilter(p, f.key)).length;
    });
    return counts;
  }, []);

  const filteredProjects = useMemo(
    () => projects.filter((p) => matchesFilter(p, activeFilter)),
    [activeFilter]
  );

  // Scroll reveal animation for header, filter pills, and initial grid
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".projects-reveal", {
        opacity: 0,
        y: 24,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".project-card-item", {
        opacity: 0,
        y: 26,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".projects-grid",
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Smooth transition when switching filter categories
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const grid = gridRef.current;
    if (!grid) return;

    const cards = grid.querySelectorAll(".project-card-item");
    if (!cards.length) return;

    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 18, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.35,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      }
    );

    return () => tween.kill();
  }, [activeFilter]);

  const openDetails = useCallback((project, triggerEl) => {
    triggerBtnRef.current = triggerEl || document.activeElement;
    setSelectedProject(project);
  }, []);

  const closeDetails = useCallback(() => {
    setSelectedProject(null);
    const btn = triggerBtnRef.current;
    if (btn && typeof btn.focus === "function") {
      requestAnimationFrame(() => btn.focus());
    }
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-16 sm:py-20 px-5 sm:px-6 bg-obsidian/90 border-t border-obsidian-line/40 overflow-hidden"
    >
      {/* Subtle emerald ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 50% 38% at 82% 20%, rgba(52,211,153,0.08) 0%, transparent 72%), radial-gradient(ellipse 42% 32% at 15% 82%, rgba(94,234,212,0.05) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-[1020px] mx-auto">
        {/* Section Header */}
        <div className="projects-reveal flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 sm:mb-7">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="eyebrow">FEATURED PROJECTS</p>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-bone leading-[1.15] tracking-[-0.025em]">
              Selected Engineering Work
            </h2>
            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-12 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
              <span className="w-2 h-[3px] bg-emerald-glow/60" />
              <span className="w-1 h-[3px] bg-emerald-glow/35" />
            </div>
          </div>
          <p className="text-bone-dim text-xs sm:text-sm max-w-sm font-body leading-relaxed">
            Real-world web applications showcasing full-stack architecture, interactive interfaces, and AI integration.
          </p>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="projects-reveal flex flex-wrap items-center gap-2 mb-7"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            const count = filterCounts[filter.key] || 0;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.key)}
                data-cursor-hover
                className={`project-filter-btn px-3 py-1.5 text-xs font-body font-medium transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${
                  isActive
                    ? "is-active bg-emerald-glow text-obsidian font-semibold"
                    : "bg-obsidian-panel text-bone-dim hover:text-bone border border-obsidian-line hover:border-emerald-glow/50"
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`ml-1.5 text-[9px] font-pixel tabular-nums ${
                    isActive ? "text-obsidian/75" : "text-emerald-glow/75"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Project Grid */}
        {filteredProjects.length > 0 ? (
          <div
            ref={gridRef}
            className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
          >
            {filteredProjects.map((project, i) => (
              <ProjectCard
                key={project.id || project.title}
                project={project}
                index={i}
                onOpenDetails={openDetails}
              />
            ))}
          </div>
        ) : (
          <div className="glass pixel-border p-10 text-center">
            <p className="font-display text-lg text-bone mb-2">
              No projects match this filter yet.
            </p>
            <p className="text-sm text-bone-dim font-body mb-5">
              Switch back to view all available engineering work.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              data-cursor-hover
              className="mc-btn bg-emerald-glow text-obsidian font-semibold px-5 py-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
            >
              Show All Projects
            </button>
          </div>
        )}
      </div>

      {/* Details Modal rendered in portal to avoid clipping */}
      {selectedProject && (
        <ProjectDetailsModal project={selectedProject} onClose={closeDetails} />
      )}
    </section>
  );
}

const ProjectCard = memo(function ProjectCard({ project, index, onOpenDetails }) {
  const cardRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(project.screenshot);
  const [imgFailed, setImgFailed] = useState(false);

  // Subtle GPU-accelerated hover tilt (desktop fine-pointer only)
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const rotX = gsap.quickTo(card, "rotationX", {
      duration: 0.35,
      ease: "power2.out",
    });
    const rotY = gsap.quickTo(card, "rotationY", {
      duration: 0.35,
      ease: "power2.out",
    });
    gsap.set(card, { transformPerspective: 950, transformStyle: "preserve-3d" });

    let rect = null;
    const invalidateRect = () => {
      rect = null;
    };
    const onEnter = () => {
      rect = card.getBoundingClientRect();
      gsap.set(card, { transformPerspective: 950, transformStyle: "preserve-3d" });
    };

    const onMove = (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(x * 5);
      rotX(-y * 5);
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

  function handleImgError() {
    if (imgSrc && imgSrc.endsWith(".webp")) {
      setImgSrc(imgSrc.replace(".webp", ".svg"));
    } else {
      setImgFailed(true);
    }
  }

  const isPlaceholder = project.isPlaceholder;
  const visibleTech = (project.tech || []).slice(0, 4);
  const extraTechCount = Math.max(0, (project.tech || []).length - visibleTech.length);

  return (
    <article
      ref={cardRef}
      data-cursor-hover
      className={`project-card-item project-card glass pixel-border group relative h-full flex flex-col overflow-hidden ${
        isPlaceholder ? "opacity-90" : ""
      }`}
    >
      {/* Bottom-right pixel corner notch */}
      <span
        aria-hidden="true"
        className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-glow/40 group-hover:border-emerald-glow transition-colors z-10 pointer-events-none"
      />

      {/* Preview Screenshot (clickable to open modal) */}
      <button
        type="button"
        onClick={(e) => onOpenDetails(project, e.currentTarget)}
        aria-label={`View details for ${project.title}`}
        className="relative w-full aspect-video bg-obsidian-alt overflow-hidden border-b border-obsidian-line text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-glow shrink-0"
      >
        {!imgFailed ? (
          <img
            src={imgSrc}
            alt={`${project.title} preview screenshot`}
            width="800"
            height="450"
            loading="lazy"
            decoding="async"
            onError={handleImgError}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-obsidian-alt">
            <FiCode className="text-3xl text-emerald-glow/80 mb-2" />
            <span className="font-display text-sm text-bone font-medium">
              {project.title}
            </span>
          </div>
        )}

        {/* Subtle gradient vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-obsidian/20 pointer-events-none"
        />

        {/* Index badge */}
        <span className="absolute top-2.5 left-2.5 bg-obsidian/85 backdrop-blur-sm px-2 py-0.5 border border-emerald-glow/30 text-[9px] font-pixel text-emerald-glow">
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Role badge */}
        <span className="absolute top-2.5 right-2.5 bg-obsidian/85 backdrop-blur-sm px-2 py-0.5 border border-emerald-glow/25 flex items-center gap-1 text-[10px] text-bone font-body font-medium">
          <FiUser className="text-emerald-glow text-[11px] shrink-0" />
          <span>{project.role}</span>
        </span>

        {/* Subtle hover preview indicator */}
        <span className="absolute bottom-2.5 right-2.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-200 bg-obsidian/90 backdrop-blur-sm border border-emerald-glow/50 text-emerald-glow text-[9px] font-pixel px-2 py-0.5 flex items-center gap-1">
          <FiEye size={10} />
          <span>INSPECT</span>
        </span>
      </button>

      {/* Card Body */}
      <div className="p-4 sm:p-[18px] flex-1 flex flex-col">
        <div className="space-y-2.5 flex-1">
          {/* Category pills + Title */}
          <div>
            {project.categories?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-1.5">
                {project.categories.map((cat) => (
                  <span
                    key={cat}
                    className="font-pixel text-[7.5px] uppercase tracking-wider text-diamond/90 bg-diamond/10 border border-diamond/25 px-1.5 py-0.5"
                  >
                    {CATEGORY_LABELS[cat] || cat}
                  </span>
                ))}
              </div>
            )}
            <h3 className="font-display text-base sm:text-[1.06rem] text-bone font-bold leading-snug group-hover:text-emerald-glow transition-colors duration-200">
              {project.title}
            </h3>
          </div>

          {/* Problem Statement */}
          <div>
            <span className="text-[8.5px] font-pixel uppercase tracking-wider text-emerald-glow/85 block mb-0.5">
              PROBLEM
            </span>
            <p className="text-bone-dim text-xs font-body leading-relaxed line-clamp-2">
              {project.problemStatement}
            </p>
          </div>

          {/* Key Result */}
          <div className="p-2.5 bg-obsidian-alt/80 border border-obsidian-line">
            <div className="flex items-center gap-1 text-[8.5px] uppercase font-pixel text-diamond mb-0.5">
              <FiTrendingUp className="text-[11px] shrink-0" />
              <span>KEY IMPACT</span>
            </div>
            <p className="text-bone text-[11.5px] font-body leading-snug line-clamp-2">
              {project.keyResult}
            </p>
          </div>

          {/* Tech Stack Chips */}
          {visibleTech.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {visibleTech.map((t) => (
                <span
                  key={t}
                  className="text-[10.5px] text-emerald-glow/95 bg-emerald-glow/10 border border-emerald-glow/20 px-2 py-0.5 font-body font-medium"
                >
                  {t}
                </span>
              ))}
              {extraTechCount > 0 && (
                <span className="text-[10.5px] text-bone-dim bg-obsidian-alt border border-obsidian-line px-2 py-0.5 font-body">
                  +{extraTechCount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons pinned to bottom for uniform height */}
        <div className="mt-4 pt-3 border-t border-obsidian-line flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => onOpenDetails(project, e.currentTarget)}
            data-cursor-hover
            className="mc-btn project-btn-details w-full flex items-center justify-center gap-1.5 bg-obsidian-alt text-bone hover:text-emerald-glow font-body font-medium px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            <FiEye size={13} className="text-emerald-glow" />
            <span>View Details</span>
          </button>

          <div className="flex items-center gap-2">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                aria-label={`Open live demo for ${project.title}`}
                className="mc-btn project-btn-primary flex-1 flex items-center justify-center gap-1.5 bg-emerald-glow text-obsidian font-semibold px-2.5 py-1.5 text-[11.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <span>Live Demo</span>
                <FiExternalLink size={12} />
              </a>
            ) : (
              <span className="flex-1 py-1.5 text-center text-[11.5px] text-bone-dim/55 border border-dashed border-obsidian-line">
                Demo Coming Soon
              </span>
            )}

            {project.repo ? (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                aria-label={`Open GitHub repository for ${project.title}`}
                className="mc-btn project-btn-secondary flex items-center justify-center gap-1.5 bg-obsidian-alt text-bone hover:text-emerald-glow px-3 py-1.5 text-[11.5px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <FiGithub size={13} />
                <span>GitHub</span>
              </a>
            ) : isPlaceholder ? (
              <span className="py-1.5 px-2.5 text-[11.5px] text-bone-dim/55 border border-dashed border-obsidian-line">
                Repo
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
});

const ProjectDetailsModal = memo(function ProjectDetailsModal({ project, onClose }) {
  const closeBtnRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(project.screenshot);
  const [imgFailed, setImgFailed] = useState(false);

  // Escape key close + body scroll lock + initial focus
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function handleImgError() {
    if (imgSrc && imgSrc.endsWith(".webp")) {
      setImgSrc(imgSrc.replace(".webp", ".svg"));
    } else {
      setImgFailed(true);
    }
  }

  const features = Array.isArray(project.features) ? project.features : [];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`modal-title-${project.id || "project"}`}
      onClick={onClose}
      className="project-modal-backdrop fixed inset-0 z-[220] bg-obsidian/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="project-modal-panel glass pixel-border relative w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-panel my-auto"
      >
        {/* Top Close Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5 bg-obsidian-panel/95 backdrop-blur-md border-b border-obsidian-line">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-pixel text-[9px] uppercase tracking-wider text-emerald-glow">
              PROJECT DETAILS
            </span>
            {project.categories?.map((cat) => (
              <span
                key={cat}
                className="font-pixel text-[8px] uppercase text-diamond/90 bg-diamond/10 border border-diamond/25 px-2 py-0.5"
              >
                {CATEGORY_LABELS[cat] || cat}
              </span>
            ))}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            data-cursor-hover
            aria-label="Close project details modal"
            className="w-8 h-8 shrink-0 flex items-center justify-center bg-obsidian-alt border border-obsidian-line text-bone-dim hover:text-emerald-glow hover:border-emerald-glow/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Preview Screenshot */}
        <div className="relative w-full aspect-video bg-obsidian-alt border-b border-obsidian-line overflow-hidden">
          {!imgFailed ? (
            <img
              src={imgSrc}
              alt={`${project.title} full screenshot`}
              width="1200"
              height="675"
              decoding="async"
              onError={handleImgError}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <FiCode className="text-4xl text-emerald-glow/80 mb-2" />
              <span className="font-display text-base text-bone">
                {project.title}
              </span>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 space-y-6">
          {/* Title & Role */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3
              id={`modal-title-${project.id || "project"}`}
              className="font-display text-xl sm:text-2xl font-bold text-bone leading-tight"
            >
              {project.title}
            </h3>
            <span className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs text-bone bg-emerald-glow/10 border border-emerald-glow/30 px-3 py-1 font-body font-medium shrink-0">
              <FiUser className="text-emerald-glow" size={13} />
              <span>{project.role}</span>
            </span>
          </div>

          {/* Overview */}
          <div>
            <p className="font-pixel text-[9px] uppercase tracking-wider text-emerald-glow mb-2">
              PROJECT OVERVIEW
            </p>
            <p className="text-bone-dim text-sm sm:text-[0.95rem] font-body leading-relaxed">
              {project.problemStatement} {project.keyResult}
            </p>
          </div>

          {/* Key Features (strictly from existing project info) */}
          {features.length > 0 && (
            <div>
              <p className="font-pixel text-[9px] uppercase tracking-wider text-emerald-glow mb-3 flex items-center gap-1.5">
                <FiLayers size={12} />
                <span>KEY FEATURES</span>
              </p>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 p-3 bg-obsidian-alt/80 border border-obsidian-line text-xs sm:text-sm text-bone font-body leading-snug"
                  >
                    <FiCheckCircle
                      size={14}
                      className="text-emerald-glow shrink-0 mt-0.5"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Challenges & Solutions (strictly mapped to existing problemStatement & keyResult) */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 bg-obsidian-alt/70 border border-obsidian-line">
              <p className="font-pixel text-[9px] uppercase tracking-wider text-emerald-glow mb-2 flex items-center gap-1.5">
                <FiAlertCircle size={12} />
                <span>CHALLENGE</span>
              </p>
              <p className="text-bone-dim text-xs sm:text-sm font-body leading-relaxed">
                {project.problemStatement}
              </p>
            </div>
            <div className="p-4 bg-emerald-glow/5 border border-emerald-glow/25">
              <p className="font-pixel text-[9px] uppercase tracking-wider text-diamond mb-2 flex items-center gap-1.5">
                <FiTrendingUp size={12} />
                <span>SOLUTION &amp; OUTCOME</span>
              </p>
              <p className="text-bone text-xs sm:text-sm font-body leading-relaxed">
                {project.keyResult}
              </p>
            </div>
          </div>

          {/* Technologies Used */}
          {project.tech?.length > 0 && (
            <div>
              <p className="font-pixel text-[9px] uppercase tracking-wider text-emerald-glow mb-3">
                TECHNOLOGIES USED
              </p>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="text-xs text-emerald-glow bg-emerald-glow/10 border border-emerald-glow/25 px-3 py-1 font-body font-medium"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Links */}
          <div className="pt-4 border-t border-obsidian-line flex flex-wrap items-center gap-3">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                className="mc-btn project-btn-primary inline-flex items-center justify-center gap-2 bg-emerald-glow text-obsidian font-semibold px-5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <span>Open Live Deployment</span>
                <FiExternalLink size={15} />
              </a>
            ) : (
              <span className="px-4 py-2.5 text-xs text-bone-dim/60 border border-dashed border-obsidian-line">
                Live Deployment Coming Soon
              </span>
            )}

            {project.repo ? (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                className="mc-btn project-btn-secondary inline-flex items-center justify-center gap-2 bg-obsidian-alt text-bone hover:text-emerald-glow font-medium px-5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <FiGithub size={16} />
                <span>GitHub Repository</span>
              </a>
            ) : (
              <span className="px-4 py-2.5 text-xs text-bone-dim/60 border border-dashed border-obsidian-line">
                Repository link not added yet
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
});

export default memo(Projects);
