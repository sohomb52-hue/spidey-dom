import * as THREE from 'three';

/**
 * Builds an articulated composite 3D Spider-Man figure with variant costume traits.
 * Supports dynamic pose animation in WebSwing, SpiderSense, and 360° inspection in SpiderId.
 */
export function createSpiderManFigure(variantId = 'peter-616', options = {}) {
  const { scale = 1 } = options;
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Palette per Spider-Verse variant
  const palettes = {
    'peter-616': { primary: 0xdc2626, secondary: 0x1d4ed8, trim: 0x111827, eyes: 0xf8fafc },
    'miles-1610': { primary: 0x111318, secondary: 0xdc2626, trim: 0xef4444, eyes: 0xfef2f2 },
    'gwen-65': { primary: 0xf8fafc, secondary: 0x111318, trim: 0xec4899, eyes: 0x38bdf8 },
    'miguel-928': { primary: 0x0f172a, secondary: 0xdc2626, trim: 0xef4444, eyes: 0xff3b2f },
    'noir-90214': { primary: 0x18181b, secondary: 0x27272a, trim: 0x71717a, eyes: 0xfef3c7 },
    'punk-138': { primary: 0x1e293b, secondary: 0xdc2626, trim: 0xfacc15, eyes: 0xffffff },
    'pavitr-50101': { primary: 0xdc2626, secondary: 0x0284c7, trim: 0xfacc15, eyes: 0xfef9c3 },
    'peni-14512': { primary: 0xe11d48, secondary: 0xf8fafc, trim: 0x38bdf8, eyes: 0x38bdf8 },
  };
  const pal = palettes[variantId] || palettes['peter-616'];

  const primaryMat = new THREE.MeshStandardMaterial({
    color: pal.primary,
    roughness: 0.42,
    metalness: variantId === 'peni-14512' || variantId === 'miguel-928' ? 0.55 : 0.18,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: pal.secondary,
    roughness: 0.48,
    metalness: 0.2,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: pal.trim,
    roughness: 0.35,
    metalness: 0.65,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: pal.eyes,
    emissive: pal.eyes,
    emissiveIntensity: 0.55,
    roughness: 0.15,
  });

  // Body pivot for crouch / jump / swing lean
  const body = new THREE.Group();
  root.add(body);

  // Chest & waist
  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.3, variantId === 'peni-14512' ? 0.95 : 0.85, 10),
    primaryMat
  );
  chest.position.y = 1.28;
  chest.castShadow = true;
  body.add(chest);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.32, 10), secondaryMat);
  pelvis.position.y = 0.82;
  body.add(pelvis);

  // Chest Spider Emblem
  const emblem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    trimMat
  );
  emblem.scale.set(1.1, 1.4, 0.35);
  emblem.position.set(0, 1.34, 0.37);
  body.add(emblem);

  // Head & expressive lenses
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.98, 0);
  body.add(headGroup);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(variantId === 'peni-14512' ? 0.36 : 0.29, 16, 14),
    variantId === 'gwen-65' ? primaryMat : primaryMat
  );
  skull.scale.set(0.95, 1.08, 1.0);
  skull.castShadow = true;
  headGroup.add(skull);

  // Left & Right Mask Lenses
  const lensGeo = new THREE.BoxGeometry(0.13, 0.09, 0.06);
  const leftLens = new THREE.Mesh(lensGeo, eyeMat);
  leftLens.position.set(-0.11, 0.03, 0.25);
  leftLens.rotation.set(-0.08, -0.25, -0.28);
  headGroup.add(leftLens);

  const rightLens = new THREE.Mesh(lensGeo, eyeMat);
  rightLens.position.set(0.11, 0.03, 0.25);
  rightLens.rotation.set(-0.08, 0.25, 0.28);
  headGroup.add(rightLens);

  // Articulated Arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.5, 1.62, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.48, 8), secondaryMat);
    upper.position.y = -0.22;
    pivot.add(upper);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.44, 8), primaryMat);
    forearm.position.y = -0.62;
    pivot.add(forearm);

    const shooter = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 6, 12), trimMat);
    shooter.rotation.x = Math.PI / 2;
    shooter.position.y = -0.78;
    pivot.add(shooter);

    body.add(pivot);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated Legs
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.72, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.105, 0.48, 8), secondaryMat);
    thigh.position.y = -0.22;
    pivot.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.48, 8), primaryMat);
    shin.position.y = -0.66;
    pivot.add(shin);

    body.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Variant signature 3D accessories
  const extraProps = new THREE.Group();
  body.add(extraProps);

  if (variantId === 'gwen-65') {
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      primaryMat
    );
    hood.rotation.x = -0.45;
    hood.position.set(0, 0.02, -0.04);
    headGroup.add(hood);
  } else if (variantId === 'noir-90214') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 0.04, 16), secondaryMat);
    brim.position.y = 0.22;
    headGroup.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.22, 12), secondaryMat);
    crown.position.y = 0.34;
    headGroup.add(crown);
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.64, 0.95, 10, 1, true), secondaryMat);
    coat.material.side = THREE.DoubleSide;
    coat.position.y = 0.9;
    extraProps.add(coat);
  } else if (variantId === 'punk-138') {
    for (let s = 0; s < 5; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), trimMat);
      spike.position.set(0, 0.3 + Math.cos(s * 0.35 - 0.7) * 0.08, -0.14 + s * 0.09);
      spike.rotation.x = (s - 2) * 0.35;
      headGroup.add(spike);
    }
    const guitar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, 0.08), trimMat);
    guitar.position.set(0.15, 1.32, -0.42);
    guitar.rotation.z = -0.5;
    extraProps.add(guitar);
  } else if (variantId === 'miguel-928') {
    const wingMat = new THREE.MeshBasicMaterial({
      color: 0xff3b2f,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const webCape = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.1), wingMat);
    webCape.position.set(0, 1.15, -0.35);
    webCape.rotation.x = 0.22;
    extraProps.add(webCape);
  } else if (variantId === 'miles-1610') {
    const aura = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.025, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    aura.rotation.x = Math.PI / 2;
    aura.position.y = 1.25;
    extraProps.add(aura);
  } else if (variantId === 'pavitr-50101') {
    const bangleL = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12), trimMat);
    bangleL.rotation.x = Math.PI / 2;
    bangleL.position.y = -0.68;
    leftArm.add(bangleL);
    const bangleR = bangleL.clone();
    rightArm.add(bangleR);
  } else if (variantId === 'peni-14512') {
    const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), secondaryMat);
    pauldronL.position.set(-0.58, 1.65, 0);
    extraProps.add(pauldronL);
    const pauldronR = pauldronL.clone();
    pauldronR.position.x = 0.58;
    extraProps.add(pauldronR);
  }

  return {
    root,
    body,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    extraProps,
    materials: [primaryMat, secondaryMat, trimMat, eyeMat],
  };
}

/**
 * Composite 3D Green Goblin + Bat-Glider model.
 */
export function createGoblinGliderModel() {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
  const purpleMat = new THREE.MeshStandardMaterial({ color: 0x6b21a8, roughness: 0.4, metalness: 0.45 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45, metalness: 0.25 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f });

  const gliderBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.9), steelMat);
  group.add(gliderBody);

  const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 4), steelMat);
  wingL.rotation.z = Math.PI / 2;
  wingL.position.set(-1.15, 0.05, 0);
  group.add(wingL);

  const wingR = wingL.clone();
  wingR.rotation.z = -Math.PI / 2;
  wingR.position.x = 1.15;
  group.add(wingR);

  const thrusterL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), glowMat);
  thrusterL.position.set(-0.55, -0.05, -0.45);
  group.add(thrusterL);
  const thrusterR = thrusterL.clone();
  thrusterR.position.x = 0.55;
  group.add(thrusterR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.72, 8), purpleMat);
  torso.position.y = 0.55;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), greenMat);
  head.position.y = 1.05;
  group.add(head);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 8), purpleMat);
  cap.rotation.x = -0.45;
  cap.position.set(0, 1.25, -0.14);
  group.add(cap);

  return group;
}

/**
 * Composite 3D Vulture winged villain model.
 */
export function createVultureModel() {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.28 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.35 });
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.82, 8), greenMat);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), metalMat);
  head.position.y = 0.55;
  group.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.12), visorMat);
  visor.position.set(0, 0.57, 0.18);
  group.add(visor);

  const wingGeo = new THREE.BoxGeometry(1.45, 0.12, 0.52);
  const wingL = new THREE.Mesh(wingGeo, metalMat);
  wingL.position.set(-0.95, 0.18, -0.08);
  wingL.rotation.z = 0.18;
  group.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, metalMat);
  wingR.position.set(0.95, 0.18, -0.08);
  wingR.rotation.z = -0.18;
  group.add(wingR);

  const turbineL = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 12), visorMat);
  turbineL.position.set(-0.75, 0.15, 0.18);
  group.add(turbineL);

  const turbineR = turbineL.clone();
  turbineR.position.x = 0.75;
  group.add(turbineR);

  return group;
}

/**
 * Composite 3D Doc Ock titanium tentacle claw probe.
 */
export function createDocOckTentacleModel() {
  const group = new THREE.Group();
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });

  for (let s = 0; s < 3; s++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.45, 10), titaniumMat);
    seg.position.set(0, -0.35 * s, -0.18 * s);
    seg.rotation.x = 0.35;
    group.add(seg);
  }

  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), titaniumMat);
  hub.position.y = 0.25;
  group.add(hub);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), coreMat);
  eye.position.set(0, 0.25, 0.28);
  group.add(eye);

  for (let c = 0; c < 4; c++) {
    const angle = (c * Math.PI) / 2 + Math.PI / 4;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.56, 6), titaniumMat);
    prong.position.set(Math.cos(angle) * 0.34, 0.48 + Math.sin(angle) * 0.25, 0.36);
    prong.rotation.x = 0.5;
    prong.rotation.z = -angle * 0.35;
    group.add(prong);
  }

  return group;
}

/**
 * Composite 3D Mysterio holographic orb drone.
 */
export function createMysterioDroneModel(isDecoy = false) {
  const group = new THREE.Group();
  const domeMat = new THREE.MeshStandardMaterial({
    color: isDecoy ? 0x38bdf8 : 0x22c55e,
    emissive: isDecoy ? 0x0284c7 : 0x10b981,
    emissiveIntensity: 0.75,
    roughness: 0.15,
    metalness: 0.3,
    transparent: isDecoy,
    opacity: isDecoy ? 0.65 : 1.0,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 14), domeMat);
  group.add(dome);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 18), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.25;
  group.add(collar);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 6, 24), domeMat);
  halo.rotation.x = 0.6;
  group.add(halo);

  return group;
}

/**
 * Composite 3D Oscorp quad-rotor drone.
 */
export function createOscorpDroneModel() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
  const rotorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.26, 0.75), bodyMat);
  group.add(hull);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), eyeMat);
  eye.position.z = 0.38;
  group.add(eye);

  const rotorOffsets = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
  ];
  const rotorGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.03, 12);
  for (const [rx, rz] of rotorOffsets) {
    const disc = new THREE.Mesh(rotorGeo, rotorMat);
    disc.position.set(rx, 0.18, rz);
    group.add(disc);
  }

  return group;
}

/**
 * Composite 3D Pumpkin Bomb with glowing core.
 */
export function createPumpkinBombModel() {
  const group = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: 0xc2410c,
    emissiveIntensity: 0.55,
    metalness: 0.5,
    roughness: 0.3,
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), shellMat);
  group.add(sphere);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 6, 16), coreMat);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 6), shellMat);
  stem.position.y = 0.45;
  group.add(stem);

  return group;
}

/**
 * Collectible 3D Spider-Token or pressurized Web-Fluid capsule.
 */
export function createCollectibleModel(isWebFluid = false) {
  const group = new THREE.Group();
  if (isWebFluid) {
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.68, 12),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        metalness: 0.65,
        roughness: 0.2,
      })
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
    );
    cap.position.y = 0.36;
    const capBot = cap.clone();
    capBot.position.y = -0.36;
    group.add(cyl, cap, capBot);
  } else {
    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.12, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    coin.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshBasicMaterial({ color: 0xff3b2f })
    );
    group.add(coin, core);
  }
  return group;
}

/**
 * Composite 3D NYC Charging Cab Speeder (for Spider-Sense Reflex).
 */
export function createTaxiSpeederModel() {
  const group = new THREE.Group();
  const cabMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 3.2), cabMat);
  chassis.position.y = 0.45;
  chassis.castShadow = true;
  group.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.52, 1.65), glassMat);
  cabin.position.set(0, 0.96, -0.1);
  group.add(cabin);

  const headlightL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.1), lampMat);
  headlightL.position.set(-0.56, 0.48, 1.61);
  const headlightR = headlightL.clone();
  headlightR.position.x = 0.56;
  group.add(headlightL, headlightR);

  const thruster = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.12), tailMat);
  thruster.position.set(0, 0.42, -1.62);
  group.add(thruster);

  return group;
}

/**
 * Composite 3D Rhino Armored Juggernaut model (for Spider-Sense Reflex).
 */
export function createRhinoMechModel() {
  const group = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.32 });
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 1.45), armorMat);
  torso.position.y = 0.95;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.72, 0.95), armorMat);
  head.position.set(0, 1.25, 0.85);
  group.add(head);

  const hornMain = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 8), armorMat);
  hornMain.rotation.x = Math.PI / 3;
  hornMain.position.set(0, 1.48, 1.45);
  group.add(hornMain);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.08), visorMat);
  visor.position.set(0, 1.3, 1.33);
  group.add(visor);

  return group;
}

/**
 * Composite 3D Falling Masonry Debris stack.
 */
export function createMasonryDebrisModel() {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85, metalness: 0.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.35 });

  const girder = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.36, 0.45), steelMat);
  group.add(girder);
  const block1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.65), brickMat);
  block1.position.set(-0.35, 0.42, 0);
  block1.rotation.z = 0.18;
  const block2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.6), brickMat);
  block2.position.set(0.4, 0.35, 0.12);
  block2.rotation.z = -0.22;
  group.add(block1, block2);

  return group;
}

/**
 * Composite 3D Electro Lightning Arc / Laser / Symbiote hazard geometries.
 */
export function createHazardSpecialModel(type) {
  const group = new THREE.Group();
  if (type === 'electric') {
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), arcMat);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 16), arcMat);
    const ring2 = ring1.clone();
    ring2.rotation.y = Math.PI / 2;
    group.add(core, ring1, ring2);
  } else if (type === 'laser') {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 5.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xff3b2f })
    );
    beam.rotation.z = Math.PI / 2;
    const emitterL = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 })
    );
    emitterL.position.x = -2.6;
    const emitterR = emitterL.clone();
    emitterR.position.x = 2.6;
    group.add(beam, emitterL, emitterR);
  } else {
    // symbiote web_trap
    const netMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.5,
      roughness: 0.35,
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 0), netMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.08, 6, 14), netMat);
    group.add(core, ring);
  }
  return group;
}
