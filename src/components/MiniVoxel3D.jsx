import { memo, useEffect, useRef, useState } from "react";

/**
 * Pure GPU-composited CSS 3D voxel cube.
 * Replaces the previous Three.js WebGL context so Three.js (~516 kB) is never
 * pulled into the initial or mobile bundle, while keeping the exact rotating
 * flat-shaded voxel look with crisp black pixel edges.
 */
function darkenHex(hex, factor = 0.6) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

function MiniVoxel3D({
  className = "",
  top = "#5EEAD4",
  side = "#2b8f80",
  spin = "normal",
}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "100px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const bottom = darkenHex(side, 0.6);
  const duration = spin === "slow" ? "20s" : "10s";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-inview={inView ? "true" : "false"}
      className={`voxel-scene ${className}`}
    >
      <div className="voxel-bob">
        <div
          className="voxel-cube"
          style={{
            "--voxel-spin-duration": duration,
          }}
        >
          <span className="voxel-face voxel-front" style={{ background: side }} />
          <span className="voxel-face voxel-back" style={{ background: side }} />
          <span className="voxel-face voxel-right" style={{ background: side }} />
          <span className="voxel-face voxel-left" style={{ background: side }} />
          <span className="voxel-face voxel-top" style={{ background: top }} />
          <span className="voxel-face voxel-bottom" style={{ background: bottom }} />
        </div>
      </div>
    </div>
  );
}

export default memo(MiniVoxel3D);
