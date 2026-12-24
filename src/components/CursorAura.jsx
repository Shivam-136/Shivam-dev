import { memo, useEffect, useRef } from "react";

const COLORS = ["#34D399", "#5EEAD4", "#10B981", "#6EE7B7"];
const GRID = 14;

/**
 * Pre-renders each glowing pixel square sprite once onto a small offscreen canvas
 * so the animation loop only issues fast drawImage() blits instead of calling
 * expensive ctx.shadowBlur + ctx.save/restore + strokeRect 46 times per frame.
 */
function createSprite(color, baseSize) {
  const pad = 14; // room for soft glow halo
  const size = Math.ceil(baseSize) + pad * 2;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");

  const start = pad;
  octx.shadowColor = color;
  octx.shadowBlur = 10;
  octx.fillStyle = color;
  octx.fillRect(start, start, baseSize, baseSize);

  octx.shadowBlur = 0;
  octx.strokeStyle = "rgba(0,0,0,0.4)";
  octx.lineWidth = 1;
  octx.strokeRect(start, start, baseSize, baseSize);

  return { canvas: off, size, half: size / 2 };
}

function CursorAura() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const hoverNone = window.matchMedia("(hover: none)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (hoverNone.matches || coarse.matches || reducedMq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    const PARTICLE_COUNT = lowCores ? 26 : 42;

    // Pre-render 4 glowing color sprites once (zero shadowBlur during rAF)
    const SPRITE_BASE = Math.round(GRID);
    const sprites = COLORS.map((c) => createSprite(c, SPRITE_BASE));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let raf = 0;
    let isPaused = document.hidden;
    let hasMoved = false;

    const mouse = { x: width / 2, y: height / 2 };
    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const spriteIdx = i % sprites.length;
      const scale = 0.6 + Math.random() * 0.8;
      return {
        x: mouse.x,
        y: mouse.y,
        lag: 0.06 + Math.random() * 0.1,
        offsetAngle: Math.random() * Math.PI * 2,
        offsetRadius: Math.random() * 40,
        drawSize: sprites[spriteIdx].size * scale,
        halfDraw: sprites[spriteIdx].half * scale,
        sprite: sprites[spriteIdx].canvas,
        baseAlpha: 1 - i / (PARTICLE_COUNT * 1.4),
        flicker: Math.random() * Math.PI * 2,
      };
    });

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      // Blocky pixel-art grid renders crisply at DPR 1 with 4x-9x less fill cost
      canvas.width = width;
      canvas.height = height;
    }
    resize();

    function onMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      hasMoved = true;
      start();
    }

    function snap(v) {
      return Math.round(v / GRID) * GRID;
    }

    function tick(t) {
      if (isPaused || reducedMq.matches) {
        raf = 0;
        return;
      }

      if (hasMoved) {
        ctx.clearRect(0, 0, width, height);
        const tAngle = t * 0.0003;
        const tFlicker = t * 0.004;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const targetX = mouse.x + Math.cos(p.offsetAngle + tAngle) * p.offsetRadius;
          const targetY = mouse.y + Math.sin(p.offsetAngle + tAngle) * p.offsetRadius;
          p.x += (targetX - p.x) * p.lag;
          p.y += (targetY - p.y) * p.lag;

          const flicker = 0.55 + Math.sin(tFlicker + p.flicker) * 0.25;
          const sx = snap(p.x);
          const sy = snap(p.y);

          ctx.globalAlpha = flicker * p.baseAlpha;
          ctx.drawImage(
            p.sprite,
            sx - p.halfDraw,
            sy - p.halfDraw,
            p.drawSize,
            p.drawSize
          );
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (hasMoved && !raf && !isPaused && !reducedMq.matches) {
        raf = requestAnimationFrame(tick);
      }
    }

    function onVisibilityChange() {
      isPaused = document.hidden;
      if (isPaused) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    }

    function onReducedChange() {
      if (reducedMq.matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        ctx.clearRect(0, 0, width, height);
      } else {
        start();
      }
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMq.addEventListener("change", onReducedChange);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMq.removeEventListener("change", onReducedChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none opacity-70 mix-blend-screen z-[1]"
    />
  );
}

export default memo(CursorAura);
