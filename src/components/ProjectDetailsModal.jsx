import { memo, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CATEGORY_LABELS } from "../data/projects";
import {
  FiExternalLink,
  FiGithub,
  FiUser,
  FiTrendingUp,
  FiX,
  FiCheckCircle,
  FiLayers,
  FiAlertCircle,
  FiCode,
} from "react-icons/fi";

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

          {/* Key Features */}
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

          {/* Challenges & Solutions */}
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

export default ProjectDetailsModal;
