import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

interface HeroScene3DProps {
  motionPaused: boolean;
  accentMode?: "controller" | "companion";
}

// Pre-allocated scratch math helpers outside the render loop (zero GC in tick)
const _color = new THREE.Color();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createTouchpadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#101736");
  grad.addColorStop(0.5, "#240046");
  grad.addColorStop(1, "#0B1636");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "rgba(72, 202, 228, 0.35)";
  ctx.lineWidth = 2;
  for (let x = 24; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 24; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#48CAE4";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 128, 66, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#7209B7";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 128, 44, 0, Math.PI * 1.45);
  ctx.stroke();

  ctx.fillStyle = "#90E0EF";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GV-AI", 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVisorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#041628";
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "#48CAE4";
  // Stylized digital companion eyes & waveform
  ctx.beginPath();
  ctx.roundRect(128, 86, 86, 36, 18);
  ctx.roundRect(298, 86, 86, 36, 18);
  ctx.fill();

  ctx.strokeStyle = "#90E0EF";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(156, 174);
  ctx.quadraticCurveTo(256, 206, 356, 174);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCompositeController(touchpadTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x1b153d,
    roughness: 0.42,
    metalness: 0.38,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x110d29,
    roughness: 0.72,
    metalness: 0.15,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0x8ea4d2,
    roughness: 0.18,
    metalness: 0.92,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x48cae4,
    emissive: 0x00b4d8,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.3,
  });
  const violetGlowMat = new THREE.MeshStandardMaterial({
    color: 0x9d4edd,
    emissive: 0x7209b7,
    emissiveIntensity: 1.2,
    roughness: 0.25,
    metalness: 0.3,
  });
  const touchpadMat = new THREE.MeshStandardMaterial({
    map: touchpadTex,
    emissive: 0x00b4d8,
    emissiveMap: touchpadTex,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.4,
  });

  // 1. Primary Silhouette: Beveled extruded ergonomic main chassis
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-1.35, 0.55);
  bodyShape.quadraticCurveTo(0, 0.72, 1.35, 0.55);
  bodyShape.quadraticCurveTo(1.75, 0.45, 1.72, -0.25);
  bodyShape.quadraticCurveTo(1.62, -0.65, 1.1, -0.52);
  bodyShape.quadraticCurveTo(0, -0.34, -1.1, -0.52);
  bodyShape.quadraticCurveTo(-1.62, -0.65, -1.72, -0.25);
  bodyShape.quadraticCurveTo(-1.75, 0.45, -1.35, 0.55);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 4,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, shellMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2 & 3. Left and Right Sculpted Grips
  const gripGeo = new THREE.CylinderGeometry(0.32, 0.22, 1.35, 24);
  const leftGrip = new THREE.Mesh(gripGeo, gripMat);
  leftGrip.position.set(-1.38, -0.78, -0.05);
  leftGrip.rotation.set(0.28, 0, -0.38);
  leftGrip.castShadow = true;
  group.add(leftGrip);

  const rightGrip = new THREE.Mesh(gripGeo, gripMat);
  rightGrip.position.set(1.38, -0.78, -0.05);
  rightGrip.rotation.set(0.28, 0, 0.38);
  rightGrip.castShadow = true;
  group.add(rightGrip);

  // 4. Center Touchpad Screen
  const padGeo = new THREE.BoxGeometry(1.06, 0.52, 0.08);
  const touchpad = new THREE.Mesh(padGeo, touchpadMat);
  touchpad.position.set(0, 0.22, 0.32);
  group.add(touchpad);

  // 5. Metallic Shoulder Bumpers
  const bumperGeo = new THREE.BoxGeometry(0.68, 0.14, 0.38);
  const leftBumper = new THREE.Mesh(bumperGeo, chromeMat);
  leftBumper.position.set(-1.08, 0.65, 0.02);
  leftBumper.rotation.z = 0.12;
  group.add(leftBumper);

  const rightBumper = new THREE.Mesh(bumperGeo, chromeMat);
  rightBumper.position.set(1.08, 0.65, 0.02);
  rightBumper.rotation.z = -0.12;
  group.add(rightBumper);

  // 6. Dual Analog Thumbsticks with neon collar rings
  const stickBaseGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.14, 24);
  const stickCapGeo = new THREE.CylinderGeometry(0.18, 0.13, 0.14, 24);
  const ringCollarGeo = new THREE.TorusGeometry(0.21, 0.025, 12, 28);

  [-0.56, 0.56].forEach((xPos) => {
    const stickGroup = new THREE.Group();
    stickGroup.position.set(xPos, -0.16, 0.33);
    const base = new THREE.Mesh(stickBaseGeo, gripMat);
    base.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(stickCapGeo, chromeMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.14;
    const collar = new THREE.Mesh(ringCollarGeo, cyanGlowMat);
    collar.position.z = 0.02;
    stickGroup.add(base, cap, collar);
    group.add(stickGroup);
  });

  // 7. Sculpted Cross D-Pad (Left)
  const dpadGroup = new THREE.Group();
  dpadGroup.position.set(-1.12, 0.14, 0.33);
  const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.1), chromeMat);
  const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.1), chromeMat);
  dpadGroup.add(dpadV, dpadH);
  group.add(dpadGroup);

  // 8. Glowing ABXY Action Buttons (Right)
  const btnGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.09, 20);
  const btnOffsets: Array<[number, number, THREE.Material]> = [
    [0, 0.17, cyanGlowMat],
    [0, -0.17, violetGlowMat],
    [-0.17, 0, violetGlowMat],
    [0.17, 0, cyanGlowMat],
  ];
  btnOffsets.forEach(([ox, oy, mat]) => {
    const btn = new THREE.Mesh(btnGeo, mat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(1.12 + ox, 0.14 + oy, 0.35);
    group.add(btn);
  });

  // 9. Lightbar Strip across top edge
  const lightbar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.08), cyanGlowMat);
  lightbar.position.set(0, 0.68, 0.06);
  group.add(lightbar);

  return group;
}

function buildHolographicCompanion(visorTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x240046,
    roughness: 0.32,
    metalness: 0.72,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x90e0ef,
    roughness: 0.2,
    metalness: 0.85,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    map: visorTex,
    emissive: 0x00b4d8,
    emissiveMap: visorTex,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.2,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x48cae4,
    emissive: 0x48cae4,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.2,
  });

  // Head dome (LatheGeometry silhouette)
  const pts = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.32, -0.32),
    new THREE.Vector2(0.46, -0.05),
    new THREE.Vector2(0.44, 0.26),
    new THREE.Vector2(0.24, 0.44),
    new THREE.Vector2(0.0, 0.47),
  ];
  const headGeo = new THREE.LatheGeometry(pts, 28);
  const head = new THREE.Mesh(headGeo, armorMat);
  head.position.y = 0.48;
  group.add(head);

  // Curved front visor
  const visorGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.28, 28, 1, true, -Math.PI * 0.32, Math.PI * 0.64);
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 0.52, 0.03);
  group.add(visor);

  // Dual antenna ear fins
  const finGeo = new THREE.BoxGeometry(0.09, 0.36, 0.22);
  [-0.5, 0.5].forEach((xPos) => {
    const fin = new THREE.Mesh(finGeo, trimMat);
    fin.position.set(xPos, 0.54, 0);
    group.add(fin);
  });

  // Floating upper torso chassis
  const torsoGeo = new THREE.CylinderGeometry(0.38, 0.2, 0.55, 8);
  const torso = new THREE.Mesh(torsoGeo, armorMat);
  torso.position.y = -0.18;
  group.add(torso);

  // Glowing reactor chest core
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), coreMat);
  core.position.set(0, -0.15, 0.33);
  group.add(core);

  // Halo energy ring
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 12, 32), coreMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.05;
  group.add(halo);

  return group;
}

export function HeroScene3D({ motionPaused, accentMode = "controller" }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const motionPausedRef = useRef(motionPaused);
  const accentModeRef = useRef(accentMode);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    motionPausedRef.current = motionPaused;
  }, [motionPaused]);

  useEffect(() => {
    accentModeRef.current = accentMode;
  }, [accentMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080b18, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 6.4);

    // Three-point + cool/warm contrast studio lighting
    const hemi = new THREE.HemisphereLight(0x90e0ef, 0x240046, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(4, 6, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x00b4d8, 8, 16, 2);
    rimCyan.position.set(-3.5, 1.5, 2.5);
    scene.add(rimCyan);

    const rimPurple = new THREE.PointLight(0x7209b7, 8, 16, 2);
    rimPurple.position.set(3.5, -1.2, 2.0);
    scene.add(rimPurple);

    const touchpadTex = createTouchpadTexture();
    const visorTex = createVisorTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    touchpadTex.anisotropy = maxAniso;
    visorTex.anisotropy = maxAniso;

    // 1. Primary 3D Gaming Controller
    const controllerGroup = buildCompositeController(touchpadTex);
    controllerGroup.position.set(-0.35, -0.15, 0);
    controllerGroup.scale.setScalar(0.92);
    scene.add(controllerGroup);

    // 2. Floating Holographic AI Companion
    const aiBotGroup = buildHolographicCompanion(visorTex);
    aiBotGroup.position.set(1.75, 0.72, -0.55);
    aiBotGroup.scale.setScalar(0.88);
    scene.add(aiBotGroup);

    // 3. Animated Neon Rings
    const ringMatCyan = new THREE.MeshStandardMaterial({
      color: 0x48cae4,
      emissive: 0x00b4d8,
      emissiveIntensity: 1.3,
      roughness: 0.2,
      metalness: 0.8,
    });
    const ringMatViolet = new THREE.MeshStandardMaterial({
      color: 0x9d4edd,
      emissive: 0x7209b7,
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.75,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.025, 12, 72), ringMatCyan);
    outerRing.rotation.set(Math.PI * 0.36, 0.22, 0);
    scene.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.02, 12, 64), ringMatViolet);
    innerRing.rotation.set(-Math.PI * 0.28, -0.3, 0);
    scene.add(innerRing);

    // 4. Rotating 3D Gaming Artifacts (Tactical D20 + Keycap Prism)
    const d20 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: 0x48cae4,
        metalness: 0.82,
        roughness: 0.22,
        emissive: 0x3a0ca3,
        emissiveIntensity: 0.5,
      })
    );
    d20.position.set(-2.3, 1.15, -0.4);
    scene.add(d20);

    const keycapGroup = new THREE.Group();
    const keyBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.26, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x240046, roughness: 0.35, metalness: 0.65 })
    );
    const keyRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.06, 0.5),
      ringMatCyan
    );
    keyRim.position.y = -0.14;
    keycapGroup.add(keyBase, keyRim);
    keycapGroup.position.set(-2.15, -1.2, -0.2);
    scene.add(keycapGroup);

    // 5. Instanced Neon Particle Field (160 particles)
    const particleCount = 160;
    const particleGeo = new THREE.OctahedronGeometry(0.036, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x48cae4,
      emissiveIntensity: 0.8,
      roughness: 0.25,
      metalness: 0.5,
    });
    const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particles.frustumCulled = false;

    const particleSeeds = Array.from({ length: particleCount }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 0.5) * 9.5,
      y: (Math.cos(i * 78.233) * 0.5) * 5.8,
      z: -1.5 - (i % 7) * 0.65,
      speed: 0.35 + (i % 5) * 0.14,
      scale: 0.6 + (i % 4) * 0.25,
      phase: i * 0.7,
    }));

    const paletteHex = [0x48cae4, 0x00b4d8, 0x90e0ef, 0x7209b7];
    for (let i = 0; i < particleCount; i += 1) {
      _color.setHex(paletteHex[i % paletteHex.length]);
      particles.setColorAt(i, _color);
    }
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    particles.computeBoundingSphere();
    scene.add(particles);

    // Pointer parallax tracking
    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    let frameId = 0;
    let disposed = false;
    let lastTimeMs = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== "function") {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(dt: number) {
      const paused = motionPausedRef.current;
      if (!paused) {
        elapsed += dt;
      }

      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 5, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 5, dt);

      const focusCompanion = accentModeRef.current === "companion";
      const targetCtrlX = focusCompanion ? -1.15 : -0.35;
      const targetBotX = focusCompanion ? 0.85 : 1.75;
      controllerGroup.position.x = THREE.MathUtils.damp(controllerGroup.position.x, targetCtrlX, 4, dt);
      aiBotGroup.position.x = THREE.MathUtils.damp(aiBotGroup.position.x, targetBotX, 4, dt);

      // Gentle levitation & orientation
      controllerGroup.position.y = -0.15 + Math.sin(elapsed * 1.4) * 0.11;
      controllerGroup.rotation.y = smoothPointerX * 0.35 + Math.sin(elapsed * 0.7) * 0.22;
      controllerGroup.rotation.x = -0.14 + smoothPointerY * 0.18 + Math.cos(elapsed * 0.8) * 0.05;

      aiBotGroup.position.y = 0.72 + Math.cos(elapsed * 1.8) * 0.12;
      aiBotGroup.rotation.y = -0.32 + smoothPointerX * 0.28 + Math.sin(elapsed * 0.9) * 0.18;

      outerRing.rotation.z = elapsed * 0.24;
      innerRing.rotation.z = -elapsed * 0.32;

      d20.rotation.x = elapsed * 0.45;
      d20.rotation.y = elapsed * 0.6;
      d20.position.y = 1.15 + Math.sin(elapsed * 1.2 + 1) * 0.14;

      keycapGroup.rotation.y = -elapsed * 0.4;
      keycapGroup.rotation.x = Math.sin(elapsed * 0.9) * 0.25;
      keycapGroup.position.y = -1.2 + Math.cos(elapsed * 1.3) * 0.12;

      for (let i = 0; i < particleCount; i += 1) {
        const s = particleSeeds[i];
        _dummy.position.set(
          s.x + Math.sin(elapsed * s.speed + s.phase) * 0.25,
          s.y + Math.cos(elapsed * s.speed * 0.8 + s.phase) * 0.22,
          s.z
        );
        _dummy.rotation.set(elapsed * s.speed, elapsed * 0.5, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    }

    // Initial synchronous draw so first frame is never empty
    updateScene(0.016);
    renderer.render(scene, camera);

    function tick() {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
      lastTimeMs = nowMs;
      updateScene(dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      touchpadTex.dispose();
      visorTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        data-testid="hero-3d-fallback"
        className="w-full h-full flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#240046] via-[#3A0CA3]/60 to-[#080B18] border border-[#48CAE4]/25 p-6 text-center"
      >
        <div>
          <p className="font-display text-lg font-bold text-[#90E0EF]">GAMEVERSE 3D Deck</p>
          <p className="text-sm text-white/75 mt-1">Interactive 3D scene standby mode active.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="w-full h-full relative select-none"
      aria-label="Interactive 3D Gaming Controller and Holographic AI Companion"
    />
  );
}
