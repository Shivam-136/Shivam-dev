/**
 * Lightweight cached GPU / hardware capability detector.
 * Probes WebGL renderer string once, immediately releases the temporary
 * context, and classifies devices so low-end or software-rendered systems
 * (SwiftShader, llvmpipe, Basic Render Driver, saveData, <=2 cores/GB)
 * receive crisp CSS alternatives instead of downloading Three.js (~519 kB).
 */

const SOFTWARE_RENDERER_RE =
  /swiftshader|llvmpipe|software|basic render|microsoft basic|subzero|mesa offscreen|virtualbox|vmware|angle.*dummy/i;

let cachedResult = null;

function probeWebGLRenderer() {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const gl =
      canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        failIfMajorPerformanceCaveat: true,
      }) ||
      canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        failIfMajorPerformanceCaveat: true,
      });

    if (!gl) {
      return { available: false, renderer: "", isSoftware: true };
    }

    let renderer = "";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
    } else {
      renderer = String(gl.getParameter(gl.RENDERER) || "");
    }

    const isSoftware = SOFTWARE_RENDERER_RE.test(renderer);

    // Immediately free probe context so we never consume a WebGL slot
    const loseExt = gl.getExtension("WEBGL_lose_context");
    if (loseExt) loseExt.loseContext();

    return { available: true, renderer, isSoftware };
  } catch {
    return { available: false, renderer: "", isSoftware: true };
  }
}

export function getGpuTier() {
  if (cachedResult) return cachedResult;

  if (typeof window === "undefined") {
    return { tier: "none", isSoftware: false, isLowEnd: true, renderer: "" };
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (reducedMotion) {
    cachedResult = { tier: "none", isSoftware: false, isLowEnd: false, renderer: "" };
    return cachedResult;
  }

  const isMobile = window.innerWidth < 768;
  if (isMobile) {
    cachedResult = { tier: "none", isSoftware: false, isLowEnd: true, renderer: "" };
    return cachedResult;
  }

  const nav = window.navigator;
  const saveData = Boolean(nav.connection && nav.connection.saveData);
  const cores =
    typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 4;
  const mem =
    typeof nav.deviceMemory === "number" ? nav.deviceMemory : 8;

  if (saveData || cores <= 2 || mem <= 2) {
    cachedResult = { tier: "low", isSoftware: false, isLowEnd: true, renderer: "" };
    return cachedResult;
  }

  const probe = probeWebGLRenderer();
  if (!probe.available || probe.isSoftware) {
    cachedResult = {
      tier: "low",
      isSoftware: probe.isSoftware,
      isLowEnd: true,
      renderer: probe.renderer,
    };
    return cachedResult;
  }

  const isMedium = cores <= 4 || mem <= 4;
  cachedResult = {
    tier: isMedium ? "medium" : "high",
    isSoftware: false,
    isLowEnd: false,
    renderer: probe.renderer,
  };
  return cachedResult;
}

/**
 * Schedules a callback after initial paint/LCP has had room to settle,
 * avoiding heavy WebGL shader compilation or chunk fetches on the critical path.
 */
export function runAfterLoadIdle(callback, delayMs = 900, idleTimeoutMs = 2000) {
  let disposed = false;
  let timerId = 0;
  let idleId = 0;

  const scheduleIdle = () => {
    if (disposed) return;
    timerId = window.setTimeout(() => {
      if (disposed) return;
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(
          () => {
            if (!disposed) callback();
          },
          { timeout: idleTimeoutMs }
        );
      } else {
        callback();
      }
    }, delayMs);
  };

  if (document.readyState === "complete") {
    scheduleIdle();
  } else {
    window.addEventListener("load", scheduleIdle, { once: true });
  }

  return () => {
    disposed = true;
    window.removeEventListener("load", scheduleIdle);
    clearTimeout(timerId);
    if (idleId && typeof window.cancelIdleCallback === "function") {
      window.cancelIdleCallback(idleId);
    }
  };
}
