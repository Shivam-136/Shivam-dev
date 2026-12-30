import { memo } from "react";
import { navLinks, profile } from "../data/profile";
import { FiArrowUp, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { navigateTo } from "../utils/router";

const CURRENT_YEAR = new Date().getFullYear();

function scrollToTop() {
  if (window.lenis) {
    window.lenis.scrollTo(0, { duration: 1.1 });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function Footer({ className = "", currentPath = "/" }) {
  const isProjectsPage = currentPath === "/projects";
  return (
    <footer
      className={`relative border-t border-obsidian-line bg-obsidian pt-12 pb-9 px-5 sm:px-6 overflow-x-clip ${className}`}
    >
      {/* Subtle emerald top edge shimmer */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-glow/45 to-transparent pointer-events-none"
      />

      {/* Subtle bottom emerald gradient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-emerald-glow/[0.08] via-emerald-glow/[0.02] to-transparent pointer-events-none"
      />

      {/* Minimal pixel-inspired corner ticks */}
      <span
        aria-hidden="true"
        className="hidden sm:block absolute top-3 left-4 w-2 h-2 border-t-2 border-l-2 border-emerald-glow/35 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block absolute top-3 right-4 w-2 h-2 border-t-2 border-r-2 border-emerald-glow/35 pointer-events-none"
      />

      <div className="relative z-10 max-w-[1080px] mx-auto">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-7 lg:gap-8 text-center lg:text-left">
          {/* Developer Information */}
          <div className="flex flex-col items-center lg:items-start">
            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                if (isProjectsPage) navigateTo("/");
                else scrollToTop();
              }}
              data-cursor-hover
              className="group inline-flex items-center gap-2 font-display text-xl sm:text-[1.35rem] font-bold tracking-tight text-bone hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded px-1"
            >
              <span
                aria-hidden="true"
                className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.65)] group-hover:bg-diamond transition-colors"
              />
              <span>
                {profile.name}
                <span className="text-emerald-glow">.</span>
              </span>
            </a>
            <p className="text-xs sm:text-[13px] text-bone-dim mt-1.5 font-body leading-relaxed">
              Full Stack Developer &bull; React, Node.js, MongoDB &amp; AI
            </p>
          </div>

          {/* Footer Navigation */}
          <nav aria-label="Footer Navigation">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-6 gap-y-2.5 text-xs sm:text-sm text-bone-dim font-body">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={isProjectsPage && link.href === "#projects" ? "/projects" : `/${link.href}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      if (isProjectsPage && link.href === "#projects") navigateTo("/projects");
                      else navigateTo(link.href);
                    }}
                    data-cursor-hover
                    className="footer-nav-link relative py-1 px-1 hover:text-emerald-glow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social Links & Back to Top */}
          <div className="flex items-center justify-center gap-2.5 sm:gap-3">
            <FooterIconLink
              href={profile.github}
              label="GitHub"
              ariaLabel="Open Shivam Chhanchhan's GitHub profile in a new tab"
              external
            >
              <FiGithub size={17} />
            </FooterIconLink>

            <FooterIconLink
              href={profile.linkedin}
              label="LinkedIn"
              ariaLabel="Open Shivam Chhanchhan's LinkedIn profile in a new tab"
              external
              tone="diamond"
            >
              <FiLinkedin size={17} />
            </FooterIconLink>

            <FooterIconLink
              href={`mailto:${profile.email}`}
              label="Email"
              ariaLabel={`Send an email to ${profile.email}`}
            >
              <FiMail size={17} />
            </FooterIconLink>

            <span
              aria-hidden="true"
              className="w-[1px] h-6 bg-obsidian-line mx-1"
            />

            <button
              type="button"
              onClick={scrollToTop}
              data-cursor-hover
              aria-label="Scroll back to top"
              title="Back to top"
              className="footer-icon-btn footer-back-top group relative w-10 h-10 flex items-center justify-center bg-emerald-glow/10 border border-emerald-glow/35 text-emerald-glow hover:text-obsidian hover:bg-emerald-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            >
              <FiArrowUp
                size={17}
                className="transition-transform duration-200 group-hover:-translate-y-0.5"
              />
              <span
                aria-hidden="true"
                className="footer-tooltip"
              >
                Back to top
              </span>
            </button>
          </div>
        </div>

        {/* Separator & Copyright */}
        <div className="relative mt-9 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left text-xs text-bone-dim/70 font-body">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-obsidian-line to-transparent pointer-events-none"
          />
          <p>
            &copy; {CURRENT_YEAR} {profile.name}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-2 text-bone-dim/75">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 bg-emerald-glow/75"
            />
            <span>Built with React, Vite &amp; Tailwind CSS.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterIconLink({
  href,
  label,
  ariaLabel,
  external = false,
  tone = "emerald",
  children,
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      data-cursor-hover
      aria-label={ariaLabel}
      title={label}
      className={`footer-icon-btn group relative w-10 h-10 flex items-center justify-center bg-obsidian-alt border border-obsidian-line text-bone-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${
        tone === "diamond"
          ? "footer-icon-diamond hover:text-diamond focus-visible:ring-diamond"
          : "hover:text-emerald-glow focus-visible:ring-emerald-glow"
      }`}
    >
      <span className="transition-transform duration-200 group-hover:scale-110">
        {children}
      </span>
      <span aria-hidden="true" className="footer-tooltip">
        {label}
      </span>
    </a>
  );
}

export default memo(Footer);
