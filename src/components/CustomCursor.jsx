import { memo, useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR = "a, button, [data-cursor-hover]";
const BURST_COLORS = ["#5D8A3A", "#8B5A2B", "#8A8A8A", "#5EEAD4"];
const GRID = 6;
const SETTLE_EPSILON = 0.15;

function CustomCursor() {
  const cursorRef = useRef(null);
  const trailRefs = useRef([]);

  useEffect(() => {
    const hoverNone = window.matchMedia("(hover: none)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (hoverNone.matches || coarse.matches) return;

    const el = cursorRef.current;
    const trail = trailRefs.current.filter(Boolean);
    if (!el) return;

    const pos = { x: 0, y: 0 };
    const trailPos = trail.map(() => ({ x: 0, y: 0 }));
    let raf = 0;
    let visible = false;
    let isHovered = false;

    function tick() {
      raf = 0;
      if (document.hidden || reducedMq.matches) return;

      let target = pos;
      let moving = false;

      for (let i = 0; i < trail.length; i++) {
        const node = trail[i];
        const p = trailPos[i];
        const dx = target.x - p.x;
        const dy = target.y - p.y;
        p.x += dx * 0.25;
        p.y += dy * 0.25;

        if (Math.abs(dx) > SETTLE_EPSILON || Math.abs(dy) > SETTLE_EPSILON) {
          moving = true;
        }

        node.style.transform = `translate3d(${p.x - 3}px, ${p.y - 3}px, 0)`;
        node.style.opacity = String(visible ? 0.5 - i * 0.12 : 0);
        target = p;
      }

      // Auto-sleep when trail has converged to avoid burning idle CPU
      if (moving) {
        raf = requestAnimationFrame(tick);
      }
    }

    function scheduleTick() {
      if (!raf && !document.hidden && !reducedMq.matches) {
        raf = requestAnimationFrame(tick);
      }
    }

    const move = (e) => {
      const x = Math.round(e.clientX / GRID) * GRID;
      const y = Math.round(e.clientY / GRID) * GRID;

      if (!visible) {
        visible = true;
        el.style.opacity = "1";
        // Seed trail positions on first move so dots don't fly in from (0,0)
        for (let i = 0; i < trailPos.length; i++) {
          trailPos[i].x = x;
          trailPos[i].y = y;
        }
      }

      pos.x = x;
      pos.y = y;
      const offset = isHovered ? 12 : 9;
      el.style.transform = `translate3d(${x - offset}px, ${y - offset}px, 0)`;

      if (!reducedMq.matches) {
        scheduleTick();
      }
    };

    const onPointerOver = (e) => {
      if (e.target.closest && e.target.closest(INTERACTIVE_SELECTOR)) {
        if (!isHovered) {
          isHovered = true;
          el.classList.add("is-hovering");
          if (visible) {
            el.style.transform = `translate3d(${pos.x - 12}px, ${pos.y - 12}px, 0)`;
          }
        }
      }
    };

    const onPointerOut = (e) => {
      const fromInteractive = e.target.closest && e.target.closest(INTERACTIVE_SELECTOR);
      if (!fromInteractive) return;
      const toInteractive =
        e.relatedTarget && e.relatedTarget.closest
          ? e.relatedTarget.closest(INTERACTIVE_SELECTOR)
          : null;
      if (!toInteractive && isHovered) {
        isHovered = false;
        el.classList.remove("is-hovering");
        if (visible) {
          el.style.transform = `translate3d(${pos.x - 9}px, ${pos.y - 9}px, 0)`;
        }
      }
    };

    // GPU-only "block break" particle burst on click using Web Animations API
    const burst = (e) => {
      if (reducedMq.matches) return;
      const frag = document.createDocumentFragment();
      const nodes = [];

      for (let i = 0; i < 8; i++) {
        const p = document.createElement("div");
        p.style.cssText =
          `position:fixed;left:${e.clientX}px;top:${e.clientY}px;` +
          `width:5px;height:5px;background:${BURST_COLORS[i % BURST_COLORS.length]};` +
          `box-shadow:0 0 0 1px #000;pointer-events:none;z-index:9998;will-change:transform,opacity;`;
        frag.appendChild(p);
        nodes.push(p);
      }
      document.body.appendChild(frag);

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const angle = (Math.PI * 2 * i) / 8;
        const dist = 20 + Math.random() * 20;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist;
        if (typeof node.animate === "function") {
          const anim = node.animate(
            [
              { transform: "translate3d(0,0,0)", opacity: 1 },
              { transform: `translate3d(${tx}px,${ty}px,0)`, opacity: 0 },
            ],
            { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
          );
          anim.onfinish = () => node.remove();
        } else {
          node.remove();
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("click", burst, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("click", burst);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          ref={(el) => (trailRefs.current[i] = el)}
          aria-hidden="true"
          className="mc-cursor-trail fixed top-0 left-0 w-[6px] h-[6px] bg-emerald-glow pointer-events-none z-[9997]"
          style={{
            boxShadow: "0 0 0 1px #000",
            opacity: 0,
            willChange: "transform, opacity",
          }}
        />
      ))}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="mc-cursor"
        style={{ opacity: 0, willChange: "transform" }}
      />
    </>
  );
}

export default memo(CustomCursor);
