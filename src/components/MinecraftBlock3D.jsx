import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Rotating 3D Minecraft-style grass block rendered with Three.js.
 * Preserves the crisp pixel-art aesthetic while adding soft ambient/key/rim
 * lighting, subtle contact + projected shadows, smooth frame-rate-independent
 * floating & rotation, and subtle orbiting diamond shards.
 */
export default function MinecraftBlock3D({
  className = "",
  interactive = true,
  tier = "high",
}) {
  const mountRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMedium = tier === "medium";
    const TARGET_INTERVAL_MS = isMedium ? 33 : 0; // 30 FPS on medium/mobile, 60 FPS on high

    const width = mount.clientWidth || 208;
    const height = mount.clientHeight || 208;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(2.8, 2.1, 3.6);
    camera.lookAt(0, -0.08, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: "default",
      });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isMedium
        ? Math.min(window.devicePixelRatio || 1, 1.5)
        : Math.min(window.devicePixelRatio || 1, 1.25)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    // Skip dynamic shadow map rendering on medium/mobile GPUs; contact shadow plane remains
    renderer.shadowMap.enabled = !isMedium;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // ---- Realistic ambient + hemisphere + key + emerald rim lighting ----
    const ambientLight = new THREE.AmbientLight(0xd9f5e8, 0.72);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xc2f5e2, 0x152018, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isMedium;
    // 256x256 soft shadow map updated at half frame rate cuts shadow cost cleanly
    if (!isMedium) {
      keyLight.shadow.mapSize.set(256, 256);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 2.6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.001;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 2.2, 10, 1.5);
    rimLight.position.set(-2.6, 0.9, -2.4);
    scene.add(rimLight);

    // ---- Crisp procedural pixel-art Minecraft textures ----
    const grassTopTex = createPixelTexture("top");
    const grassSideTex = createPixelTexture("side");
    const dirtBottomTex = createPixelTexture("bottom");

    const matOpts = { roughness: 0.86, metalness: 0.04 };
    const materials = [
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOpts }), // +x
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOpts }), // -x
      new THREE.MeshStandardMaterial({ map: grassTopTex, ...matOpts }),  // +y
      new THREE.MeshStandardMaterial({ map: dirtBottomTex, ...matOpts }),// -y
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOpts }), // +z
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOpts }), // -z
    ];

    const geometry = new THREE.BoxGeometry(1.45, 1.45, 1.45);
    const cube = new THREE.Mesh(geometry, materials);
    cube.castShadow = true;
    cube.receiveShadow = false;
    scene.add(cube);

    // Crisp black pixel-art edge outline
    const edgesGeo = new THREE.EdgesGeometry(geometry);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x050806,
      transparent: true,
      opacity: 0.85,
    });
    const edgeLines = new THREE.LineSegments(edgesGeo, edgeMat);
    cube.add(edgeLines);

    // Very subtle emerald aura shell tying the block to the portfolio palette
    const glowGeo = new THREE.BoxGeometry(1.56, 1.56, 1.56);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.035,
      depthWrite: false,
    });
    cube.add(new THREE.Mesh(glowGeo, glowMat));

    // ---- Soft grounded contact shadow + real projected ShadowMaterial ----
    const contactShadowGeo = new THREE.PlaneGeometry(2.5, 2.5);
    const contactShadowTex = createSoftShadowTexture();
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.28;
    scene.add(contactShadow);

    const projectedShadowGeo = new THREE.PlaneGeometry(4.5, 4.5);
    const projectedShadowMat = new THREE.ShadowMaterial({ opacity: 0.24 });
    const projectedShadow = new THREE.Mesh(projectedShadowGeo, projectedShadowMat);
    projectedShadow.rotation.x = -Math.PI / 2;
    projectedShadow.position.y = -1.27;
    projectedShadow.receiveShadow = true;
    scene.add(projectedShadow);

    // ---- Subtle orbiting diamond particles ----
    const shardPalette = [0x5eead4, 0x34d399, 0xa7f3ee, 0x5eead4];
    const shardGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const shardEdgesGeo = new THREE.EdgesGeometry(shardGeo);
    const shardEdgeMat = new THREE.LineBasicMaterial({
      color: 0x050806,
      transparent: true,
      opacity: 0.55,
    });

    const orbitShards = reduced
      ? []
      : Array.from({ length: 4 }, (_, i) => {
          // Tiny 8px shards use MeshBasicMaterial to avoid 4 extra PBR shader passes
          const mat = new THREE.MeshBasicMaterial({
            color: shardPalette[i % shardPalette.length],
            transparent: true,
            opacity: 0.78,
          });
          const mesh = new THREE.Mesh(shardGeo, mat);
          mesh.add(new THREE.LineSegments(shardEdgesGeo, shardEdgeMat));
          scene.add(mesh);
          return {
            mesh,
            radius: 1.48 + (i % 2) * 0.28,
            speed: 0.28 + i * 0.055,
            angle: (Math.PI * 2 * i) / 4 + 0.4,
            tilt: ((i % 2 === 0 ? 1 : -1) * 0.32),
            bob: i * 1.45,
          };
        });

    // ---- Click-to-mine burst particles ----
    const burstPool = [];
    function spawnBurst() {
      const colors = [0x5d8a3a, 0x8b5a2b, 0x5eead4, 0x34d399];
      for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: colors[i % colors.length],
          transparent: true,
          opacity: 0.95,
        });
        const mesh = new THREE.Mesh(shardGeo, mat);
        mesh.position.set(0, cube.position.y, 0);
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.35;
        const upward = 0.8 + Math.random() * 1.1;
        const outward = 0.9 + Math.random() * 0.9;
        scene.add(mesh);
        burstPool.push({
          mesh,
          velocity: new THREE.Vector3(
            Math.cos(angle) * outward,
            upward,
            Math.sin(angle) * outward
          ),
          age: 0,
        });
      }
    }

    let hitSquash = 0;
    function onClick() {
      if (!interactive || reduced) return;
      hitSquash = 1;
      spawnBurst();
    }
    if (interactive) mount.addEventListener("pointerdown", onClick);

    let mouseX = 0;
    let mouseY = 0;
    let vw = window.innerWidth || 1;
    let vh = window.innerHeight || 1;
    function onWindowResize() {
      vw = window.innerWidth || 1;
      vh = window.innerHeight || 1;
    }
    function onMouseMove(e) {
      mouseX = (e.clientX / vw - 0.5) * 2;
      mouseY = (e.clientY / vh - 0.5) * 2;
    }
    if (!reduced) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("resize", onWindowResize, { passive: true });
    }

    // Initial resting orientation
    let baseRotY = 0.45;
    let curRotX = 0.14;
    let curRotYOffset = 0;
    cube.rotation.set(curRotX, baseRotY, 0);

    // Render initial frame synchronously before fading in so no blank canvas flashes
    if (!isMedium) {
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
    setReady(true);

    let frameId = 0;
    let isHidden = document.hidden;
    let isInView = true;
    let contextLost = false;
    let lastTime = 0;
    let lastRenderMs = 0;
    let shadowTick = 0;
    const clock = new THREE.Clock();

    function stopLoop() {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }

    function startLoop() {
      if (reduced || frameId || isHidden || !isInView || contextLost) return;
      lastTime = clock.getElapsedTime();
      lastRenderMs = 0;
      frameId = requestAnimationFrame(animate);
    }

    function animate(now) {
      frameId = 0;
      if (isHidden || !isInView || contextLost) return;
      if (TARGET_INTERVAL_MS && now - lastRenderMs < TARGET_INTERVAL_MS) {
        frameId = requestAnimationFrame(animate);
        return;
      }
      lastRenderMs = now;
      const t = clock.getElapsedTime();
      const dt = Math.min(Math.max(t - lastTime, 0), 0.05);
      lastTime = t;

      // Smooth frame-rate-independent rotation + gentle mouse tilt inertia
      baseRotY += dt * 0.34;
      const targetRotX = 0.14 + mouseY * 0.14;
      const targetRotYOffset = mouseX * 0.22;
      const ease = 1 - Math.exp(-dt * 4.5);
      curRotX += (targetRotX - curRotX) * ease;
      curRotYOffset += (targetRotYOffset - curRotYOffset) * ease;
      cube.rotation.x = curRotX;
      cube.rotation.y = baseRotY + curRotYOffset;
      cube.rotation.z = Math.sin(t * 0.7) * 0.025;

      // Smooth floating bob + gentle breathing scale + click squash
      const bob = Math.sin(t * 1.15) * 0.1;
      cube.position.y = bob;

      hitSquash *= Math.pow(0.08, dt);
      const breathe = 1 + Math.sin(t * 1.5) * 0.015;
      const squashY = 1 - hitSquash * 0.12;
      const stretchXZ = 1 + hitSquash * 0.07;
      cube.scale.set(breathe * stretchXZ, breathe * squashY, breathe * stretchXZ);

      // Dynamic shadow breathes smoothly with cube height
      const shadowScale = 1 - bob * 0.75;
      contactShadow.scale.set(shadowScale, shadowScale, 1);
      contactShadowMat.opacity = 0.42 - bob * 0.85;

      // Subtle orbiting diamond particles (fixed dt so they actually glide smoothly)
      orbitShards.forEach((s) => {
        s.angle += s.speed * dt;
        s.mesh.position.set(
          Math.cos(s.angle) * s.radius,
          bob + Math.sin(t * 0.9 + s.bob) * 0.14 + Math.sin(s.angle) * s.tilt,
          Math.sin(s.angle) * s.radius
        );
        s.mesh.rotation.x += dt * 0.75;
        s.mesh.rotation.y += dt * 0.95;
      });

      // Click burst particles
      for (let i = burstPool.length - 1; i >= 0; i--) {
        const p = burstPool[i];
        p.age += dt;
        p.velocity.y -= dt * 2.5;
        p.mesh.position.addScaledVector(p.velocity, dt);
        p.mesh.rotation.x += dt * 4.5;
        p.mesh.rotation.y += dt * 3.5;
        p.mesh.material.opacity = Math.max(0, 1 - p.age / 0.65);
        if (p.age > 0.65) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          burstPool.splice(i, 1);
        }
      }

      // Update shadow map at half rate on high tier for identical look at 50% shadow cost
      if (!isMedium && shadowTick++ % 2 === 0) {
        renderer.shadowMap.needsUpdate = true;
      }
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }

    function onVisibilityChange() {
      isHidden = document.hidden;
      if (isHidden) stopLoop();
      else startLoop();
    }

    function onContextLost(e) {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    }

    function onContextRestored() {
      contextLost = false;
      if (reduced) renderer.render(scene, camera);
      else startLoop();
    }

    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);

    // Pause WebGL render loop whenever the hero block scrolls off-screen
    let io = null;
    if (!reduced && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          isInView = entry.isIntersecting;
          if (isInView) startLoop();
          else stopLoop();
        },
        { rootMargin: "0px" }
      );
      io.observe(mount);
    }

    if (!reduced) {
      document.addEventListener("visibilitychange", onVisibilityChange);
      startLoop();
    }

    function handleResize() {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reduced) renderer.render(scene, camera);
    }
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      if (!reduced) {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("resize", onWindowResize);
      }
      if (interactive) mount.removeEventListener("pointerdown", onClick);
      resizeObserver.disconnect();

      geometry.dispose();
      edgesGeo.dispose();
      edgeMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      contactShadowTex.dispose();
      projectedShadowGeo.dispose();
      projectedShadowMat.dispose();
      grassTopTex.dispose();
      grassSideTex.dispose();
      dirtBottomTex.dispose();
      materials.forEach((m) => m.dispose());
      shardGeo.dispose();
      shardEdgesGeo.dispose();
      shardEdgeMat.dispose();

      orbitShards.forEach((s) => {
        s.mesh.material.dispose();
        scene.remove(s.mesh);
      });
      burstPool.forEach((p) => {
        p.mesh.material.dispose();
        scene.remove(p.mesh);
      });

      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [interactive, tier]);

  return (
    <div
      ref={mountRef}
      className={`${className} transition-opacity duration-300 ease-out`}
      style={{
        opacity: ready ? 1 : 0,
        cursor: interactive ? "pointer" : undefined,
      }}
      title={interactive ? "Click to mine" : undefined}
      aria-hidden="true"
    />
  );
}

/** Deterministic pseudo-random pixel hash for crisp Minecraft block textures */
function hashPixel(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function createPixelTexture(face) {
  const size = 16;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grassShades = ["#4F7F32", "#5D8A3A", "#689B42", "#47742D"];
  const dirtShades = ["#734922", "#8B5A2B", "#6A421F", "#946233"];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = hashPixel(x, y, face === "top" ? 1 : face === "side" ? 2 : 3);
      if (face === "top") {
        ctx.fillStyle = grassShades[Math.floor(r * grassShades.length)];
      } else if (face === "bottom") {
        ctx.fillStyle = dirtShades[Math.floor(r * dirtShades.length)];
      } else {
        // Side face: crisp grass cap with uneven pixel overhang over dirt
        const overhang = 3 + Math.floor(hashPixel(x, 0, 9) * 3);
        ctx.fillStyle =
          y < overhang
            ? grassShades[Math.floor(r * grassShades.length)]
            : dirtShades[Math.floor(r * dirtShades.length)];
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSoftShadowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
  grad.addColorStop(0.45, "rgba(10, 32, 22, 0.34)");
  grad.addColorStop(0.75, "rgba(52, 211, 153, 0.06)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}
