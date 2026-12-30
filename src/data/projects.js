/**
 * Centralized, data-driven project catalog.
 *
 * To add a new project, append a single object to `rawProjects` below.
 * Both the homepage featured showcase (max 3 featured projects) and the
 * dedicated `/projects` page read directly from this module.
 *
 * Supported fields:
 * - id:               Unique string identifier
 * - title:            Project display name
 * - shortDescription: Concise 1-2 line card summary
 * - problemStatement: Core problem solved (shown in Details modal)
 * - keyResult:        Outcome / impact highlight
 * - features:         Array of key features (shown in Details modal)
 * - screenshot:       Thumbnail path in /public (with automatic .svg fallback)
 * - tech:             Array of technologies / tech stack tags
 * - categories:       Subset of ["fullstack", "frontend", "backend", "ai"]
 * - role:             Your role on the project
 * - repo:             GitHub repository URL (empty string if private/pending)
 * - live:             Live deployment URL (empty string if pending)
 * - featured:         Boolean — eligible for the 3-card homepage showcase
 * - isPlaceholder:    Optional boolean for unfinished template entries
 */

/**
 * Flag to show or hide entries with [ADD ...] placeholders.
 * Keep false in production so unfinished entries never render.
 */
export const showPlaceholders = false;

export const PROJECT_FILTERS = [
  { key: "all", label: "All Projects" },
  { key: "fullstack", label: "Full Stack" },
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend" },
  { key: "ai", label: "AI Applications" },
];

export const CATEGORY_LABELS = {
  fullstack: "Full Stack",
  frontend: "Frontend",
  backend: "Backend",
  ai: "AI",
};

const rawProjects = [
  {
    id: "nexa",
    title: "Nexa AI Voice Assistant",
    shortDescription:
      "Conversational AI voice assistant with real-time speech recognition, JWT auth, and audio visualization.",
    categories: ["fullstack", "backend", "ai"],
    problemStatement:
      "Traditional web applications lack hands-free accessibility and natural conversational voice feedback.",
    role: "Full Stack Developer",
    tech: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS", "GSAP"],
    features: [
      "Real-time speech recognition with conversational AI responses",
      "Hands-free voice accessibility and natural feedback",
      "Secure JWT authentication",
      "Interactive audio visualization",
    ],
    keyResult: showPlaceholders
      ? "Engineered real-time speech recognition with conversational AI responses and secure authentication [ADD REAL RESULT HERE: e.g. tested with 200+ speech queries, sub-1.2s round-trip response]."
      : "Engineered real-time speech recognition with conversational AI responses, secure JWT authentication, and interactive audio visualization.",
    live: "https://nexa-voice-assistant-by-shivam.vercel.app/",
    repo: "https://github.com/Shivam-136",
    screenshot: "/projects/nexa.webp",
    featured: true,
  },
  {
    id: "soundscapes",
    title: "Soundscapes Audio Platform",
    shortDescription:
      "Browser-based ambient audio studio and multi-channel room mixer built on the Web Audio API.",
    categories: ["frontend"],
    problemStatement:
      "Creators and remote workers need a lightweight, responsive audio studio to mix ambient rooms and stream custom audio live.",
    role: "Frontend Engineer",
    tech: ["HTML5", "CSS3", "JavaScript", "Web Audio API"],
    features: [
      "Interactive soundboard and multi-channel room mixer",
      "Zero-dependency low-latency audio playback using Web Audio API",
      "Lightweight, responsive browser-based audio studio",
    ],
    keyResult: showPlaceholders
      ? "Engineered an interactive soundboard and room mixer with zero-dependency low-latency audio playback [ADD REAL RESULT HERE: e.g. sub-50ms playback latency across 12 simultaneous audio tracks]."
      : "Engineered an interactive soundboard and multi-channel room mixer with zero-dependency low-latency audio playback.",
    live: "https://soundscape-landing-page-navy.vercel.app/",
    repo: "https://github.com/Shivam-136/soundscape-landing-page",
    screenshot: "/projects/soundscapes.webp",
    featured: true,
  },
  {
    id: "sketchflow",
    title: "SketchFlow",
    shortDescription:
      "Collaborative digital canvas with smooth freehand drawing tools and real-time WebSocket sync.",
    categories: ["fullstack", "backend"],
    problemStatement:
      "Modern teams and creators need an intuitive digital workspace for real-time visual collaboration, ideation, and flexible freehand drawing.",
    role: "Full Stack Developer",
    tech: ["React", "HTML5 Canvas", "Node.js", "Express", "Tailwind CSS", "WebSockets"],
    features: [
      "Interactive HTML5 Canvas with smooth stroke rendering",
      "Responsive freehand drawing and ideation tools",
      "Real-time visual collaboration powered by WebSockets",
    ],
    keyResult:
      "Engineered an interactive digital canvas with smooth stroke rendering, responsive drawing tools, and real-time collaboration features.",
    live: "https://sketchflow-by-shivam.vercel.app/",
    repo: "",
    screenshot: "/projects/sketchflow.webp",
    featured: true,
  },
  {
    id: "project-four",
    title: "[ADD PROJECT 4 TITLE: e.g., DevTask SaaS / Full Stack MERN App]",
    shortDescription:
      "[ADD SHORT SUMMARY: e.g., Full-stack sprint management workspace with JWT auth.]",
    categories: ["fullstack", "backend"],
    problemStatement:
      "[ADD ONE-LINE PROBLEM STATEMENT: e.g., Developers and teams struggle to manage sprint tasks across distributed workspaces.]",
    role: "Full Stack Developer",
    tech: ["React", "Node.js", "MongoDB", "Express", "Tailwind CSS"],
    features: [],
    keyResult:
      "[ADD REAL RESULT HERE: e.g., Built end-to-end CRUD with JWT auth, reducing task update sync latency by 40%].",
    live: "",
    repo: "https://github.com/Shivam-136",
    screenshot: "/projects/placeholder.webp",
    featured: false,
    isPlaceholder: true,
  },
];

function hasPlaceholder(str) {
  return typeof str === "string" && str.includes("[ADD ");
}

export const projects = showPlaceholders
  ? rawProjects
  : rawProjects.filter(
      (p) =>
        !p.isPlaceholder &&
        !hasPlaceholder(p.title) &&
        !hasPlaceholder(p.problemStatement)
    );

export const featuredProjects = (() => {
  const flagged = projects.filter((p) => p.featured);
  return (flagged.length > 0 ? flagged : projects).slice(0, 3);
})();

export function matchesProjectFilter(project, filterKey) {
  if (filterKey === "all") return true;
  if (Array.isArray(project.categories)) {
    return project.categories.includes(filterKey);
  }
  return false;
}

export function getProjectFilterCounts(list = projects) {
  const counts = {};
  PROJECT_FILTERS.forEach((f) => {
    counts[f.key] = list.filter((p) => matchesProjectFilter(p, f.key)).length;
  });
  return counts;
}
