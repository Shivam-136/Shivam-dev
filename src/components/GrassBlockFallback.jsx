import { memo, useCallback, useState } from "react";

/**
 * Pure GPU-composited CSS 3D Minecraft grass block fallback for mobile,
 * low-end hardware, Save-Data, or software WebGL renderers.
 * Preserves the crisp pixel-art grass/dirt cube look, grounded glow shadow,
 * floating bob, slow rotation, and click-to-mine bounce with zero WebGL.
 */
function GrassBlockFallback({ size = 84, interactive = false }) {
  const [mining, setMining] = useState(false);

  const handleClick = useCallback(() => {
    if (!interactive) return;
    setMining(true);
    window.setTimeout(() => setMining(false), 260);
  }, [interactive]);

  const half = size / 2;

  return (
    <div
      data-webgl-fallback="true"
      aria-hidden="true"
      onClick={interactive ? handleClick : undefined}
      title={interactive ? "Click to mine" : undefined}
      style={{
        width: size,
        height: size,
        perspective: `${size * 4}px`,
        cursor: interactive ? "pointer" : undefined,
      }}
      className={`grass-fallback-scene relative flex items-center justify-center select-none transition-transform duration-150 ${
        mining ? "scale-90" : "scale-100"
      }`}
    >
      <div
        className="grass-fallback-bob relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <div
          className="grass-fallback-cube"
          style={{ width: size, height: size }}
        >
          <span
            className="grass-face grass-side"
            style={{ transform: `translateZ(${half}px)` }}
          />
          <span
            className="grass-face grass-side"
            style={{ transform: `rotateY(180deg) translateZ(${half}px)` }}
          />
          <span
            className="grass-face grass-side"
            style={{ transform: `rotateY(90deg) translateZ(${half}px)` }}
          />
          <span
            className="grass-face grass-side"
            style={{ transform: `rotateY(-90deg) translateZ(${half}px)` }}
          />
          <span
            className="grass-face grass-top"
            style={{ transform: `rotateX(90deg) translateZ(${half}px)` }}
          />
          <span
            className="grass-face grass-bottom"
            style={{ transform: `rotateX(-90deg) translateZ(${half}px)` }}
          />
        </div>
      </div>
      {/* Soft grounded shadow matching the Three.js contact shadow */}
      <span
        className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full pointer-events-none -z-10"
        style={{
          width: Math.round(size * 1.1),
          height: Math.round(size * 0.28),
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.65) 0%, rgba(52,211,153,0.12) 45%, transparent 72%)",
        }}
      />
    </div>
  );
}

export default memo(GrassBlockFallback);
