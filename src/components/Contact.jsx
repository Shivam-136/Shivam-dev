import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, resumeAvailable } from "../data/profile";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import {
  FiSend,
  FiDownload,
  FiExternalLink,
  FiCopy,
  FiCheck,
  FiRefreshCw,
  FiLoader,
  FiAlertCircle,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";
import { downloadResume } from "../utils/downloadResume";

gsap.registerPlugin(ScrollTrigger);

// Browser-safe public EmailJS identifiers read strictly from Vite env variables.
// Never place private keys or SMTP credentials in frontend code.
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "";

const EMAILJS_CONFIGURED = Boolean(
  EMAILJS_SERVICE_ID &&
    EMAILJS_TEMPLATE_ID &&
    EMAILJS_PUBLIC_KEY &&
    !EMAILJS_SERVICE_ID.startsWith("YOUR_") &&
    !EMAILJS_TEMPLATE_ID.startsWith("YOUR_") &&
    !EMAILJS_PUBLIC_KEY.startsWith("YOUR_")
);

const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "", // honeypot field for basic spam filtering
};

function validateForm(values) {
  const next = {};
  if (values.name.trim().length < 2) {
    next.name = "Please enter your name (at least 2 characters).";
  }
  if (!values.email.trim()) {
    next.email = "Please enter your email address.";
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    next.email = "Please enter a valid email address.";
  }
  if (values.subject.trim().length < 3) {
    next.subject = "Please enter a subject (at least 3 characters).";
  }
  const msgLen = values.message.trim().length;
  if (msgLen === 0) {
    next.message = "Please enter a message.";
  } else if (msgLen < MIN_MESSAGE_LENGTH) {
    next.message = `Message must be at least ${MIN_MESSAGE_LENGTH} characters long.`;
  } else if (values.message.length > MAX_MESSAGE_LENGTH) {
    next.message = `Message must not exceed ${MAX_MESSAGE_LENGTH} characters.`;
  }
  return next;
}

function Contact() {
  const sectionRef = useRef(null);
  const submittingRef = useRef(false);
  const copyTimerRef = useRef(null);
  const [inView, setInView] = useState(false);

  // Pause decorative ping & float animations when Contact is off-screen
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

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error | unconfigured
  const [copied, setCopied] = useState(false);

  // Scoped vertical scroll reveal (respects prefers-reduced-motion)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current);
  }, []);

  function updateField(name, value) {
    const updated = { ...form, [name]: value };
    setForm(updated);
    if (touched[name] || errors[name]) {
      const nextErrors = validateForm(updated);
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }));
    }
    if (status === "error" || status === "unconfigured") {
      setStatus("idle");
    }
  }

  function handleBlur(name) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const nextErrors = validateForm(form);
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }));
  }

  async function handleCopyEmail() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        const input = document.createElement("textarea");
        input.value = profile.email;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function buildMailtoHref() {
    const subject = encodeURIComponent(form.subject.trim() || "Portfolio Inquiry");
    const body = encodeURIComponent(
      `${form.message.trim()}\n\n---\nFrom: ${form.name.trim()}\nEmail: ${form.email.trim()}`
    );
    return `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  async function submitMessage() {
    if (submittingRef.current) return;

    // Honeypot check: ignore automated spam bots silently
    if (form.website.trim().length > 0) {
      return;
    }

    const nextErrors = validateForm(form);
    setTouched({ name: true, email: true, subject: true, message: true });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Never simulate a successful submission when EmailJS is unconfigured
    if (!EMAILJS_CONFIGURED) {
      setStatus("unconfigured");
      return;
    }

    submittingRef.current = true;
    setStatus("sending");

    try {
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name.trim(),
          from_email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setStatus("success");
      setForm(initialForm);
      setTouched({});
      setErrors({});
    } catch {
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitMessage();
  }

  const msgLen = form.message.length;
  const trimmedMsgLen = form.message.trim().length;
  const msgCounterTone =
    msgLen >= MAX_MESSAGE_LENGTH - 50
      ? "text-redstone"
      : trimmedMsgLen >= MIN_MESSAGE_LENGTH
      ? "text-emerald-glow"
      : "text-bone-dim";

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-inview={inView ? "true" : "false"}
      className="relative py-16 sm:py-20 px-5 sm:px-6 bg-obsidian-panel/60 border-t border-obsidian-line/40 overflow-hidden"
    >
      {/* Subtle emerald radial background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 48% 36% at 15% 32%, rgba(52,211,153,0.09) 0%, transparent 72%), radial-gradient(ellipse 40% 34% at 88% 72%, rgba(94,234,212,0.06) 0%, transparent 72%)",
        }}
      />

      {/* Subtle floating pixel accent */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute top-20 right-[4%] pointer-events-none opacity-55"
      >
        <div
          className="w-5 h-5 border-2 border-emerald-glow/40 bg-emerald-glow/10 animate-float"
          style={{ boxShadow: "0 0 0 2px #000, 0 0 16px rgba(52,211,153,0.18)" }}
        />
      </div>

      <div className="relative z-10 max-w-[1020px] mx-auto">
        {/* Section Header */}
        <div className="contact-reveal mb-8 sm:mb-10">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 bg-emerald-glow shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="eyebrow">CONTACT</p>
            </div>
            <span className="inline-flex items-center gap-2 text-[11px] font-body font-medium text-emerald-glow border border-emerald-glow/30 bg-emerald-glow/10 rounded-full px-3 py-0.5 shadow-[0_0_16px_-6px_rgba(52,211,153,0.45)]">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-glow opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-glow" />
              </span>
              Open for opportunities
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-bone leading-[1.15] tracking-[-0.025em]">
            Let&apos;s Build Something Impactful
          </h2>
          <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
            <span className="w-12 h-[3px] bg-gradient-to-r from-emerald-glow to-diamond" />
            <span className="w-2 h-[3px] bg-emerald-glow/60" />
            <span className="w-1 h-[3px] bg-emerald-glow/35" />
          </div>
          <p className="text-bone-dim mt-3.5 font-body max-w-xl text-xs sm:text-sm leading-relaxed">
            Have a project in mind, looking for a full stack engineer, or want to connect? Send a message via the form or reach out directly below.
          </p>
        </div>

        {/* Two-Column Equal-Height Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel: Direct Contact Channels */}
          <div className="contact-reveal lg:col-span-5 flex flex-col">
            <div className="glass pixel-border relative p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
              <span
                aria-hidden="true"
                className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-glow/45 pointer-events-none"
              />

              <div className="space-y-3.5">
                <div className="pb-3 border-b border-obsidian-line">
                  <h3 className="font-display text-base sm:text-lg font-bold text-bone">
                    Direct Contact Channels
                  </h3>
                  <p className="text-xs text-bone-dim font-body mt-0.5">
                    Prefer a quick hello? Reach me straight on any channel.
                  </p>
                </div>

                {/* Email with Copy button */}
                <div className="contact-channel bg-obsidian-alt/80 border border-obsidian-line p-3 flex items-center gap-3">
                  <a
                    href={`mailto:${profile.email}`}
                    data-cursor-hover
                    aria-label={`Send an email to ${profile.email}`}
                    className="flex items-center gap-3 min-w-0 flex-1 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow rounded"
                  >
                    <span className="w-10 h-10 shrink-0 bg-emerald-glow/10 border border-emerald-glow/30 flex items-center justify-center text-emerald-glow group-hover:bg-emerald-glow/15 group-hover:border-emerald-glow/60 transition-colors">
                      <MdEmail size={19} />
                    </span>
                    <span className="min-w-0 block">
                      <span className="text-[9px] uppercase font-pixel text-bone-dim block mb-0.5">
                        Email
                      </span>
                      <span className="text-xs sm:text-[13px] text-bone font-body font-medium truncate block group-hover:text-emerald-glow transition-colors">
                        {profile.email}
                      </span>
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    data-cursor-hover
                    aria-label={copied ? "Email copied to clipboard" : "Copy email address"}
                    title={copied ? "Copied!" : "Copy email"}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-2 border text-[11px] font-body font-medium transition-[color,background-color,border-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow ${
                      copied
                        ? "bg-emerald-glow/15 border-emerald-glow/60 text-emerald-glow"
                        : "bg-obsidian border-obsidian-line text-bone-dim hover:text-emerald-glow hover:border-emerald-glow/50"
                    }`}
                  >
                    {copied ? <FiCheck size={13} /> : <FiCopy size={13} />}
                    <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                {/* Accessible live status announcement for copy */}
                <span className="sr-only" aria-live="polite">
                  {copied ? "Email address copied to clipboard." : ""}
                </span>

                {/* LinkedIn */}
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-hover
                  aria-label="Open LinkedIn profile in a new tab"
                  className="contact-channel contact-channel-diamond flex items-center justify-between gap-3 p-3 bg-obsidian-alt/80 border border-obsidian-line group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-diamond"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 shrink-0 bg-diamond/10 border border-diamond/30 flex items-center justify-center text-diamond group-hover:bg-diamond/15 group-hover:border-diamond/60 transition-colors">
                      <FaLinkedin size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[9px] uppercase font-pixel text-bone-dim block mb-0.5">
                        LinkedIn
                      </span>
                      <span className="text-xs sm:text-[13px] text-bone font-body font-medium truncate block group-hover:text-diamond transition-colors">
                        linkedin.com/in/shivam-chhanchhan
                      </span>
                    </div>
                  </div>
                  <FiExternalLink
                    size={14}
                    className="shrink-0 text-bone-dim group-hover:text-diamond transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>

                {/* GitHub */}
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-hover
                  aria-label="Open GitHub profile in a new tab"
                  className="contact-channel flex items-center justify-between gap-3 p-3 bg-obsidian-alt/80 border border-obsidian-line group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 shrink-0 bg-bone/10 border border-bone/25 flex items-center justify-center text-bone group-hover:text-emerald-glow group-hover:border-emerald-glow/55 transition-colors">
                      <FaGithub size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[9px] uppercase font-pixel text-bone-dim block mb-0.5">
                        GitHub
                      </span>
                      <span className="text-xs sm:text-[13px] text-bone font-body font-medium truncate block group-hover:text-emerald-glow transition-colors">
                        github.com/Shivam-136
                      </span>
                    </div>
                  </div>
                  <FiExternalLink
                    size={14}
                    className="shrink-0 text-bone-dim group-hover:text-emerald-glow transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>

              {/* Download Resume CTA */}
              {resumeAvailable && (
                <div className="pt-4 border-t border-obsidian-line">
                  <button
                    type="button"
                    onClick={() =>
                      downloadResume(
                        profile.resumeUrl,
                        "Shivam_Chhanchhan_Full_Stack_Developer_Resume.pdf"
                      )
                    }
                    data-cursor-hover
                    className="mc-btn contact-btn-secondary w-full flex items-center justify-center gap-2 bg-obsidian-alt text-emerald-glow font-body font-semibold py-2.5 px-4 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                  >
                    <FiDownload size={15} />
                    <span>Download Resume (PDF)</span>
                  </button>
                  <div className="mt-2 text-center">
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-bone-dim hover:text-emerald-glow underline underline-offset-2 transition-colors"
                    >
                      Open resume in new tab
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Contact Form */}
          <div className="contact-reveal lg:col-span-7 flex flex-col">
            <form
              onSubmit={handleSubmit}
              className="glass pixel-border relative p-5 sm:p-6 flex flex-col justify-between gap-4 h-full"
              noValidate
            >
              <span
                aria-hidden="true"
                className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-emerald-glow/45 pointer-events-none"
              />

              {/* Hidden honeypot input for basic spam protection */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field
                    id="contact-name"
                    name="name"
                    label="Your Name"
                    autoComplete="name"
                    placeholder="e.g. Alex Smith"
                    value={form.name}
                    error={errors.name}
                    onChange={(v) => updateField("name", v)}
                    onBlur={() => handleBlur("name")}
                  />
                  <Field
                    id="contact-email"
                    name="email"
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    placeholder="alex@company.com"
                    value={form.email}
                    error={errors.email}
                    onChange={(v) => updateField("email", v)}
                    onBlur={() => handleBlur("email")}
                  />
                </div>

                <Field
                  id="contact-subject"
                  name="subject"
                  label="Subject"
                  placeholder="Project inquiry / Full-stack opportunity"
                  value={form.subject}
                  error={errors.subject}
                  onChange={(v) => updateField("subject", v)}
                  onBlur={() => handleBlur("subject")}
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="contact-message"
                      className="text-[11px] uppercase tracking-wider text-bone-dim font-body font-medium"
                    >
                      Message <span className="text-emerald-glow">*</span>
                    </label>
                    <span
                      className={`text-[11px] font-body tabular-nums ${msgCounterTone}`}
                    >
                      {msgLen} / {MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={MAX_MESSAGE_LENGTH}
                    value={form.message}
                    placeholder="Tell me about your project, timeline, or open role..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : "contact-message-hint"
                    }
                    onChange={(e) => updateField("message", e.target.value)}
                    onBlur={() => handleBlur("message")}
                    className={`contact-input w-full bg-obsidian-alt/85 border px-3.5 py-2.5 text-bone text-sm font-body placeholder:text-bone-dim/40 resize-y min-h-[112px] transition-colors ${
                      errors.message ? "border-redstone/80" : "border-obsidian-line"
                    }`}
                  />
                  {errors.message ? (
                    <span
                      id="contact-message-error"
                      role="alert"
                      className="text-redstone text-xs mt-1.5 block font-body"
                    >
                      {errors.message}
                    </span>
                  ) : (
                    <span
                      id="contact-message-hint"
                      className="text-bone-dim/65 text-[11px] mt-1 block font-body"
                    >
                      Minimum {MIN_MESSAGE_LENGTH} characters.
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  data-cursor-hover
                  className="mc-btn contact-btn-primary w-full flex items-center justify-center gap-2 bg-emerald-glow text-obsidian font-body font-semibold py-3 px-6 text-sm disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                >
                  {status === "sending" ? (
                    <>
                      <FiLoader size={16} className="animate-spin" />
                      <span>Sending message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <FiSend size={15} />
                    </>
                  )}
                </button>

                {status === "success" && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="p-3.5 bg-emerald-glow/12 border border-emerald-glow/40 text-emerald-glow text-xs sm:text-sm font-body flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <FiCheckCircle size={17} className="shrink-0 mt-0.5" />
                      <span>
                        Message sent successfully. Thank you for reaching out—I&apos;ll reply soon.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="shrink-0 text-[11px] underline underline-offset-2 hover:text-white"
                    >
                      New
                    </button>
                  </div>
                )}

                {status === "error" && (
                  <div
                    role="alert"
                    className="p-3.5 bg-redstone/12 border border-redstone/40 text-redstone text-xs sm:text-sm font-body space-y-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <FiAlertCircle size={17} className="shrink-0 mt-0.5" />
                      <span>
                        Message delivery failed. Please retry or email directly at{" "}
                        <a
                          href={`mailto:${profile.email}`}
                          className="underline font-medium text-bone hover:text-emerald-glow"
                        >
                          {profile.email}
                        </a>
                        .
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={submitMessage}
                      data-cursor-hover
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-bone bg-obsidian-alt border border-redstone/45 hover:border-emerald-glow/60 hover:text-emerald-glow px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
                    >
                      <FiRefreshCw size={12} />
                      <span>Retry</span>
                    </button>
                  </div>
                )}

                {status === "unconfigured" && (
                  <div
                    role="alert"
                    className="p-3.5 bg-obsidian-alt border border-diamond/40 text-bone text-xs sm:text-sm font-body space-y-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <FiInfo size={17} className="shrink-0 mt-0.5 text-diamond" />
                      <span className="text-bone-dim leading-relaxed">
                        Direct form delivery isn&apos;t configured yet (EmailJS environment keys are missing). Your message was <strong className="text-bone">not</strong> sent—you can launch your email app below with everything pre-filled or copy{" "}
                        <span className="text-emerald-glow font-medium">{profile.email}</span>.
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                      <a
                        href={buildMailtoHref()}
                        data-cursor-hover
                        className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-glow text-obsidian px-3 py-1.5 hover:brightness-110 transition-[filter] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
                      >
                        <MdEmail size={14} />
                        <span>Open in Email App</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        data-cursor-hover
                        className="inline-flex items-center gap-1.5 text-xs font-medium bg-obsidian border border-obsidian-line text-bone-dim hover:text-emerald-glow hover:border-emerald-glow/55 px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-glow"
                      >
                        {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
                        <span>{copied ? "Copied!" : "Copy Email"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

const Field = memo(function Field({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  autoComplete,
  placeholder = "",
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[11px] uppercase tracking-wider text-bone-dim mb-1.5 block font-body font-medium"
      >
        {label} <span className="text-emerald-glow">*</span>
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={`contact-input w-full bg-obsidian-alt/85 border px-3.5 py-2.5 text-bone text-sm font-body placeholder:text-bone-dim/40 transition-colors ${
          error ? "border-redstone/80" : "border-obsidian-line"
        }`}
      />
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="text-redstone text-xs mt-1.5 block font-body"
        >
          {error}
        </span>
      )}
    </div>
  );
});

export default memo(Contact);
