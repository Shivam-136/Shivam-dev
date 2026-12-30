import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowRight } from "react-icons/fi";
import {
  PROJECT_FILTERS,
  featuredProjects,
  getProjectFilterCounts,
  matchesProjectFilter,
  projects,
} from "../data/projects";
import { navigateTo } from "../utils/router";
import ProjectCard from "./ProjectCard";
import ProjectDetailsModal from "./ProjectDetailsModal";

gsap.registerPlugin(ScrollTrigger);

const HOMEPAGE_LIMIT = 3;

function Projects() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const hasMountedRef = useRef(false);
  const triggerBtnRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState(null);

  const filterCounts = useMemo(() => getProjectFilterCounts(projects), []);

  // Show strictly the top 3 featured projects for "all"; when filtering by
  // category, prioritize featured projects and cap at 3 on the homepage.
  const visibleProjects = useMemo(() => {
    if (activeFilter === "all") {
      return featuredProjects.slice(0, HOMEPAGE_LIMIT);
    }
    return projects
      .filter((p) => matchesProjectFilter(p, activeFilter))
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
      .slice(0, HOMEPAGE_LIMIT);
  }, [activeFilter]);

  const totalMatching = filterCounts[activeFilter] || 0;

  // Scroll reveal animation for header, filter pills, and initial grid
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".projects-reveal", {
        opacity: 0,
        y: 20,
        duration: 0.55,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".project-card-item", {
        opacity: 0,
        y: 22,
        duration: 0.5,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".projects-grid",
          start: "top 86%",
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
      { opacity: 0, y: 14, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.3,
        stagger: 0.05,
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

  const handleViewAll = useCallback((e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateTo("/projects");
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative scroll-mt-16 py-12 sm:py-16 px-5 sm:px-6 bg-obsidian/90 border-t border-obsidian-line/40 overflow-hidden"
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

      <div className="relative z-10 max-w-[1060px] mx-auto">
        {/* Compact Section Header with prominent View All Projects CTA */}
        <div className="projects-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4 sm:mb-5">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="eyebrow">FEATURED PROJECTS</p>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.05rem] font-bold text-bone leading-[1.15] tracking-[-0.025em]">
              Selected Engineering Work
            </h2>
            <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-12 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
              <span className="w-2 h-[3px] bg-emerald-glow/60" />
              <span className="w-1 h-[3px] bg-emerald-glow/35" />
            </div>
          </div>

          <a
            href="/projects"
            onClick={handleViewAll}
            data-cursor-hover
            className="mc-btn project-btn-primary group self-start sm:self-auto shrink-0 inline-flex items-center gap-2 bg-emerald-glow text-obsidian font-body font-semibold px-4 py-2 text-xs sm:text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            <span>View All Projects</span>
            <FiArrowRight className="text-sm transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* Category Filter Bar */}
        <div className="projects-reveal flex flex-wrap items-center justify-between gap-3 mb-5">
          <div
            role="tablist"
            aria-label="Filter featured projects by category"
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

          {totalMatching > visibleProjects.length && (
            <a
              href="/projects"
              onClick={handleViewAll}
              className="text-xs font-body text-bone-dim hover:text-emerald-glow transition-colors"
            >
              Showing {visibleProjects.length} of {totalMatching}
            </a>
          )}
        </div>

        {/* Compact 3-Column Featured Project Grid */}
        {visibleProjects.length > 0 ? (
          <div
            ref={gridRef}
            className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch"
          >
            {visibleProjects.map((project, i) => (
              <ProjectCard
                key={project.id || project.title}
                project={project}
                index={i}
                onOpenDetails={openDetails}
              />
            ))}
          </div>
        ) : (
          <div className="glass pixel-border p-8 text-center">
            <p className="font-display text-base text-bone mb-2">
              No projects match this filter yet.
            </p>
            <p className="text-xs sm:text-sm text-bone-dim font-body mb-4">
              Switch back to view featured engineering work.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              data-cursor-hover
              className="mc-btn bg-emerald-glow text-obsidian font-semibold px-4 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
            >
              Show Featured Projects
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

export default memo(Projects);
