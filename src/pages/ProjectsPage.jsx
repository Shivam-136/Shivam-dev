import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { FiArrowLeft, FiSearch, FiX } from "react-icons/fi";
import {
  PROJECT_FILTERS,
  getProjectFilterCounts,
  matchesProjectFilter,
  projects,
} from "../data/projects";
import { navigateTo } from "../utils/router";
import ProjectCard from "../components/ProjectCard";
import ProjectDetailsModal from "../components/ProjectDetailsModal";

function ProjectsPage() {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const hasMountedRef = useRef(false);
  const triggerBtnRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const filterCounts = useMemo(() => getProjectFilterCounts(projects), []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (!matchesProjectFilter(project, activeFilter)) return false;
      if (!normalizedQuery) return true;
      return (project.title || "").toLowerCase().includes(normalizedQuery);
    });
  }, [activeFilter, normalizedQuery]);

  // Subtle mount entrance animation (respects prefers-reduced-motion)
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".projects-page-reveal", {
        y: 14,
        duration: 0.42,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Smooth card entrance when filtering or searching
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
      { opacity: 0.35, y: 12, scale: 0.99 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.24,
        stagger: 0.035,
        ease: "power2.out",
        clearProps: "transform",
      }
    );

    return () => tween.kill();
  }, [activeFilter, normalizedQuery]);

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

  const handleBackHome = useCallback((e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateTo("/");
  }, []);

  const clearControls = useCallback(() => {
    setActiveFilter("all");
    setSearchQuery("");
  }, []);

  const hasActiveFilters = activeFilter !== "all" || normalizedQuery.length > 0;

  return (
    <section
      ref={pageRef}
      className="relative min-h-[100svh] pt-28 pb-20 sm:pt-32 sm:pb-24 px-5 sm:px-6 bg-obsidian/90 overflow-hidden"
    >
      {/* Subtle pixel grid accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-80 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(52,211,153,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.08) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage: "linear-gradient(to bottom, #000 15%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 15%, transparent 100%)",
        }}
      />

      {/* Subtle emerald ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 48% 36% at 84% 12%, rgba(52,211,153,0.1) 0%, transparent 72%), radial-gradient(ellipse 40% 34% at 14% 70%, rgba(94,234,212,0.06) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-[1140px] mx-auto">
        {/* Back link */}
        <div className="projects-page-reveal mb-6">
          <a
            href="/"
            onClick={handleBackHome}
            data-cursor-hover
            className="group inline-flex items-center gap-2 text-xs sm:text-sm font-body text-bone-dim hover:text-emerald-glow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded px-1 py-0.5"
          >
            <FiArrowLeft className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Back to Portfolio</span>
          </a>
        </div>

        {/* Page Heading */}
        <div className="projects-page-reveal flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="eyebrow">PROJECT ARCHIVE</p>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-transparent bg-clip-text bg-gradient-to-b from-white via-bone to-emerald-glow/85 leading-[1.1] tracking-[-0.025em]">
              All Projects
            </h1>
            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-14 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
              <span className="w-2 h-[3px] bg-emerald-glow/60" />
              <span className="w-1 h-[3px] bg-emerald-glow/35" />
            </div>
            <p className="mt-3 text-bone-dim text-xs sm:text-sm font-body max-w-xl leading-relaxed">
              Browse every full-stack build, frontend experiment, backend architecture, and AI application. Search by project name or filter by category.
            </p>
          </div>

          <div className="self-start md:self-auto glass pixel-border px-3.5 py-2 inline-flex items-center gap-2 shrink-0">
            <span className="w-1.5 h-1.5 bg-emerald-glow" aria-hidden="true" />
            <span className="text-[11px] font-body text-bone-dim">
              Showing{" "}
              <span className="text-emerald-glow font-semibold tabular-nums">
                {filteredProjects.length}
              </span>{" "}
              of{" "}
              <span className="text-bone font-semibold tabular-nums">
                {projects.length}
              </span>
            </span>
          </div>
        </div>

        {/* Search & Category Filter Toolbar */}
        <div className="projects-page-reveal glass pixel-border p-4 sm:p-5 mb-7 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <FiSearch
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-glow/80 text-sm pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search projects by name"
              placeholder="Search projects by name..."
              className="contact-input w-full bg-obsidian-alt/90 border border-obsidian-line pl-10 pr-10 py-2.5 text-sm text-bone font-body placeholder:text-bone-dim/50 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-bone-dim hover:text-emerald-glow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
              >
                <FiX size={15} />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter all projects by category"
              className="flex flex-wrap items-center gap-2"
            >
              {PROJECT_FILTERS.map((filter) => {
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
                        : "bg-obsidian-alt text-bone-dim hover:text-bone border border-obsidian-line hover:border-emerald-glow/50"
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

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearControls}
                className="text-xs font-body text-emerald-glow hover:text-diamond underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded px-1"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Responsive Grid: 1 col mobile / 2 col tablet / 3 col desktop */}
        {filteredProjects.length > 0 ? (
          <div
            ref={gridRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
          >
            {filteredProjects.map((project, i) => (
              <ProjectCard
                key={project.id || project.title}
                project={project}
                index={i}
                onOpenDetails={openDetails}
                priority={i < 3}
              />
            ))}
          </div>
        ) : (
          <div className="glass pixel-border p-10 sm:p-12 text-center">
            <p className="eyebrow mb-3 text-emerald-glow">NO MATCHES</p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-bone mb-2">
              No projects found
            </h2>
            <p className="text-xs sm:text-sm text-bone-dim font-body max-w-md mx-auto mb-6 leading-relaxed">
              {normalizedQuery
                ? `No projects match "${searchQuery.trim()}" in this category. Try another search term or clear your filters.`
                : "There are no projects in this category yet."}
            </p>
            <button
              type="button"
              onClick={clearControls}
              data-cursor-hover
              className="mc-btn bg-emerald-glow text-obsidian font-semibold px-5 py-2.5 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
            >
              Show All Projects
            </button>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedProject && (
        <ProjectDetailsModal project={selectedProject} onClose={closeDetails} />
      )}
    </section>
  );
}

export default memo(ProjectsPage);
