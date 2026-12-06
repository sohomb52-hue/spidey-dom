import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function detectSoftwareWebGL(renderer) {
  try {
    const gl = renderer.getContext();
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    return /swiftshader|llvmpipe|softpipe|warp|microsoft basic render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function createGlowSpriteTexture(colorHex) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.22, colorHex);
  grad.addColorStop(0.55, `${colorHex}55`);
  grad.addColorStop(1, 'rgba(6, 11, 20, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Haplo-inspired pinned WebGL background stage rendered with a 3D Spider-Man Web Double-Helix.
 * Scrubs camera smoothly along the diagonal silk lattice based on scroll progress.
 */
export function createHaploWebStage(container, options = {}) {
  if (!container) return null;

  const reducedMotion = Boolean(options.reducedMotion);

  const width = Math.max(container.clientWidth || window.innerWidth || 1280, 320);
  const height = Math.max(container.clientHeight || window.innerHeight || 720, 320);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const isSoftwareGl = detectSoftwareWebGL(renderer);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.pointerEvents = 'none';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060b14, 0.022);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);

  // Environment reflections for dark silk cables
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Lighting matching Haplo's luminous abyssal navy + amber/cyan contrast
  const ambientLight = new THREE.AmbientLight(0x8fc3e6, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(12, 16, 14);
  scene.add(keyLight);

  const cyanRim = new THREE.DirectionalLight(0x8fc3e6, 1.6);
  cyanRim.position.set(-14, -8, -10);
  scene.add(cyanRim);

  const amberRim = new THREE.PointLight(0xffb02e, 2.4, 48, 1.4);
  amberRim.position.set(6, 4, 8);
  scene.add(amberRim);

  // Diagonal Master Root Group (Haplo signature tilted strand composition)
  const webHelixGroup = new THREE.Group();
  webHelixGroup.rotation.z = -0.52;
  webHelixGroup.rotation.x = 0.14;
  scene.add(webHelixGroup);

  const strandRotor = new THREE.Group();
  webHelixGroup.add(strandRotor);

  // Shared Geometries & Materials for clean disposal
  const disposableGeometries = [];
  const disposableMaterials = [];
  const disposableTextures = [];

  const radius = 2.65;
  const totalHeight = 32;
  const turns = 3.2;
  const tubularSegments = isSoftwareGl ? 96 : 168;

  const strandPointsA = [];
  const strandPointsB = [];
  const axisPoints = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * totalHeight;
    strandPointsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    strandPointsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
    axisPoints.push(new THREE.Vector3(0, y, 0));
  }

  const curveA = new THREE.CatmullRomCurve3(strandPointsA);
  const curveB = new THREE.CatmullRomCurve3(strandPointsB);
  const axisCurve = new THREE.CatmullRomCurve3(axisPoints);

  const primarySilkMat = new THREE.MeshPhysicalMaterial({
    color: 0x162b4d,
    emissive: 0x081529,
    emissiveIntensity: 0.45,
    metalness: 0.45,
    roughness: 0.26,
    clearcoat: 1.0,
    clearcoatRoughness: 0.18,
  });
  disposableMaterials.push(primarySilkMat);

  const fineSilkMat = new THREE.MeshStandardMaterial({
    color: 0x8fc3e6,
    emissive: 0x3b7aa8,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.42,
    roughness: 0.35,
    metalness: 0.3,
  });
  disposableMaterials.push(fineSilkMat);

  const centerThreadMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x8fc3e6,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.24,
  });
  disposableMaterials.push(centerThreadMat);

  const tubeGeoA = new THREE.TubeGeometry(curveA, isSoftwareGl ? 80 : 140, 0.085, 8, false);
  const tubeGeoB = new THREE.TubeGeometry(curveB, isSoftwareGl ? 80 : 140, 0.085, 8, false);
  const axisGeo = new THREE.TubeGeometry(axisCurve, 48, 0.022, 6, false);
  disposableGeometries.push(tubeGeoA, tubeGeoB, axisGeo);

  strandRotor.add(new THREE.Mesh(tubeGeoA, primarySilkMat));
  strandRotor.add(new THREE.Mesh(tubeGeoB, primarySilkMat));
  strandRotor.add(new THREE.Mesh(axisGeo, centerThreadMat));

  // Interwoven Radial Spiderweb Rungs + Polygonal Concentric Web Rings
  const nodeSteps = isSoftwareGl ? 24 : 36;
  const rungGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 5);
  disposableGeometries.push(rungGeo);

  const cyanTex = createGlowSpriteTexture('#8fc3e6');
  const amberTex = createGlowSpriteTexture('#ffb02e');
  if (cyanTex) disposableTextures.push(cyanTex);
  if (amberTex) disposableTextures.push(amberTex);

  const cyanSpriteMat = new THREE.SpriteMaterial({
    map: cyanTex,
    color: 0x8fc3e6,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const amberSpriteMat = new THREE.SpriteMaterial({
    map: amberTex,
    color: 0xffb02e,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMaterials.push(cyanSpriteMat, amberSpriteMat);

  const webRingMat = new THREE.LineBasicMaterial({
    color: 0x8fc3e6,
    transparent: true,
    opacity: 0.24,
  });
  disposableMaterials.push(webRingMat);

  const nodeGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const cyanNodeMat = new THREE.MeshBasicMaterial({ color: 0x8fc3e6 });
  const amberNodeMat = new THREE.MeshBasicMaterial({ color: 0xffb02e });
  disposableGeometries.push(nodeGeo);
  disposableMaterials.push(cyanNodeMat, amberNodeMat);

  const upVec = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= nodeSteps; i++) {
    const t = i / nodeSteps;
    const pA = curveA.getPointAt(t);
    const pB = curveB.getPointAt(t);
    const center = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);

    // Cross-web silk rung connecting both strands
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const dist = dir.length();
    const rungMesh = new THREE.Mesh(rungGeo, fineSilkMat);
    rungMesh.position.copy(center);
    rungMesh.scale.set(1, dist, 1);
    rungMesh.quaternion.setFromUnitVectors(upVec, dir.clone().normalize());
    strandRotor.add(rungMesh);

    // Every 3rd step: weave an octagonal concentric Spider-Web ring perpendicular to axis
    if (i % 3 === 0) {
      const ringSides = 8;
      const ringRadius = radius * 0.88;
      const ringPoints = [];
      const phaseAngle = t * Math.PI * 2 * turns;
      for (let s = 0; s <= ringSides; s++) {
        const theta = phaseAngle + (s / ringSides) * Math.PI * 2;
        ringPoints.push(
          new THREE.Vector3(
            Math.cos(theta) * ringRadius,
            pA.y,
            Math.sin(theta) * ringRadius
          )
        );
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPoints);
      disposableGeometries.push(ringGeo);
      strandRotor.add(new THREE.Line(ringGeo, webRingMat));

      // Diagonal radial web spoke from spine to adjacent ring corner
      const spokePoints = [
        new THREE.Vector3(0, pA.y, 0),
        ringPoints[1],
        new THREE.Vector3(0, pA.y, 0),
        ringPoints[5],
      ];
      const spokeGeo = new THREE.BufferGeometry().setFromPoints(spokePoints);
      disposableGeometries.push(spokeGeo);
      strandRotor.add(new THREE.LineSegments(spokeGeo, webRingMat));
    }

    // Glowing intersection nodes alternating cyan & amber
    const useAmberA = i % 2 === 0;
    const nodeA = new THREE.Mesh(nodeGeo, useAmberA ? amberNodeMat : cyanNodeMat);
    nodeA.position.copy(pA);
    strandRotor.add(nodeA);

    const spriteA = new THREE.Sprite(useAmberA ? amberSpriteMat : cyanSpriteMat);
    spriteA.position.copy(pA);
    spriteA.scale.setScalar(useAmberA ? 0.72 : 0.62);
    strandRotor.add(spriteA);

    const nodeB = new THREE.Mesh(nodeGeo, !useAmberA ? amberNodeMat : cyanNodeMat);
    nodeB.position.copy(pB);
    strandRotor.add(nodeB);

    const spriteB = new THREE.Sprite(!useAmberA ? amberSpriteMat : cyanSpriteMat);
    spriteB.position.copy(pB);
    spriteB.scale.setScalar(!useAmberA ? 0.72 : 0.62);
    strandRotor.add(spriteB);
  }

  // Ambient floating silk sparks / embers
  const dustCount = isSoftwareGl ? 120 : 220;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 26;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 32;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0x8fc3e6,
    size: 0.065,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableGeometries.push(dustGeo);
  disposableMaterials.push(dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // Smooth Catmull-Rom Camera Trajectory across the 4 hero beats (scrubbed on scroll 0..1)
  const cameraPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 2.2, 13.5),
    new THREE.Vector3(4.2, -1.5, 9.6),
    new THREE.Vector3(-4.0, -5.2, 8.8),
    new THREE.Vector3(1.2, -9.8, 12.2),
  ]);

  const lookPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 0.5, 0),
    new THREE.Vector3(-0.6, -2.0, 0),
    new THREE.Vector3(0.6, -5.4, 0),
    new THREE.Vector3(0.0, -9.2, 0),
  ]);

  const state = {
    scrollTarget: 0,
    scrollCurrent: 0,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    paused: false,
    disposed: false,
  };

  const targetCamPos = new THREE.Vector3();
  const targetLookPos = new THREE.Vector3();

  const applyFrame = (elapsedSec, dt) => {
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, dt * 6.5);
    state.scrollCurrent += (state.scrollTarget - state.scrollCurrent) * lerpSpeed;
    state.smoothPointerX += (state.pointerX - state.smoothPointerX) * (dt * 4.5);
    state.smoothPointerY += (state.pointerY - state.smoothPointerY) * (dt * 4.5);

    const u = THREE.MathUtils.clamp(state.scrollCurrent, 0, 1);
    cameraPath.getPointAt(u, targetCamPos);
    lookPath.getPointAt(u, targetLookPos);

    if (!reducedMotion) {
      targetCamPos.x += state.smoothPointerX * 0.85;
      targetCamPos.y += state.smoothPointerY * 0.55;
      strandRotor.rotation.y = elapsedSec * 0.14 + u * Math.PI * 0.85;
      dustPoints.rotation.y = -elapsedSec * 0.03;
    } else {
      strandRotor.rotation.y = 0.45;
    }

    camera.position.copy(targetCamPos);
    camera.lookAt(targetLookPos);
    amberRim.position.set(
      Math.cos(elapsedSec * 0.4) * 5,
      targetLookPos.y + 3,
      6
    );

    renderer.render(scene, camera);
  };

  // Initial static draw so frame 0 is sharp even under reduced motion
  applyFrame(0, 0.016);

  let animId = 0;
  let lastTime = performance.now();
  const startTime = lastTime;

  const tick = (now) => {
    if (state.disposed) return;
    animId = requestAnimationFrame(tick);
    if (state.paused || document.hidden || reducedMotion) return;

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const elapsed = (now - startTime) / 1000;
    applyFrame(elapsed, dt);
  };

  if (!reducedMotion) {
    animId = requestAnimationFrame(tick);
  }

  const handleResize = () => {
    if (state.disposed) return;
    const w = Math.max(container.clientWidth || window.innerWidth || 320, 320);
    const h = Math.max(container.clientHeight || window.innerHeight || 320, 320);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    if (reducedMotion || state.paused) {
      applyFrame(0, 0.016);
    }
  };

  window.addEventListener('resize', handleResize);

  const handleVisibility = () => {
    lastTime = performance.now();
  };
  document.addEventListener('visibilitychange', handleVisibility);

  return {
    setScrollProgress(p) {
      state.scrollTarget = THREE.MathUtils.clamp(p, 0, 1);
      if (reducedMotion && !state.paused && !state.disposed) {
        applyFrame(0, 1);
      }
    },
    setPointer(nx, ny) {
      state.pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      state.pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    setPaused(isPaused) {
      state.paused = Boolean(isPaused);
      if (!state.paused) {
        lastTime = performance.now();
      }
    },
    dispose() {
      state.disposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
