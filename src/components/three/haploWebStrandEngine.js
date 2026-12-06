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
  grad.addColorStop(0, '#f2efe6');
  grad.addColorStop(0.24, colorHex);
  grad.addColorStop(0.58, `${colorHex}55`);
  grad.addColorStop(1, 'rgba(5, 5, 7, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Animated Crimson Spider-Emblem Wireframe Stage on Pitch Obsidian Black.
 * Scrubs orbital camera smoothly based on page scroll while reacting gently to cursor parallax.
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
  scene.fog = new THREE.FogExp2(0x050507, 0.022);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);

  // Subtle environment reflections for obsidian facets
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Crimson & Obsidian Three-Point Lighting
  const ambientLight = new THREE.AmbientLight(0xdc2626, 0.42);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf2efe6, 1.1);
  keyLight.position.set(10, 14, 16);
  scene.add(keyLight);

  const crimsonRim = new THREE.DirectionalLight(0xff3b2f, 2.2);
  crimsonRim.position.set(-14, -8, -10);
  scene.add(crimsonRim);

  const orbitCrimsonLight = new THREE.PointLight(0xff3b2f, 3.2, 42, 1.3);
  orbitCrimsonLight.position.set(5, 3, 7);
  scene.add(orbitCrimsonLight);

  // Disposable resource registries
  const disposableGeometries = [];
  const disposableMaterials = [];
  const disposableTextures = [];

  // Master Spider-Emblem Group
  const emblemRoot = new THREE.Group();
  emblemRoot.rotation.x = 0.08;
  scene.add(emblemRoot);

  const spiderRig = new THREE.Group();
  emblemRoot.add(spiderRig);

  // Dark obsidian interior core so front wireframe lines read sharply over depth
  const obsidianCoreMat = new THREE.MeshPhysicalMaterial({
    color: 0x070709,
    emissive: 0x1a0305,
    emissiveIntensity: 0.5,
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const primaryWireMat = new THREE.LineBasicMaterial({
    color: 0xff3b2f,
    transparent: true,
    opacity: 0.92,
  });

  const secondaryWireMat = new THREE.LineBasicMaterial({
    color: 0xdc2626,
    transparent: true,
    opacity: 0.46,
  });

  const legTubeMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x991b1b,
    emissiveIntensity: 0.75,
    wireframe: true,
    transparent: true,
    opacity: 0.85,
  });

  const boneWireMat = new THREE.LineBasicMaterial({
    color: 0xf2efe6,
    transparent: true,
    opacity: 0.35,
  });

  disposableMaterials.push(obsidianCoreMat, primaryWireMat, secondaryWireMat, legTubeMat, boneWireMat);

  // 1. Spider Cephalothorax (Head/Thorax) Extruded Faceted Emblem Shape
  const thoraxShape = new THREE.Shape();
  thoraxShape.moveTo(0, 1.45);
  thoraxShape.lineTo(0.46, 0.95);
  thoraxShape.lineTo(0.42, 0.28);
  thoraxShape.lineTo(0, 0.05);
  thoraxShape.lineTo(-0.42, 0.28);
  thoraxShape.lineTo(-0.46, 0.95);
  thoraxShape.closePath();

  const extrudeCfg = {
    depth: 0.45,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  };

  const thoraxGeo = new THREE.ExtrudeGeometry(thoraxShape, extrudeCfg);
  thoraxGeo.translate(0, 0, -0.225);
  const thoraxWireGeo = new THREE.WireframeGeometry(thoraxGeo);
  const thoraxEdgesGeo = new THREE.EdgesGeometry(thoraxGeo, 15);
  disposableGeometries.push(thoraxGeo, thoraxWireGeo, thoraxEdgesGeo);

  spiderRig.add(new THREE.Mesh(thoraxGeo, obsidianCoreMat));
  spiderRig.add(new THREE.LineSegments(thoraxWireGeo, secondaryWireMat));
  spiderRig.add(new THREE.LineSegments(thoraxEdgesGeo, primaryWireMat));

  // 2. Sharp Mandibles / Fangs
  const fangPts = [
    new THREE.Vector3(-0.18, 1.38, 0.05),
    new THREE.Vector3(-0.36, 1.86, 0.12),
    new THREE.Vector3(-0.08, 1.5, 0.08),
    new THREE.Vector3(0.18, 1.38, 0.05),
    new THREE.Vector3(0.36, 1.86, 0.12),
    new THREE.Vector3(0.08, 1.5, 0.08),
  ];
  const fangGeo = new THREE.BufferGeometry().setFromPoints([
    fangPts[0], fangPts[1],
    fangPts[1], fangPts[2],
    fangPts[3], fangPts[4],
    fangPts[4], fangPts[5],
  ]);
  disposableGeometries.push(fangGeo);
  spiderRig.add(new THREE.LineSegments(fangGeo, primaryWireMat));

  // 3. Pointed Faceted Spider Abdomen
  const abdomenShape = new THREE.Shape();
  abdomenShape.moveTo(0, 0.0);
  abdomenShape.lineTo(0.74, -0.58);
  abdomenShape.lineTo(0.84, -1.48);
  abdomenShape.lineTo(0.38, -2.42);
  abdomenShape.lineTo(0, -3.15);
  abdomenShape.lineTo(-0.38, -2.42);
  abdomenShape.lineTo(-0.84, -1.48);
  abdomenShape.lineTo(-0.74, -0.58);
  abdomenShape.closePath();

  const abdomenGeo = new THREE.ExtrudeGeometry(abdomenShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  abdomenGeo.translate(0, 0, -0.31);
  const abdomenWireGeo = new THREE.WireframeGeometry(abdomenGeo);
  const abdomenEdgesGeo = new THREE.EdgesGeometry(abdomenGeo, 14);
  disposableGeometries.push(abdomenGeo, abdomenWireGeo, abdomenEdgesGeo);

  spiderRig.add(new THREE.Mesh(abdomenGeo, obsidianCoreMat));
  spiderRig.add(new THREE.LineSegments(abdomenWireGeo, secondaryWireMat));
  spiderRig.add(new THREE.LineSegments(abdomenEdgesGeo, primaryWireMat));

  // 4. Glow Node Sprites for Joints & Tips
  const crimsonTex = createGlowSpriteTexture('#ff3b2f');
  const boneTex = createGlowSpriteTexture('#f2efe6');
  if (crimsonTex) disposableTextures.push(crimsonTex);
  if (boneTex) disposableTextures.push(boneTex);

  const crimsonSpriteMat = new THREE.SpriteMaterial({
    map: crimsonTex,
    color: 0xff3b2f,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const boneSpriteMat = new THREE.SpriteMaterial({
    map: boneTex,
    color: 0xf2efe6,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMaterials.push(crimsonSpriteMat, boneSpriteMat);

  // 5. Eight Articulated 3D Spatial Spider Legs (Wireframe Tubes + Core Spine)
  const legBlueprints = [
    // Upper pair
    [[0.4, 0.85, 0.05], [1.45, 1.55, 0.38], [2.45, 2.85, 0.18], [2.75, 4.35, -0.25]],
    // Upper-mid pair
    [[0.46, 0.56, 0.05], [1.85, 0.82, 0.45], [3.35, 1.35, 0.12], [4.05, 2.65, -0.35]],
    // Lower-mid pair
    [[0.46, 0.25, 0.02], [1.95, -0.25, 0.42], [3.45, -1.35, 0.06], [4.15, -2.95, -0.4]],
    // Lower rear pair
    [[0.36, -0.05, -0.02], [1.55, -1.15, 0.32], [2.55, -2.85, 0.0], [2.95, -4.55, -0.45]],
  ];

  legBlueprints.forEach((pts, legIdx) => {
    for (const sign of [-1, 1]) {
      const vecPts = pts.map(([x, y, z]) => new THREE.Vector3(x * sign, y, z));
      const curve = new THREE.CatmullRomCurve3(vecPts);
      const tubeGeo = new THREE.TubeGeometry(curve, isSoftwareGl ? 18 : 28, 0.075, 5, false);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
      disposableGeometries.push(tubeGeo, lineGeo);

      spiderRig.add(new THREE.Mesh(tubeGeo, legTubeMat));
      spiderRig.add(new THREE.Line(lineGeo, primaryWireMat));

      // Joint sprites at knee and tip
      const kneeSprite = new THREE.Sprite(legIdx % 2 === 0 ? crimsonSpriteMat : boneSpriteMat);
      kneeSprite.position.copy(vecPts[1]);
      kneeSprite.scale.setScalar(0.52);
      spiderRig.add(kneeSprite);

      const tipSprite = new THREE.Sprite(crimsonSpriteMat);
      tipSprite.position.copy(vecPts[3]);
      tipSprite.scale.setScalar(0.65);
      spiderRig.add(tipSprite);
    }
  });

  // 6. Concentric Orbital Octagonal Web Wireframe Rings Behind Emblem
  const webRingGroup = new THREE.Group();
  webRingGroup.position.z = -1.35;
  emblemRoot.add(webRingGroup);

  const ringRadii = [3.6, 5.8, 8.2, 11.0];
  const ringSides = 12;

  ringRadii.forEach((r, idx) => {
    const pts = [];
    for (let s = 0; s <= ringSides; s++) {
      const a = (s / ringSides) * Math.PI * 2;
      const wobble = Math.sin(a * 6) * 0.14;
      pts.push(new THREE.Vector3(Math.cos(a) * (r + wobble), Math.sin(a) * (r + wobble), (idx % 2 === 0 ? 0.15 : -0.15)));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(pts);
    disposableGeometries.push(ringGeo);
    webRingGroup.add(new THREE.Line(ringGeo, idx % 2 === 0 ? secondaryWireMat : boneWireMat));
  });

  // Radial Web Spokes connecting inner core to outer wireframe halo
  const spokePts = [];
  for (let s = 0; s < ringSides; s++) {
    const a = (s / ringSides) * Math.PI * 2;
    spokePts.push(
      new THREE.Vector3(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0),
      new THREE.Vector3(Math.cos(a) * 12.2, Math.sin(a) * 12.2, -0.3)
    );
  }
  const spokeGeo = new THREE.BufferGeometry().setFromPoints(spokePts);
  disposableGeometries.push(spokeGeo);
  webRingGroup.add(new THREE.LineSegments(spokeGeo, secondaryWireMat));

  // 7. Ambient Crimson & Bone-White Embers
  const dustCount = isSoftwareGl ? 100 : 190;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const cCrimson = new THREE.Color(0xff3b2f);
  const cBone = new THREE.Color(0xf2efe6);

  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 28;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 22;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    const col = i % 3 === 0 ? cBone : cCrimson;
    dustColors[i * 3] = col.r;
    dustColors[i * 3 + 1] = col.g;
    dustColors[i * 3 + 2] = col.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableGeometries.push(dustGeo);
  disposableMaterials.push(dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // Scroll-scrubbed Orbital Camera Flight around the Crimson Spider Emblem
  const cameraPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.2, 13.8),
    new THREE.Vector3(4.6, 1.4, 11.4),
    new THREE.Vector3(-4.2, -1.2, 10.6),
    new THREE.Vector3(0.8, -0.4, 13.2),
  ]);

  const lookPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.35, 0),
    new THREE.Vector3(0.3, -0.2, 0),
    new THREE.Vector3(-0.3, -0.5, 0),
    new THREE.Vector3(0, -0.35, 0),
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
    contextLost: false,
  };

  // Pre-allocated zero-GC helpers
  const _targetCamPos = new THREE.Vector3();
  const _targetLookPos = new THREE.Vector3();

  const applyFrame = (elapsedSec, dt) => {
    if (state.contextLost) return;

    const lerpSpeed = reducedMotion ? 1 : Math.min(1, dt * 6.0);
    state.scrollCurrent += (state.scrollTarget - state.scrollCurrent) * lerpSpeed;
    state.smoothPointerX += (state.pointerX - state.smoothPointerX) * (dt * 4.5);
    state.smoothPointerY += (state.pointerY - state.smoothPointerY) * (dt * 4.5);

    const u = THREE.MathUtils.clamp(state.scrollCurrent, 0, 1);
    cameraPath.getPointAt(u, _targetCamPos);
    lookPath.getPointAt(u, _targetLookPos);

    if (!reducedMotion) {
      _targetCamPos.x += state.smoothPointerX * 1.1;
      _targetCamPos.y += state.smoothPointerY * 0.7;

      // Subtle wireframe emblem breathing & parallax rotation
      spiderRig.rotation.y = Math.sin(elapsedSec * 0.32) * 0.24 + state.smoothPointerX * 0.22;
      spiderRig.rotation.x = Math.cos(elapsedSec * 0.25) * 0.09 - state.smoothPointerY * 0.14;
      spiderRig.position.y = Math.sin(elapsedSec * 0.65) * 0.18;

      webRingGroup.rotation.z = elapsedSec * 0.06;
      dustPoints.rotation.y = -elapsedSec * 0.025;

      orbitCrimsonLight.position.set(
        Math.cos(elapsedSec * 0.55) * 6,
        Math.sin(elapsedSec * 0.45) * 4,
        6.5
      );
    } else {
      spiderRig.rotation.y = 0.18;
      spiderRig.rotation.x = 0.04;
      webRingGroup.rotation.z = 0.12;
    }

    camera.position.copy(_targetCamPos);
    camera.lookAt(_targetLookPos);

    renderer.render(scene, camera);
  };

  // Initial draw
  applyFrame(0, 0.016);

  let animId = 0;
  let lastTime = performance.now();
  const startTime = lastTime;

  const afterDraw = (cb) => {
    const gl = renderer.getContext();
    if (!gl || !gl.fenceSync) {
      animId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (state.disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        animId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        animId = window.setTimeout(cb, 80);
      }
    };
    animId = window.setTimeout(poll, 5);
  };

  const tick = (now = performance.now()) => {
    if (state.disposed) return;

    if (!state.paused && !document.hidden && !reducedMotion && !state.contextLost) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;
      applyFrame(elapsed, dt);
    }

    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      animId = requestAnimationFrame(tick);
    }
  };

  if (!reducedMotion) {
    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      animId = requestAnimationFrame(tick);
    }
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

  const handleContextLost = (e) => {
    e.preventDefault();
    state.contextLost = true;
  };
  const handleContextRestored = () => {
    state.contextLost = false;
    lastTime = performance.now();
    applyFrame(0, 0.016);
  };

  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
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
      clearTimeout(animId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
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
