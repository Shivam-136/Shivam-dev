import { memo, useEffect, useRef } from "react";
import * as THREE from "three";

const TARGET_HORIZONTAL_FOV_DEG = 62;
const PALETTE = [0x34d399, 0x5eead4, 0x5d8a3a, 0xa7f3ee];

function fovForAspect(aspect) {
  const hRad = THREE.MathUtils.degToRad(TARGET_HORIZONTAL_FOV_DEG);
  const vRad = 2 * Math.atan(Math.tan(hRad / 2) / aspect);
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vRad), 35, 100);
}

/**
 * Ambient 3D floating cube background optimized with InstancedMesh:
 * collapses 42 Mesh + 42 LineSegments (84 draw calls & 42 materials)
 * into a single InstancedMesh draw call, caches maxScroll to eliminate
 * forced layout reads inside rAF, and pauses cleanly when hidden.
 */
function ThreeAmbientBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMq.matches) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - height
    );

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      fovForAspect(width / Math.max(1, height)),
      width / Math.max(1, height),
      0.1,
      100
    );
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "default",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    mount.appendChild(renderer.domElement);

    const isSmallScreen = width < 640;
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    const COUNT = isSmallScreen ? 20 : lowCores ? 26 : 38;

    const geometry = new THREE.BoxGeometry(0.55, 0.55, 0.55);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const instanced = new THREE.InstancedMesh(geometry, material, COUNT);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const group = new THREE.Group();
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const shards = [];

    for (let i = 0; i < COUNT; i++) {
      // Scale luminance per instance to preserve subtle opacity variation in 1 draw call
      const brightness = 0.65 + Math.random() * 0.5;
      color.setHex(PALETTE[i % PALETTE.length]).multiplyScalar(brightness);
      instanced.setColorAt(i, color);

      const x = (Math.random() - 0.5) * 26;
      const baseY = (Math.random() - 0.5) * 34;
      const z = (Math.random() - 0.5) * 14 - 4;
      const rotX = Math.random() * Math.PI;
      const rotY = Math.random() * Math.PI;
      const scale = 0.7 + Math.random() * 1.6;

      dummy.position.set(x, baseY, z);
      dummy.rotation.set(rotX, rotY, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);

      shards.push({
        x,
        baseY,
        z,
        rotX,
        rotY,
        scale,
        speed: 0.05 + Math.random() * 0.08,
        driftAngle: Math.random() * Math.PI * 2,
        driftRadius: 0.6 + Math.random() * 1.2,
        rotSpeed: (Math.random() - 0.5) * 0.15,
      });
    }
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;

    group.add(instanced);
    scene.add(group);

    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    function onMouseMove(e) {
      mouseX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    }

    let scrollY = window.scrollY;
    function onScroll() {
      scrollY = window.scrollY;
    }

    function updateMaxScroll() {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let isPaused = document.hidden;
    let contextLost = false;
    let lastTime = 0;

    function animate() {
      frameId = 0;
      if (isPaused || contextLost || reducedMq.matches) return;

      const t = clock.getElapsedTime();
      const dt = Math.min(Math.max(t - lastTime, 0), 0.05);
      lastTime = t;
      const dtScale = dt * 60; // preserve original visual speed independent of refresh rate

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        s.rotX += s.rotSpeed * 0.01 * dtScale;
        s.rotY += s.rotSpeed * 0.015 * dtScale;
        dummy.position.set(
          s.x,
          s.baseY + Math.sin(t * s.speed + s.driftAngle) * s.driftRadius,
          s.z
        );
        dummy.rotation.set(s.rotX, s.rotY, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;

      const lerp = 1 - Math.pow(0.95, dtScale);
      smoothMouseX += (mouseX - smoothMouseX) * lerp;
      smoothMouseY += (mouseY - smoothMouseY) * lerp;
      group.rotation.y = smoothMouseX * 0.06;
      group.rotation.x = smoothMouseY * 0.035;
      group.position.y = (scrollY / maxScroll) * 30 - 15;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }

    function start() {
      if (!frameId && !isPaused && !contextLost && !reducedMq.matches) {
        lastTime = clock.getElapsedTime();
        frameId = requestAnimationFrame(animate);
      }
    }

    function stop() {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }

    function onVisibilityChange() {
      isPaused = document.hidden;
      if (isPaused) stop();
      else start();
    }

    function onReducedChange() {
      if (reducedMq.matches) stop();
      else start();
    }

    function onContextLost(e) {
      e.preventDefault();
      contextLost = true;
      stop();
    }

    function onContextRestored() {
      contextLost = false;
      start();
    }

    function handleResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      updateMaxScroll();
      camera.aspect = width / Math.max(1, height);
      camera.fov = fovForAspect(camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    const docObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateMaxScroll)
        : null;
    docObserver?.observe(document.body);

    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMq.addEventListener("change", onReducedChange);

    start();

    return () => {
      stop();
      docObserver?.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMq.removeEventListener("change", onReducedChange);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      geometry.dispose();
      material.dispose();
      instanced.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}

export default memo(ThreeAmbientBackground);
