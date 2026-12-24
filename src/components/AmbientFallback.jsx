import { memo, useEffect, useRef } from "react";

/**
 * Lightweight pure-CSS ambient floating voxel cubes used on low-end GPUs,
 * software WebGL (SwiftShader/llvmpipe), or Save-Data devices.
 * Preserves the emerald/diamond/grass ambient depth with zero WebGL contexts
 * and zero Three.js bundle download.
 */
const CUBES = [
  { top: "10%", left: "6%", size: 26, color: "#34D399", op: 0.16, dur: 11, delay: 0, rot: 14 },
  { top: "22%", left: "19%", size: 18, color: "#5EEAD4", op: 0.12, dur: 14, delay: -3, rot: -18 },
  { top: "16%", left: "72%", size: 30, color: "#5D8A3A", op: 0.14, dur: 13, delay: -2, rot: 22 },
  { top: "28%", left: "88%", size: 22, color: "#34D399", op: 0.15, dur: 12, delay: -5, rot: -12 },
  { top: "44%", left: "10%", size: 32, color: "#A7F3EE", op: 0.1, dur: 15, delay: -4, rot: 26 },
  { top: "52%", left: "82%", size: 24, color: "#5EEAD4", op: 0.14, dur: 11, delay: -1, rot: -20 },
  { top: "68%", left: "24%", size: 20, color: "#34D399", op: 0.13, dur: 13, delay: -6, rot: 16 },
  { top: "74%", left: "74%", size: 28, color: "#5D8A3A", op: 0.12, dur: 14, delay: -2, rot: -14 },
  { top: "86%", left: "14%", size: 22, color: "#5EEAD4", op: 0.13, dur: 12, delay: -3, rot: 18 },
  { top: "82%", left: "58%", size: 18, color: "#34D399", op: 0.11, dur: 15, delay: -5, rot: -24 },
  { top: "38%", left: "48%", size: 16, color: "#A7F3EE", op: 0.08, dur: 16, delay: -4, rot: 12 },
  { top: "60%", left: "40%", size: 20, color: "#34D399", op: 0.09, dur: 14, delay: -7, rot: -16 },
];

function AmbientFallback() {
  const layerRef = useRef(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let rafId = 0;

    const updateBounds = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const paint = () => {
      rafId = 0;
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.transform = `translate3d(0, ${Math.round(-ratio * 60)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(paint);
    };

    const onVisibility = () => {
      el.dataset.paused = document.hidden ? "true" : "false";
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateBounds, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateBounds);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      data-ambient-fallback="true"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      <div
        ref={layerRef}
        className="ambient-fallback-layer relative w-full h-full will-change-transform"
      >
        {CUBES.map((c, i) => (
          <span
            key={i}
            className="ambient-fallback-cube absolute block"
            style={{
              top: c.top,
              left: c.left,
              width: c.size,
              height: c.size,
              background: c.color,
              opacity: c.op,
              border: "1px solid rgba(0,0,0,0.4)",
              "--cube-rot": `${c.rot}deg`,
              animationDuration: `${c.dur}s`,
              animationDelay: `${c.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default memo(AmbientFallback);
