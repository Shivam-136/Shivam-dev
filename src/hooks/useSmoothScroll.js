import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function useSmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    // Stop the browser's own instant anchor-jump from fighting Lenis on load
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // Touch-only devices get silky native OS momentum scrolling without running
    // an idle Lenis rAF ticker on every frame.
    const isTouchOnly =
      window.matchMedia("(hover: none)").matches &&
      window.matchMedia("(pointer: coarse)").matches;

    let lenis = null;
    let refreshTimer = 0;
    let lastDocHeight = document.documentElement.scrollHeight;
    const scheduleRefresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        const nextHeight = document.documentElement.scrollHeight;
        if (nextHeight !== lastDocHeight) {
          lastDocHeight = nextHeight;
          lenis?.resize();
          ScrollTrigger.refresh();
        }
      }, 80);
    };

    // Observe document.body (not documentElement, whose box height may stay fixed at 100vh)
    const docObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleRefresh)
        : null;
    docObserver?.observe(document.body);
    const mainEl = document.querySelector("main");
    if (mainEl) docObserver?.observe(mainEl);

    if (isTouchOnly) {
      return () => {
        clearTimeout(refreshTimer);
        docObserver?.disconnect();
      };
    }

    if (window.location.hash) {
      window.scrollTo(0, 0);
    }

    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    // Expose globally so Navbar/Footer/CommandPalette/Hero can scroll
    // through Lenis instead of native scrollIntoView/anchor jump.
    window.lenis = lenis;

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onLenisScroll);

    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", onRefresh);

    function raf(time) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Honor deep-link hash once layout settles
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            lenis.scrollTo(target, { immediate: true });
            ScrollTrigger.refresh();
          }, 50);
        });
      }
    }

    return () => {
      clearTimeout(refreshTimer);
      docObserver?.disconnect();
      lenis.off("scroll", onLenisScroll);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (window.lenis === lenis) delete window.lenis;
    };
  }, []);
}
