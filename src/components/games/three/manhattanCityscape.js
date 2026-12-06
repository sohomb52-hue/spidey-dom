import * as THREE from 'three';

/**
 * Generates a crisp procedural dark Manhattan skyscraper facade texture
 * with lit amber/cyan/crimson windows and subtle Spider-Verse architectural grid lines.
 */
export function createSkyscraperWindowTexture(accentHex = '#ff3b2f', wallHex = '#0c0e17') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical structural ribs
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.fillRect(x, 0, 2, canvas.height);
  }

  // Lit skyscraper windows grid
  const cols = 8;
  const rows = 24;
  const padX = 8;
  const padY = 6;
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;

  for (let r = 1; r < rows - 1; r++) {
    const floorLitBias = Math.random();
    for (let c = 0; c < cols; c++) {
      const roll = Math.random();
      const isLit = roll > 0.45 && floorLitBias > 0.18;
      const wx = c * cellW + padX * 0.5;
      const wy = r * cellH + padY * 0.5;
      const ww = cellW - padX;
      const wh = cellH - padY;

      if (isLit) {
        if (roll > 0.92) {
          ctx.fillStyle = accentHex;
        } else if (roll > 0.72) {
          ctx.fillStyle = '#38bdf8';
        } else {
          ctx.fillStyle = '#fde68a';
        }
      } else {
        ctx.fillStyle = '#151928';
      }
      ctx.fillRect(wx, wy, ww, wh);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a rooftop helipad / tactical concrete surface texture.
 */
export function createRooftopConcreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#11131c';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle panel seams
  ctx.strokeStyle = 'rgba(242, 239, 230, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Crimson hazard border & Spider radar ring
  ctx.strokeStyle = '#ff3b2f';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 476, 476);

  ctx.strokeStyle = 'rgba(255, 59, 47, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 175, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a reusable Manhattan rooftop water tower (cylindrical tank + conical roof + 4 steel legs).
 */
export function createWaterTowerGroup(accentColor = 0xff3b2f) {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x262b38,
    metalness: 0.75,
    roughness: 0.35,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b261c,
    roughness: 0.8,
    metalness: 0.1,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });

  const legGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6);
  const offsets = [
    [-0.7, -0.7],
    [0.7, -0.7],
    [-0.7, 0.7],
    [0.7, 0.7],
  ];
  for (const [lx, lz] of offsets) {
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(lx, 1.1, lz);
    group.add(leg);
  }

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.9, 14), woodMat);
  tank.position.y = 3.05;
  group.add(tank);

  const band = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.05, 6, 16), trimMat);
  band.rotation.x = Math.PI / 2;
  band.position.y = 2.6;
  group.add(band);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.22, 0.95, 14), steelMat);
  roof.position.y = 4.45;
  group.add(roof);

  return group;
}

/**
 * Builds an instanced dark Manhattan background skyline surrounding a playfield,
 * plus crimson rooftop beacons that subtly pulse without cluttering draw calls.
 */
export function buildManhattanSkylineBackdrop(scene, options = {}) {
  const {
    count = 64,
    minRadius = 28,
    maxRadius = 96,
    centerZOffset = -18,
    baseY = -28,
    minHeight = 26,
    maxHeight = 76,
    accentHex = '#ff3b2f',
  } = options;

  const group = new THREE.Group();
  const windowTex = createSkyscraperWindowTexture(accentHex, '#0b0e18');
  windowTex.repeat.set(1, 2);

  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  const towerMat = new THREE.MeshStandardMaterial({
    map: windowTex,
    emissiveMap: windowTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.42,
    roughness: 0.65,
    metalness: 0.35,
  });

  const towers = new THREE.InstancedMesh(towerGeo, towerMat, count);
  const dummy = new THREE.Object3D();

  const beaconGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const beaconMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(accentHex) });
  const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, Math.floor(count / 2));

  let beaconIdx = 0;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    const radius = minRadius + Math.random() * (maxRadius - minRadius);
    const w = 5.5 + Math.random() * 8.5;
    const d = 5.5 + Math.random() * 8.5;
    const h = minHeight + Math.random() * (maxHeight - minHeight);

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius + centerZOffset;

    dummy.position.set(x, baseY + h * 0.5, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, (i % 4) * (Math.PI * 0.5), 0);
    dummy.updateMatrix();
    towers.setMatrixAt(i, dummy.matrix);

    if (i % 2 === 0 && beaconIdx < beacons.count) {
      dummy.position.set(x, baseY + h + 0.8, z);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      beacons.setMatrixAt(beaconIdx, dummy.matrix);
      beaconIdx++;
    }
  }

  towers.instanceMatrix.needsUpdate = true;
  beacons.instanceMatrix.needsUpdate = true;
  group.add(towers);
  group.add(beacons);
  scene.add(group);

  return { group, towers, beacons, beaconMat };
}
