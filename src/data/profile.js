import { SITE_CONFIG } from "../config/site";

/**
 * Flag to show or hide cards/sections with [ADD ...] placeholders.
 * Set to false for production deployments so nothing unfinished renders.
 * Set to true when you want to view placeholder reminders while editing.
 */
export const showPlaceholders = false;

// Check if resume.pdf is available for download
export const resumeAvailable = true;

const rawProfile = {
  name: SITE_CONFIG.name,
  role: SITE_CONFIG.role,
  tagline:
    "I build high-performance, full-stack web applications and AI-powered tools for modern startups and teams.",
  aboutLines: [
    "I'm a Full Stack Developer focused on MERN stack development, building fast, maintainable web applications with React.js, Next.js, Node.js, and Express.js.",
    "On the backend, I design clean REST APIs, model MongoDB databases, and implement secure authentication and authorization workflows — from JWT sessions to protected routes.",
    "I also work on AI application integration to turn conversational and voice models into practical products, backed by consistent practice in Java and Data Structures & Algorithms.",
  ],
  photoUrl: "/avatar-placeholder.webp", // Replace with /photo.jpg or your headshot
  github: SITE_CONFIG.github,
  githubUsername: SITE_CONFIG.githubUsername,
  email: SITE_CONFIG.email,
  linkedin: SITE_CONFIG.linkedin,
  instagram: SITE_CONFIG.instagram,
  resumeUrl: SITE_CONFIG.resumeUrl,
};

const rawProjects = [
  {
    id: "nexa",
    title: "Nexa AI Voice Assistant",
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
    isPlaceholder: true,
  },
];

export const skillCategories = [
  {
    title: "Frontend",
    categoryKey: "frontend",
    skills: [
      "React",
      "Next.js",
      "JavaScript (ES6+)",
      "TypeScript",
      "Tailwind CSS",
      "Redux Toolkit",
      "Context API",
      "HTML5",
      "CSS3",
      "GSAP",
      "Vite",
    ],
  },
  {
    title: "Backend",
    categoryKey: "backend",
    skills: [
      "Node.js",
      "Express.js",
      "RESTful APIs",
      "JWT Authentication",
      "OAuth 2.0 / Google Auth",
      "Protected Routes & RBAC",
      "CRUD Architecture",
    ],
  },
  {
    title: "Database",
    categoryKey: "database",
    skills: [
      "MongoDB",
      "Mongoose ODM",
      "Database Schema Design",
      "Query Optimization",
      "Data Indexing",
    ],
  },
  {
    title: "Tools / DevOps",
    categoryKey: "tools",
    skills: [
      "Git",
      "GitHub",
      "Vercel",
      "Postman",
      "VS Code",
      "npm",
      "Figma",
      "Performance Tuning",
    ],
  },
  {
    title: "AI & Voice",
    categoryKey: "ai",
    skills: [
      "Speech Recognition API",
      "Text-to-Speech (TTS)",
      "LLM / Conversational AI",
      "Prompt Engineering",
      "AI Interface Design",
      "Java",
      "Data Structures & Algorithms",
    ],
  },
];

export const allSkillsList = skillCategories.flatMap((c) => c.skills);

const rawExperienceEducation = [
  {
    id: "throne8-intern",
    period: "", // Set actual joining date & status, e.g. "Oct 2026 — Present"
    type: "Internship",
    title: "Full Stack Developer Intern",
    subtitle: "Throne8",
    details:
      "Working on end-to-end web application features across backend APIs, authentication, database integration, and frontend development.",
    highlights: [
      "Backend REST API development",
      "Authentication and authorization",
      "Database integration",
      "API debugging and testing",
      "React and Node.js development",
    ],
  },
  {
    id: "independent-dev",
    period: "2024 — Present",
    type: "Independent Experience",
    title: "Full Stack & AI Application Development",
    subtitle: "Independent & Open Source Development",
    details:
      "Architected full-stack applications with React, Node.js, Express, and MongoDB. Built and deployed Nexa AI Voice Assistant integrating speech recognition, text-to-speech, and responsive interfaces to Vercel.",
    highlights: [
      "Full MERN stack implementation with secure authentication",
      "Real-time voice & speech recognition integration",
      "Production-ready deployment & performance tuning",
    ],
  },
  {
    id: "backend-milestone",
    period: "2023 — 2024",
    type: "Learning & Projects",
    title: "Backend Engineering & API Design",
    subtitle: "Node.js, Express, MongoDB & Authentication Systems",
    details:
      "Deep-dived into backend architecture, building RESTful APIs, implementing JWT auth, Google OAuth 2.0, role-based access control, and structured database schemas.",
    highlights: [
      "Designed CRUD endpoints and relational document schemas",
      "Secure credential handling and protected route middleware",
      "API testing and documentation with Postman",
    ],
  },
  {
    id: "education-oist",
    period: "2024 — 2028",
    type: "Education",
    title: "B.Tech — Computer Science and Business Systems (CSBS)",
    subtitle: "Oriental Institute of Science and Technology, Bhopal",
    details:
      "Undergraduate degree program integrating core computer science engineering with software development and business systems fundamentals.",
    highlights: [
      "Specialization in Computer Science and Business Systems (CSBS)",
      "Focus on full-stack web engineering, databases, and core CS fundamentals",
    ],
  },
];

export const stats = [
  { value: 20, suffix: "+", label: "Technologies" },
  { value: 15, suffix: "+", label: "Projects" },
  { value: 1000, suffix: "+", label: "Coding Hours" },
  { value: 2, suffix: "+ yrs", label: "Experience & Learning" },
];

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

function hasPlaceholder(str) {
  return typeof str === "string" && str.includes("[ADD ");
}

// Exported filtered data honoring showPlaceholders
export const profile = rawProfile;

export const projects = showPlaceholders
  ? rawProjects
  : rawProjects.filter(
      (p) => !p.isPlaceholder && !hasPlaceholder(p.title) && !hasPlaceholder(p.problemStatement)
    );

export const experienceEducation = showPlaceholders
  ? rawExperienceEducation
  : rawExperienceEducation.filter(
      (e) => !e.isPlaceholder && !hasPlaceholder(e.title) && !hasPlaceholder(e.period)
    );