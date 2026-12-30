/**
 * Minimal zero-dependency History API router for /, /projects, and 404 fallback.
 * Keeps bundle size tiny while supporting direct deep links, back/forward history,
 * and smooth cross-route section jumps (e.g. /projects -> /#contact).
 */

const ROUTE_EVENT = "portfolio:navigate";

export function normalizePath(pathname = "/") {
  if (!pathname || pathname === "/index.html") return "/";
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return trimmed || "/";
}

export function getCurrentPath() {
  if (typeof window === "undefined") return "/";
  return normalizePath(window.location.pathname);
}

export function scrollTopInstant() {
  if (window.lenis) {
    window.lenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo(0, 0);
  }
}

export function scrollToHashWhenReady(hash, maxAttempts = 20) {
  if (!hash) return;
  let attempts = 0;

  const tryScroll = () => {
    const target = document.querySelector(hash);
    if (target) {
      if (window.lenis) {
        window.lenis.resize();
        window.lenis.scrollTo(target, { offset: 0, duration: 1.0 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (attempts++ < maxAttempts) {
      window.setTimeout(tryScroll, 50);
    }
  };

  requestAnimationFrame(tryScroll);
}

export function navigateTo(to, { replace = false } = {}) {
  if (typeof window === "undefined" || !to) return;

  // Hash-only link on the home page
  if (to.startsWith("#")) {
    const current = getCurrentPath();
    if (current === "/") {
      const target = document.querySelector(to);
      if (target) {
        if (window.lenis) {
          window.lenis.scrollTo(target, { offset: 0, duration: 1.1 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
      window.history?.replaceState(null, "", to);
      return;
    }
    to = `/${to}`;
  }

  const url = new window.URL(to, window.location.origin);
  const nextPath = normalizePath(url.pathname);
  const nextHash = url.hash || "";
  const currentPath = getCurrentPath();
  const fullTarget = `${nextPath}${nextHash}`;

  if (nextPath !== currentPath) {
    if (replace) {
      window.history.replaceState(null, "", fullTarget);
    } else {
      window.history.pushState(null, "", fullTarget);
    }
    window.dispatchEvent(
      new window.CustomEvent(ROUTE_EVENT, {
        detail: { path: nextPath, hash: nextHash },
      })
    );
    if (!nextHash) {
      requestAnimationFrame(scrollTopInstant);
    } else {
      scrollToHashWhenReady(nextHash);
    }
  } else if (nextHash) {
    window.history?.replaceState(null, "", fullTarget);
    scrollToHashWhenReady(nextHash);
  } else {
    scrollTopInstant();
  }
}

export function subscribeRouteChange(listener) {
  const onPop = () => {
    listener({ path: getCurrentPath(), hash: window.location.hash || "" });
  };
  const onCustom = (e) => {
    listener(e.detail || { path: getCurrentPath(), hash: window.location.hash || "" });
  };

  window.addEventListener("popstate", onPop);
  window.addEventListener(ROUTE_EVENT, onCustom);
  return () => {
    window.removeEventListener("popstate", onPop);
    window.removeEventListener(ROUTE_EVENT, onCustom);
  };
}
