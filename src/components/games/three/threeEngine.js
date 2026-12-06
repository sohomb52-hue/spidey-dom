import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Detect software WebGL rasterizers (SwiftShader, llvmpipe, WARP)
 * so we adapt pixel ratio, shadows, and instance density cleanly.
 */
export function detectSoftwareWebGL(renderer) {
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

/**
 * Create a production-configured Three.js WebGLRenderer with dark Manhattan fog,
 * RoomEnvironment reflections, crimson Spider-Verse rim lighting, and resize/context hooks.
 */
export function createSpiderVerseStage(container, options = {}) {
  const {
    fov = 56,
    near = 0.2,
    far = 360,
    backgroundColor = 0x07070b,
    fogDensity = 0.011,
    cameraPos = [0, 6, 18],
    lookAt = [0, 3, 0],
  } = options;

  const width = Math.max(container.clientWidth || 800, 300);
  const height = Math.max(container.clientHeight || 450, 260);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });

  const isSoftwareGl = detectSoftwareWebGL(renderer);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (!isSoftwareGl) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(backgroundColor);
  scene.fog = new THREE.FogExp2(backgroundColor, fogDensity);

  const camera = new THREE.PerspectiveCamera(fov, width / height, near, far);
  camera.position.set(cameraPos[0], cameraPos[1], cameraPos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);

  // Studio environment reflections for metallic gliders, lenses, and armor
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Three-point Spider-Verse lighting rig: moonlight fill + crimson key rim + warm street bounce
  const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x09070d, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xf2efe6, 1.55);
  keyLight.position.set(14, 24, 18);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 90;
    keyLight.shadow.camera.left = -28;
    keyLight.shadow.camera.right = 28;
    keyLight.shadow.camera.top = 28;
    keyLight.shadow.camera.bottom = -28;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const crimsonRim = new THREE.DirectionalLight(0xff3b2f, 2.35);
  crimsonRim.position.set(-18, 16, -22);
  scene.add(crimsonRim);

  const cityAccentLight = new THREE.PointLight(0xff3b2f, 3.2, 65, 1.4);
  cityAccentLight.position.set(0, 10, 6);
  scene.add(cityAccentLight);

  const cyanAccentLight = new THREE.PointLight(0x38bdf8, 2.2, 55, 1.5);
  cyanAccentLight.position.set(12, 8, -10);
  scene.add(cyanAccentLight);

  // Responsive ResizeObserver
  const handleResize = () => {
    const w = Math.max(container.clientWidth || 320, 260);
    const h = Math.max(container.clientHeight || 360, 220);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
  };

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', handleResize);

  // WebGL context loss safety handlers
  let contextLost = false;
  const onContextLost = (e) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const dispose = () => {
    if (resizeObserver) resizeObserver.disconnect();
    window.removeEventListener('resize', handleResize);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m) continue;
          if (m.map) m.map.dispose();
          if (m.emissiveMap) m.emissiveMap.dispose();
          if (m.roughnessMap) m.roughnessMap.dispose();
          m.dispose();
        }
      }
    });

    envTarget.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    renderer,
    scene,
    camera,
    isSoftwareGl,
    lights: {
      hemiLight,
      keyLight,
      crimsonRim,
      cityAccentLight,
      cyanAccentLight,
    },
    isContextLost: () => contextLost,
    dispose,
  };
}
