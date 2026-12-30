import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CATEGORY_LABELS } from "../data/projects";
import {
  FiExternalLink,
  FiGithub,
  FiUser,
  FiTrendingUp,
  FiEye,
  FiCode,
} from "react-icons/fi";

const ProjectCard = memo(function ProjectCard({
  project,
  index,
  onOpenDetails,
  priority = false,
}) {
  const cardRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(project.screenshot);
  const [imgFailed, setImgFailed] = useState(false);

  // Sync screenshot if the project object changes
  useEffect(() => {
    setImgSrc(project.screenshot);
    setImgFailed(false);
  }, [project.screenshot]);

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
      rotY(x * 4.5);
      rotX(-y * 4.5);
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
  const techList = Array.isArray(project.tech) ? project.tech : [];
  const visibleTech = techList.slice(0, 3);
  const extraTechCount = Math.max(0, techList.length - visibleTech.length);
  const summary = project.shortDescription || project.problemStatement;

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

      {/* Preview Thumbnail (native 16:9 ratio avoids cropping & CLS) */}
      <button
        type="button"
        onClick={(e) => onOpenDetails(project, e.currentTarget)}
        aria-label={`View details for ${project.title}`}
        className="relative w-full aspect-[16/9] bg-obsidian-alt overflow-hidden border-b border-obsidian-line text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-glow shrink-0"
      >
        {!imgFailed ? (
          <img
            src={imgSrc}
            alt={`${project.title} preview screenshot`}
            width="800"
            height="450"
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={handleImgError}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-obsidian-alt">
            <FiCode className="text-2xl text-emerald-glow/80 mb-1.5" />
            <span className="font-display text-xs text-bone font-medium">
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
        <span className="absolute top-2 left-2 bg-obsidian/85 backdrop-blur-sm px-1.5 py-0.5 border border-emerald-glow/30 text-[8.5px] font-pixel text-emerald-glow">
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Role badge */}
        <span className="absolute top-2 right-2 bg-obsidian/85 backdrop-blur-sm px-2 py-0.5 border border-emerald-glow/25 flex items-center gap-1 text-[10px] text-bone font-body font-medium">
          <FiUser className="text-emerald-glow text-[10px] shrink-0" />
          <span>{project.role}</span>
        </span>

        {/* Subtle hover preview indicator */}
        <span className="absolute bottom-2 right-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-200 bg-obsidian/90 backdrop-blur-sm border border-emerald-glow/50 text-emerald-glow text-[8.5px] font-pixel px-2 py-0.5 flex items-center gap-1">
          <FiEye size={10} />
          <span>INSPECT</span>
        </span>
      </button>

      {/* Compact Card Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
        <div className="space-y-2 flex-1">
          {/* Categories + Title */}
          <div>
            {project.categories?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-1.5">
                {project.categories.map((cat) => (
                  <span
                    key={cat}
                    className="font-pixel text-[7px] uppercase tracking-wider text-diamond/90 bg-diamond/10 border border-diamond/25 px-1.5 py-0.5"
                  >
                    {CATEGORY_LABELS[cat] || cat}
                  </span>
                ))}
              </div>
            )}
            <h3 className="font-display text-[0.98rem] sm:text-[1.02rem] text-bone font-bold leading-snug line-clamp-1 group-hover:text-emerald-glow transition-colors duration-200">
              {project.title}
            </h3>
          </div>

          {/* Concise Description */}
          <p className="text-bone-dim text-xs font-body leading-relaxed line-clamp-2">
            {summary}
          </p>

          {/* Compact Key Impact Strip */}
          {project.keyResult && (
            <div className="px-2.5 py-1.5 bg-obsidian-alt/80 border border-obsidian-line flex items-center gap-1.5 min-w-0">
              <FiTrendingUp className="text-diamond text-[11px] shrink-0" />
              <p className="text-bone/90 text-[11px] font-body leading-tight truncate">
                {project.keyResult}
              </p>
            </div>
          )}

          {/* Compact Tech Stack Row */}
          {visibleTech.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {visibleTech.map((t) => (
                <span
                  key={t}
                  className="text-[10px] text-emerald-glow/95 bg-emerald-glow/10 border border-emerald-glow/20 px-1.5 py-0.5 font-body font-medium leading-tight"
                >
                  {t}
                </span>
              ))}
              {extraTechCount > 0 && (
                <span className="text-[10px] text-bone-dim bg-obsidian-alt border border-obsidian-line px-1.5 py-0.5 font-body leading-tight">
                  +{extraTechCount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons pinned to bottom for uniform height */}
        <div className="mt-3 pt-2.5 border-t border-obsidian-line flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => onOpenDetails(project, e.currentTarget)}
            data-cursor-hover
            className="mc-btn project-btn-details w-full flex items-center justify-center gap-1.5 bg-obsidian-alt text-bone hover:text-emerald-glow font-body font-medium px-3 py-1.5 text-[11.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            <FiEye size={12} className="text-emerald-glow" />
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
                className="mc-btn project-btn-primary flex-1 flex items-center justify-center gap-1.5 bg-emerald-glow text-obsidian font-semibold px-2.5 py-1.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <span>Live Demo</span>
                <FiExternalLink size={11} />
              </a>
            ) : (
              <span className="flex-1 py-1.5 text-center text-[11px] text-bone-dim/55 border border-dashed border-obsidian-line">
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
                className="mc-btn project-btn-secondary flex items-center justify-center gap-1.5 bg-obsidian-alt text-bone hover:text-emerald-glow px-2.5 py-1.5 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <FiGithub size={12} />
                <span>GitHub</span>
              </a>
            ) : isPlaceholder ? (
              <span className="py-1.5 px-2.5 text-[11px] text-bone-dim/55 border border-dashed border-obsidian-line">
                Repo
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
});

export default ProjectCard;
