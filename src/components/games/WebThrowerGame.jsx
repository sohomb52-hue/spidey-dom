/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { playSound } from '../../utils/audio';
import { useSpiderAuth } from '../../context/AuthContext';
import {
  WEB_THROWER_LEVELS,
  DIFFICULTY_MULTIPLIERS,
} from '../../data/arcadeLevelsData';
import { createSpiderVerseStage } from './three/threeEngine';
import {
  buildManhattanSkylineBackdrop,
  createRooftopConcreteTexture,
  createWaterTowerGroup,
} from './three/manhattanCityscape';
import {
  createGoblinGliderModel,
  createVultureModel,
  createDocOckTentacleModel,
  createMysterioDroneModel,
  createOscorpDroneModel,
  createPumpkinBombModel,
  createCollectibleModel,
} from './three/spiderModels';
import {
  ArrowLeft,
  Star,
  Play,
  Lock,
  RotateCcw,
  ArrowRight,
  Zap,
  RefreshCw,
} from 'lucide-react';

function buildTargetMesh(type, isDecoy) {
  let model;
  if (type === 'goblin') model = createGoblinGliderModel();
  else if (type === 'vulture') model = createVultureModel();
  else if (type === 'docock') model = createDocOckTentacleModel();
  else if (type === 'mysterio') model = createMysterioDroneModel(isDecoy);
  else if (type === 'pumpkin_bomb') model = createPumpkinBombModel();
  else if (type === 'bonus') model = createCollectibleModel(false);
  else model = createOscorpDroneModel();

  const wrapper = new THREE.Group();
  wrapper.add(model);

  // Invisible generous raycast / hit collider sphere
  const hitRadius = type === 'bonus' || type === 'pumpkin_bomb' ? 1.1 : 1.45;
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(hitRadius, 8, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  wrapper.add(hitMesh);

  return { wrapper, hitMesh, hitRadius };
}

function disposeGroupResources(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
    }
  });
}

export const WebThrowerGame = ({ onBackToArcade, onAddScore }) => {
  const { recordSession, syncAnswerResult } = useSpiderAuth();

  const [levelProgress, setLevelProgress] = useState(() => {
    try {
      const saved = localStorage.getItem('spider_web_thrower_levels_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      1: { unlocked: true, stars: 0, bestScore: 0, bestAccuracy: 0 },
      2: { unlocked: false, stars: 0, bestScore: 0, bestAccuracy: 0 },
      3: { unlocked: false, stars: 0, bestScore: 0, bestAccuracy: 0 },
      4: { unlocked: false, stars: 0, bestScore: 0, bestAccuracy: 0 },
      5: { unlocked: false, stars: 0, bestScore: 0, bestAccuracy: 0 },
      6: { unlocked: false, stars: 0, bestScore: 0, bestAccuracy: 0 },
    };
  });

  const [selectedLevelId, setSelectedLevelId] = useState(1);
  const [difficulty, setDifficulty] = useState('NORMAL');
  const [inLevelSelect, setInLevelSelect] = useState(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [levelVictory, setLevelVictory] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const [score, setScore] = useState(0);
  const [ammo, setAmmo] = useState(18);
  const [maxAmmo] = useState(18);
  const [timeLeft, setTimeLeft] = useState(45);
  const [combo, setCombo] = useState(1);
  const [maxCombo, setMaxCombo] = useState(1);
  const [shotsFired, setShotsFired] = useState(0);
  const [shotsHit, setShotsHit] = useState(0);
  const [spiderSenseEnergy, setSpiderSenseEnergy] = useState(0);
  const [isSlowMoActive, setIsSlowMoActive] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [levelStarsWon, setLevelStarsWon] = useState(0);
  const [lockedTargetName, setLockedTargetName] = useState(null);
  const [hitBanner, setHitBanner] = useState(null);
  const [crosshairPct, setCrosshairPct] = useState({ x: 50, y: 45 });

  const mountRef = useRef(null);
  const countdownRef = useRef(null);
  const hitBannerTimerRef = useRef(null);
  const ndcRef = useRef(new THREE.Vector2(0, 0.1));

  const currentLevelConfig =
    WEB_THROWER_LEVELS.find((l) => l.id === selectedLevelId) || WEB_THROWER_LEVELS[0];

  const engineRef = useRef({
    stage: null,
    targets: [],
    projectiles: [],
    particles: [],
    wristLeft: null,
    wristRight: null,
    useLeftWrist: false,
    raycaster: new THREE.Raycaster(),
    lockedTarget: null,
    level: currentLevelConfig,
    difficulty: 'NORMAL',
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    levelVictory: false,
    scoreVal: 0,
    comboVal: 1,
    maxComboVal: 1,
    ammoVal: 18,
    timeLeftVal: 45,
    shotsFiredVal: 0,
    shotsHitVal: 0,
    spiderSenseEnergy: 0,
    isSlowMoActive: false,
    slowMoTimer: 0,
    recoilTimer: 0,
    lastSpawnTime: 0,
  });

  // Pre-allocated scratch math vectors outside frame loop
  const scratchRayOrigin = useRef(new THREE.Vector3());
  const scratchTargetVec = useRef(new THREE.Vector3());
  const scratchProjScreen = useRef(new THREE.Vector3());

  const showBanner = useCallback((text, color = '#facc15') => {
    setHitBanner({ text, color, id: Date.now() });
    if (hitBannerTimerRef.current) clearTimeout(hitBannerTimerRef.current);
    hitBannerTimerRef.current = setTimeout(() => setHitBanner(null), 950);
  }, []);

  const saveProgress = useCallback((levelId, stars, finalScore, accuracyPct) => {
    setLevelProgress((prev) => {
      const current = prev[levelId] || { unlocked: true, stars: 0, bestScore: 0, bestAccuracy: 0 };
      const nextLevelId = levelId + 1;
      const nextLevelState = prev[nextLevelId] || {
        unlocked: false,
        stars: 0,
        bestScore: 0,
        bestAccuracy: 0,
      };
      const updated = {
        ...prev,
        [levelId]: {
          unlocked: true,
          stars: Math.max(current.stars, stars),
          bestScore: Math.max(current.bestScore, finalScore),
          bestAccuracy: Math.max(current.bestAccuracy, accuracyPct),
        },
        ...(stars > 0 && nextLevelId <= WEB_THROWER_LEVELS.length
          ? { [nextLevelId]: { ...nextLevelState, unlocked: true } }
          : {}),
      };
      try {
        localStorage.setItem('spider_web_thrower_levels_v2', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const spawnTarget3D = useCallback((config) => {
    const eng = engineRef.current;
    if (!eng.stage) return;

    const allowed = config.allowedTargetTypes;
    const type = allowed[Math.floor(Math.random() * allowed.length)];
    const startLeft = Math.random() > 0.5;
    const isDecoy = type === 'mysterio' && Math.random() > 0.62;

    const metaMap = {
      goblin: { name: 'GREEN GOBLIN', points: 260, speed: 6.2 },
      vulture: { name: 'THE VULTURE', points: 190, speed: 6.8 },
      docock: { name: 'DOC OCK PROBE', points: 320, speed: 5.4 },
      mysterio: { name: isDecoy ? 'MYSTERIO MIRAGE' : 'MYSTERIO DRONE', points: isDecoy ? 80 : 280, speed: 6.0 },
      pumpkin_bomb: { name: 'PUMPKIN BOMB', points: 420, speed: 8.2 },
      bonus: { name: 'GOLDEN SPIDER-TOKEN', points: 520, speed: 7.4 },
      drone: { name: 'OSCORP DRONE', points: 160, speed: 5.8 },
    };
    const meta = metaMap[type] || metaMap.drone;

    const { wrapper, hitMesh, hitRadius } = buildTargetMesh(type, isDecoy);
    const z = -9 - Math.random() * 14;
    const y = 3.5 + Math.random() * 8.5;
    const startX = startLeft ? -23 : 23;
    const vx = (startLeft ? 1 : -1) * meta.speed * (0.85 + Math.random() * 0.4) * config.speedMultiplier;

    wrapper.position.set(startX, y, z);
    eng.stage.scene.add(wrapper);

    const targetData = {
      id: Date.now() + Math.random(),
      type,
      name: meta.name,
      points: meta.points,
      isDecoy,
      mesh: wrapper,
      hitMesh,
      hitRadius,
      vx,
      vy: (Math.random() - 0.5) * 1.4,
      bobPhase: Math.random() * Math.PI * 2,
      isHit: false,
      hitProgress: 0,
    };
    hitMesh.userData.targetRef = targetData;
    eng.targets.push(targetData);
  }, []);

  const clearDynamicObjects = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.stage) return;
    const { scene } = eng.stage;
    for (const t of eng.targets) {
      scene.remove(t.mesh);
      disposeGroupResources(t.mesh);
    }
    for (const p of eng.projectiles) {
      scene.remove(p.group);
      disposeGroupResources(p.group);
    }
    for (const pt of eng.particles) {
      scene.remove(pt.mesh);
      pt.mesh.geometry.dispose();
      pt.mesh.material.dispose();
    }
    eng.targets = [];
    eng.projectiles = [];
    eng.particles = [];
    eng.lockedTarget = null;
  }, []);

  const startLevel = useCallback(
    (levelId) => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      const config = WEB_THROWER_LEVELS.find((l) => l.id === levelId) || WEB_THROWER_LEVELS[0];

      setSelectedLevelId(levelId);
      setInLevelSelect(false);
      setIsPlaying(false);
      setIsPaused(false);
      setLevelVictory(false);
      setGameOver(false);
      setScore(0);
      setAmmo(18);
      setTimeLeft(config.timeLimitSeconds);
      setCombo(1);
      setMaxCombo(1);
      setShotsFired(0);
      setShotsHit(0);
      setSpiderSenseEnergy(0);
      setIsSlowMoActive(false);
      setLockedTargetName(null);
      setHitBanner(null);
      setCountdown(3);

      const eng = engineRef.current;
      clearDynamicObjects();
      eng.level = config;
      eng.difficulty = difficulty;
      eng.isPlaying = false;
      eng.isPaused = false;
      eng.gameOver = false;
      eng.levelVictory = false;
      eng.scoreVal = 0;
      eng.comboVal = 1;
      eng.maxComboVal = 1;
      eng.ammoVal = 18;
      eng.timeLeftVal = config.timeLimitSeconds;
      eng.shotsFiredVal = 0;
      eng.shotsHitVal = 0;
      eng.spiderSenseEnergy = 0;
      eng.isSlowMoActive = false;
      eng.slowMoTimer = 0;
      eng.lastSpawnTime = performance.now();

      playSound('click');
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null) return null;
          if (prev > 1) {
            playSound('tick');
            return prev - 1;
          }
          clearInterval(countdownRef.current);
          countdownRef.current = null;
          playSound('thwip');
          eng.isPlaying = true;
          eng.lastSpawnTime = performance.now();
          for (let i = 0; i < 4; i++) {
            spawnTarget3D(config);
          }
          setIsPlaying(true);
          return null;
        });
      }, 650);
    },
    [difficulty, clearDynamicObjects, spawnTarget3D]
  );

  // Sync flags to mutable engine
  useEffect(() => {
    const eng = engineRef.current;
    eng.isPlaying = isPlaying;
    eng.isPaused = isPaused;
    eng.gameOver = gameOver;
    eng.levelVictory = levelVictory;
  }, [isPlaying, isPaused, gameOver, levelVictory]);

  // Update lock-on reticle from current NDC
  const updateLockOn = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.stage) return;
    const { camera } = eng.stage;
    const ndc = ndcRef.current;

    eng.raycaster.setFromCamera(ndc, camera);
    const activeMeshes = eng.targets.filter((t) => !t.isHit).map((t) => t.hitMesh);
    const intersects = eng.raycaster.intersectObjects(activeMeshes, false);

    let locked = null;
    if (intersects.length > 0) {
      locked = intersects[0].object.userData.targetRef || null;
    } else {
      // Soft magnetic assist within NDC 0.14 radius
      let bestDist = 0.14;
      for (const t of eng.targets) {
        if (t.isHit) continue;
        scratchProjScreen.current.copy(t.mesh.position).project(camera);
        if (scratchProjScreen.current.z > 1) continue;
        const d = Math.hypot(
          scratchProjScreen.current.x - ndc.x,
          scratchProjScreen.current.y - ndc.y
        );
        if (d < bestDist) {
          bestDist = d;
          locked = t;
        }
      }
    }

    eng.lockedTarget = locked;
    setLockedTargetName(locked ? locked.name : null);
  }, []);

  const shootWebAtCurrentAim = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory || !eng.stage) return;

    if (eng.ammoVal <= 0) {
      playSound('wrong');
      showBanner('OUT OF WEB-FLUID! TAP RELOAD [R]', '#ff3b2f');
      return;
    }

    eng.ammoVal -= 1;
    setAmmo(eng.ammoVal);
    eng.shotsFiredVal += 1;
    setShotsFired(eng.shotsFiredVal);
    eng.recoilTimer = 0.14;
    eng.useLeftWrist = !eng.useLeftWrist;
    playSound('web_shoot');

    const { camera, scene } = eng.stage;
    updateLockOn();

    // Determine 3D destination point
    const targetPoint = new THREE.Vector3();
    if (eng.lockedTarget && !eng.lockedTarget.isHit) {
      targetPoint.copy(eng.lockedTarget.mesh.position);
    } else {
      eng.raycaster.setFromCamera(ndcRef.current, camera);
      targetPoint
        .copy(eng.raycaster.ray.origin)
        .addScaledVector(eng.raycaster.ray.direction, 26);
    }

    // Wrist origin in world space
    const origin = new THREE.Vector3(eng.useLeftWrist ? -1.45 : 1.45, 2.35, 11.6);
    const dir = targetPoint.clone().sub(origin).normalize();

    const projGroup = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xf2efe6 })
    );
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.08, 1, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 })
    );
    beam.rotation.x = Math.PI / 2;
    projGroup.add(head, beam);
    projGroup.position.copy(origin);
    scene.add(projGroup);

    eng.projectiles.push({
      group: projGroup,
      head,
      beam,
      origin: origin.clone(),
      pos: origin.clone(),
      vel: dir.multiplyScalar(48),
      life: 1.0,
    });
  }, [showBanner, updateLockOn]);

  const reloadWeb = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;
    if (eng.ammoVal < maxAmmo) {
      eng.ammoVal = maxAmmo;
      setAmmo(maxAmmo);
      playSound('powerup');
      showBanner('WEB CARTRIDGES RELOADED', '#38bdf8');
    }
  }, [maxAmmo, showBanner]);

  const triggerSpiderSenseSlowMo = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;
    if (eng.spiderSenseEnergy >= 40 && !eng.isSlowMoActive) {
      eng.isSlowMoActive = true;
      eng.slowMoTimer = 4.0;
      eng.spiderSenseEnergy = Math.max(0, eng.spiderSenseEnergy - 40);
      setSpiderSenseEnergy(Math.round(eng.spiderSenseEnergy));
      setIsSlowMoActive(true);
      playSound('slowmo');
      showBanner('SPIDER-SENSE MATRIX ACTIVATED (2x)', '#facc15');
    }
  }, [showBanner]);

  // Mount Three.js 3D Dark Manhattan Rooftop Arena
  useEffect(() => {
    if (inLevelSelect || !mountRef.current) return;

    const stage = createSpiderVerseStage(mountRef.current, {
      fov: 56,
      backgroundColor: 0x07070b,
      fogDensity: 0.011,
      cameraPos: [0, 4.2, 14.5],
      lookAt: [0, 5.2, -10],
    });
    engineRef.current.stage = stage;
    const { scene, camera, renderer, isSoftwareGl } = stage;

    // Rooftop sniper platform + concrete deck
    const roofTex = createRooftopConcreteTexture();
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(28, 3, 12),
      new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.85, metalness: 0.15 })
    );
    deck.position.set(0, 0.2, 10);
    deck.receiveShadow = true;
    scene.add(deck);

    // Crimson parapet ledge
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(28.4, 0.65, 0.55),
      new THREE.MeshStandardMaterial({
        color: 0xff3b2f,
        emissive: 0x991b1b,
        emissiveIntensity: 0.45,
        roughness: 0.4,
      })
    );
    ledge.position.set(0, 1.95, 4.15);
    scene.add(ledge);

    // Flanking rooftop water towers
    const wtLeft = createWaterTowerGroup(0xff3b2f);
    wtLeft.position.set(-14, -1, -7);
    const wtRight = createWaterTowerGroup(0x38bdf8);
    wtRight.position.set(14.5, -0.5, -11);
    scene.add(wtLeft, wtRight);

    // Dual first-person web-shooter gauntlets anchored near bottom view
    const makeGauntlet = (side) => {
      const g = new THREE.Group();
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.72, 10),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
      );
      sleeve.rotation.x = Math.PI / 2.2;
      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.045, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xf2efe6, metalness: 0.85, roughness: 0.2 })
      );
      cuff.position.z = -0.18;
      const emitter = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      emitter.position.set(0, 0.12, -0.34);
      g.add(sleeve, cuff, emitter);
      g.position.set(side * 1.45, 2.35, 11.8);
      scene.add(g);
      return g;
    };
    engineRef.current.wristLeft = makeGauntlet(-1);
    engineRef.current.wristRight = makeGauntlet(1);

    // Distant Manhattan skyline
    buildManhattanSkylineBackdrop(scene, {
      count: isSoftwareGl ? 32 : 56,
      minRadius: 28,
      maxRadius: 85,
      centerZOffset: -18,
      baseY: -22,
      minHeight: 22,
      maxHeight: 62,
      accentHex: '#ff3b2f',
    });

    let animId = 0;
    let lastTime = performance.now();
    let timerUiTick = 0;

    const tick = (now) => {
      if (stage.isContextLost()) {
        animId = requestAnimationFrame(tick);
        return;
      }

      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const eng = engineRef.current;
      const active = eng.isPlaying && !eng.isPaused && !eng.gameOver && !eng.levelVictory;
      const timeScale = eng.isSlowMoActive ? 0.38 : 1.0;
      const dt = rawDt * timeScale;

      // Subtle camera aim parallax + gauntlet tracking
      const aimX = ndcRef.current.x;
      const aimY = ndcRef.current.y;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, aimX * 1.15, rawDt * 8);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 4.2 + aimY * 0.75, rawDt * 8);
      camera.lookAt(aimX * 4.5, 5.2 + aimY * 3.0, -12);

      if (eng.recoilTimer > 0) eng.recoilTimer = Math.max(0, eng.recoilTimer - rawDt);
      const recoilPush = eng.recoilTimer * 1.8;
      if (eng.wristLeft && eng.wristRight) {
        eng.wristLeft.position.z = 11.8 + (eng.useLeftWrist ? recoilPush : 0);
        eng.wristRight.position.z = 11.8 + (!eng.useLeftWrist ? recoilPush : 0);
        eng.wristLeft.rotation.y = -aimX * 0.35;
        eng.wristRight.rotation.y = -aimX * 0.35;
        eng.wristLeft.rotation.x = aimY * 0.25;
        eng.wristRight.rotation.x = aimY * 0.25;
      }

      if (active) {
        const level = eng.level;
        const diffMult = DIFFICULTY_MULTIPLIERS[eng.difficulty];

        // Slow-Mo countdown
        if (eng.isSlowMoActive) {
          eng.slowMoTimer -= rawDt;
          if (eng.slowMoTimer <= 0) {
            eng.isSlowMoActive = false;
            setIsSlowMoActive(false);
          }
        }

        // Round countdown timer
        eng.timeLeftVal -= dt;
        timerUiTick += rawDt;
        if (timerUiTick >= 0.12) {
          timerUiTick = 0;
          setTimeLeft(Math.max(0, Math.ceil(eng.timeLeftVal)));
        }

        if (eng.timeLeftVal <= 0) {
          const accuracy =
            eng.shotsFiredVal > 0 ? Math.round((eng.shotsHitVal / eng.shotsFiredVal) * 100) : 0;
          if (eng.scoreVal >= level.targetScore) {
            eng.levelVictory = true;
            setLevelVictory(true);
            playSound('level_complete');

            let stars = 1;
            if (eng.scoreVal >= level.targetScore * 1.3) stars += 1;
            if (accuracy >= level.accuracyTarget) stars += 1;
            setLevelStarsWon(stars);

            saveProgress(level.id, stars, eng.scoreVal, accuracy);
            if (onAddScore) onAddScore(eng.scoreVal);
            syncAnswerResult(true, level.xpReward, eng.maxComboVal);
            recordSession({
              gameMode: `web_thrower_lvl_${level.id}`,
              score: eng.scoreVal,
              questionsAnswered: eng.shotsFiredVal,
              correctAnswers: eng.shotsHitVal,
              accuracy,
              bestStreak: eng.maxComboVal,
              xpEarned: level.xpReward,
              completedAt: new Date().toISOString(),
              factsDiscovered: 1,
            });
          } else {
            eng.gameOver = true;
            setGameOver(true);
            playSound('game_over');
            saveProgress(level.id, 0, eng.scoreVal, accuracy);
            if (onAddScore) onAddScore(eng.scoreVal);
          }
        }

        // Dynamic target spawning
        const spawnInterval = eng.isSlowMoActive ? 1900 : 1050;
        if (now - eng.lastSpawnTime > spawnInterval && eng.targets.length < 7) {
          spawnTarget3D(level);
          eng.lastSpawnTime = now;
        }

        // Animate 3D targets
        for (let i = eng.targets.length - 1; i >= 0; i--) {
          const t = eng.targets[i];
          if (t.isHit) {
            t.hitProgress += dt * 3.8;
            const s = Math.max(0.01, 1.0 - t.hitProgress);
            t.mesh.scale.setScalar(s);
            t.mesh.rotation.y += dt * 14;
            t.mesh.rotation.z += dt * 9;
            if (t.hitProgress >= 1.0) {
              scene.remove(t.mesh);
              disposeGroupResources(t.mesh);
              eng.targets.splice(i, 1);
            }
            continue;
          }

          t.mesh.position.x += t.vx * dt;
          t.mesh.position.y +=
            (t.vy + Math.sin(now * 0.004 + t.bobPhase) * 1.6) * dt;
          t.mesh.position.y = THREE.MathUtils.clamp(t.mesh.position.y, 2.8, 12.5);
          t.mesh.rotation.z = -t.vx * 0.04;
          t.mesh.rotation.y = t.type === 'bonus' ? now * 0.004 : t.vx > 0 ? Math.PI * 0.45 : -Math.PI * 0.45;

          if (t.mesh.position.x < -26 || t.mesh.position.x > 26) {
            scene.remove(t.mesh);
            disposeGroupResources(t.mesh);
            eng.targets.splice(i, 1);
          }
        }

        // Simulate 3D Web Projectiles
        for (let i = eng.projectiles.length - 1; i >= 0; i--) {
          const p = eng.projectiles[i];
          p.vel.y -= 5.2 * dt;
          p.pos.addScaledVector(p.vel, dt);
          p.life -= dt * 1.35;

          p.head.position.copy(p.pos);
          // Stretch beam from wrist origin toward projectile head
          const span = scratchTargetVec.current.copy(p.pos).sub(p.origin);
          const len = Math.max(0.1, span.length());
          p.beam.scale.set(1, len, 1);
          p.beam.position.copy(p.origin).addScaledVector(span, 0.5);
          p.beam.lookAt(p.pos);
          p.group.position.set(0, 0, 0);

          let hit = false;
          for (const t of eng.targets) {
            if (t.isHit) continue;
            const d = p.pos.distanceTo(t.mesh.position);
            if (d <= t.hitRadius + 0.45) {
              hit = true;
              t.isHit = true;
              t.hitProgress = 0.05;

              if (t.isDecoy) {
                playSound('wrong');
                eng.comboVal = 1;
                setCombo(1);
                showBanner('MYSTERIO ILLUSION! DECOY!', '#38bdf8');
              } else {
                eng.shotsHitVal += 1;
                setShotsHit(eng.shotsHitVal);
                const nextCombo = Math.min(5, eng.comboVal + 1);
                eng.comboVal = nextCombo;
                eng.maxComboVal = Math.max(eng.maxComboVal, nextCombo);
                setCombo(nextCombo);
                setMaxCombo(eng.maxComboVal);

                const isBullseye = d < t.hitRadius * 0.52;
                const slowMult = eng.isSlowMoActive ? 2 : 1;
                const pts = Math.round(
                  t.points * (isBullseye ? 1.5 : 1.0) * diffMult.scoreMult * nextCombo * slowMult
                );
                eng.scoreVal += pts;
                setScore(eng.scoreVal);

                eng.spiderSenseEnergy = Math.min(
                  100,
                  eng.spiderSenseEnergy + (isBullseye ? 18 : 11)
                );
                setSpiderSenseEnergy(Math.round(eng.spiderSenseEnergy));

                if (isBullseye) {
                  playSound('perfect');
                  showBanner(`BULLSEYE! +${pts} (${nextCombo}x)`, '#facc15');
                } else {
                  playSound('bam');
                  showBanner(`THWIP! +${pts} (${nextCombo}x)`, '#38bdf8');
                }
              }

              // Spawn 3D web impact sparks
              for (let k = 0; k < 10; k++) {
                const spark = new THREE.Mesh(
                  new THREE.SphereGeometry(0.12, 6, 6),
                  new THREE.MeshBasicMaterial({
                    color: t.isDecoy ? 0x38bdf8 : 0xf2efe6,
                  })
                );
                spark.position.copy(t.mesh.position);
                scene.add(spark);
                eng.particles.push({
                  mesh: spark,
                  vel: new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 8
                  ),
                  life: 0.45,
                });
              }
              break;
            }
          }

          if (hit || p.life <= 0 || p.pos.z < -36) {
            if (!hit) {
              // Missed shot resets combo cleanly
              eng.comboVal = 1;
              setCombo(1);
            }
            scene.remove(p.group);
            disposeGroupResources(p.group);
            eng.projectiles.splice(i, 1);
          }
        }

        // Update 3D impact particles
        for (let i = eng.particles.length - 1; i >= 0; i--) {
          const pt = eng.particles[i];
          pt.mesh.position.addScaledVector(pt.vel, dt);
          pt.life -= dt;
          pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 2.2));
          if (pt.life <= 0) {
            scene.remove(pt.mesh);
            pt.mesh.geometry.dispose();
            pt.mesh.material.dispose();
            eng.particles.splice(i, 1);
          }
        }
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      clearDynamicObjects();
      engineRef.current.stage = null;
      stage.dispose();
    };
  }, [inLevelSelect, clearDynamicObjects, onAddScore, recordSession, saveProgress, showBanner, spawnTarget3D, syncAnswerResult]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e) => {
      if (inLevelSelect) return;
      if (e.code === 'Space') {
        e.preventDefault();
        shootWebAtCurrentAim();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        reloadWeb();
      } else if (e.code === 'KeyE') {
        triggerSpiderSenseSlowMo();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (isPlaying && !gameOver && !levelVictory) {
          setIsPaused((prev) => !prev);
          playSound('click');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    inLevelSelect,
    isPlaying,
    gameOver,
    levelVictory,
    shootWebAtCurrentAim,
    reloadWeb,
    triggerSpiderSenseSlowMo,
  ]);

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (hitBannerTimerRef.current) clearTimeout(hitBannerTimerRef.current);
    };
  }, []);

  const updatePointerAim = (clientX, clientY) => {
    const el = mountRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    ndcRef.current.set(
      THREE.MathUtils.clamp(nx, -0.98, 0.98),
      THREE.MathUtils.clamp(ny, -0.95, 0.95)
    );
    setCrosshairPct({
      x: THREE.MathUtils.clamp(((clientX - rect.left) / rect.width) * 100, 3, 97),
      y: THREE.MathUtils.clamp(((clientY - rect.top) / rect.height) * 100, 5, 95),
    });
    updateLockOn();
  };

  return (
    <section className="space-y-5" id="web-thrower-arcade-game">
      {/* Header Banner */}
      <div className="spidey-glass text-[#f2efe6] p-5 sm:p-7 relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                ARCADE #01 · THREE.JS 3D
              </span>
              <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/75">
                DARK MANHATTAN SNIPER
              </span>
            </div>
            <h1 className="font-comic text-4xl sm:text-5xl text-[#f2efe6] tracking-wide">
              Web Thrower 3D
            </h1>
            <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/70 mt-1.5 max-w-xl leading-relaxed">
              Real-time 3D raycast targeting from a nocturnal Manhattan parapet. Lead your web shots, shatter Goblin gliders, and avoid Mysterio decoys.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToArcade}
            className="min-h-[44px] border border-[#dc2626]/40 hover:border-[#ff3b2f] bg-[#050507]/70 text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#ff3b2f]" />
            <span>EXIT TO ARCADE</span>
          </button>
        </div>
      </div>

      {/* Stage Selector */}
      {inLevelSelect && (
        <div className="spidey-glass p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dc2626]/25 pb-4">
            <div>
              <h2 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6]">
                Select 3D Rooftop Stage & Difficulty
              </h2>
              <p className="text-xs font-normal text-[#f2efe6]/65 mt-1">
                Earn stars on each Manhattan sector to unlock the Sinister Six Gauntlet.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 border border-[#dc2626]/35 bg-[#050507]/75 p-1">
              {['EASY', 'NORMAL', 'HARD', 'SPIDER_SENSE'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setDifficulty(d);
                  }}
                  className={`min-h-[36px] px-3 py-1.5 spidey-mono text-[10px] transition-colors cursor-pointer ${
                    difficulty === d
                      ? 'bg-[#dc2626] text-[#f2efe6]'
                      : 'text-[#f2efe6]/70 hover:text-[#f2efe6]'
                  }`}
                >
                  {d.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WEB_THROWER_LEVELS.map((lvl) => {
              const prog = levelProgress[lvl.id] || {
                unlocked: lvl.unlockedByDefault || false,
                stars: 0,
                bestScore: 0,
                bestAccuracy: 0,
              };
              const isLocked = !prog.unlocked;
              return (
                <div
                  key={lvl.id}
                  className={`border p-5 flex flex-col justify-between transition-colors ${
                    isLocked
                      ? 'border-[#f2efe6]/12 bg-[#050507]/45 opacity-55'
                      : 'border-[#dc2626]/30 hover:border-[#ff3b2f] bg-[#050507]/65'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                        STAGE {lvl.id} · {lvl.timeLimitSeconds}s
                      </span>
                      {isLocked ? (
                        <span className="flex items-center gap-1 spidey-mono text-[10px] text-[#f2efe6]/45">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      ) : (
                        <div className="flex gap-1">
                          {[1, 2, 3].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= prog.stars
                                  ? 'fill-[#ff3b2f] text-[#ff3b2f]'
                                  : 'text-[#f2efe6]/20'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6]">
                      {lvl.name}
                    </h3>
                    <p className="spidey-mono text-[10px] text-[#ff3b2f] mt-0.5">
                      {lvl.subtitle}
                    </p>
                    <p className="text-xs font-normal text-[#f2efe6]/65 mt-2 leading-relaxed">
                      {lvl.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-[#dc2626]/20 grid grid-cols-2 gap-2 spidey-mono text-[10px] text-[#f2efe6]/75">
                      <div>GOAL: {lvl.targetScore.toLocaleString()}</div>
                      <div>ACC: {lvl.accuracyTarget}%</div>
                      <div>BEST: {prog.bestScore.toLocaleString()}</div>
                      <div className="text-[#ff3b2f]">+{lvl.xpReward} XP</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => startLevel(lvl.id)}
                    className={`mt-5 w-full min-h-[44px] py-2.5 px-3 spidey-mono text-[10px] flex items-center justify-center gap-2 transition-colors ${
                      isLocked
                        ? 'border border-[#f2efe6]/14 text-[#f2efe6]/40 cursor-not-allowed'
                        : 'border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] cursor-pointer'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isLocked ? `CLEAR STAGE ${lvl.id - 1}` : 'LAUNCH 3D STAGE'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Playable 3D Viewport */}
      {!inLevelSelect && (
        <div className="border border-[#dc2626]/35 bg-[#050507] p-3 sm:p-4 space-y-3">
          {/* Top Telemetry HUD */}
          <div className="bg-[#0a0a0d] text-[#f2efe6] p-3 border border-[#dc2626]/25 flex flex-wrap items-center justify-between gap-2 spidey-mono text-[10px]">
            <div className="flex items-center gap-3">
              <span className="text-[#ff3b2f]">
                S{currentLevelConfig.id}: {currentLevelConfig.name}
              </span>
              <span className="text-[#f2efe6]">TIME {timeLeft}s</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 tabular-nums">
              <span>
                SCORE <strong className="text-[#ff3b2f]">{score.toLocaleString()}</strong>/{currentLevelConfig.targetScore.toLocaleString()}
              </span>
              <span>
                WEB <strong className="text-[#f2efe6]">{ammo}/{maxAmmo}</strong>
              </span>
              <span className={`px-2 py-0.5 border ${combo > 1 ? 'border-[#ff3b2f] text-[#ff3b2f]' : 'border-[#f2efe6]/20 text-[#f2efe6]/75'}`}>
                {combo}x
              </span>
              <span className="text-[#f2efe6]/80 hidden sm:inline">
                ACC {shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 0}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPaused((prev) => !prev);
                  playSound('click');
                }}
                className="min-h-[36px] border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6] px-3 py-1 spidey-mono text-[10px] cursor-pointer transition-colors"
              >
                {isPaused ? 'RESUME' : 'PAUSE'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setInLevelSelect(true);
                }}
                className="min-h-[36px] border border-[#ff3b2f]/60 hover:border-[#ff3b2f] text-[#ff3b2f] px-3 py-1 spidey-mono text-[10px] cursor-pointer transition-colors"
              >
                STAGES
              </button>
            </div>
          </div>

          {/* 3D WebGL Container */}
          <div
            className={`relative w-full h-[380px] sm:h-[480px] border border-[#dc2626]/40 overflow-hidden select-none bg-[#050507] cursor-crosshair ${
              screenShake ? 'shake-comic' : ''
            }`}
            style={{ touchAction: 'none' }}
            onPointerMove={(e) => updatePointerAim(e.clientX, e.clientY)}
            onPointerDown={(e) => {
              updatePointerAim(e.clientX, e.clientY);
              shootWebAtCurrentAim();
            }}
          >
            <div ref={mountRef} className="w-full h-full" />

            <div
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
              style={{ left: `${crosshairPct.x}%`, top: `${crosshairPct.y}%` }}
            >
              <div
                className={`w-10 h-10 rounded-full border flex items-center justify-center ${
                  lockedTargetName
                    ? 'border-[#ff3b2f] scale-110'
                    : 'border-[#f2efe6]/80'
                }`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full ${
                    lockedTargetName ? 'bg-[#ff3b2f]' : 'bg-[#f2efe6]'
                  }`}
                />
              </div>
            </div>

            {lockedTargetName && (
              <div className="absolute top-3 left-3 bg-[#050507]/85 border border-[#ff3b2f]/70 px-2.5 py-1 spidey-mono text-[10px] text-[#ff3b2f] pointer-events-none">
                LOCK: {lockedTargetName}
              </div>
            )}

            {hitBanner && (
              <div
                className="absolute top-3 right-3 bg-[#050507]/90 border border-[#dc2626]/50 px-3 py-1 spidey-mono text-[10px] pointer-events-none"
                style={{ color: hitBanner.color }}
              >
                {hitBanner.text}
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 bg-[#050507]/80 flex items-center justify-center pointer-events-none z-30">
                <div className="text-center">
                  <div className="font-comic text-7xl sm:text-9xl text-[#ff3b2f] tabular-nums">{countdown}</div>
                  <div className="spidey-mono text-xs sm:text-sm tracking-[0.2em] text-[#f2efe6] mt-2">
                    AIM FOR THE SKYLINE
                  </div>
                </div>
              </div>
            )}

            {isPaused && (
              <div className="absolute inset-0 bg-[#050507]/85 flex items-center justify-center z-30 p-4">
                <div className="bg-[#0a0a0d]/95 border border-[#dc2626]/45 p-6 text-center max-w-sm w-full space-y-4">
                  <h3 className="font-comic text-3xl tracking-wide text-[#f2efe6]">
                    Paused
                  </h3>
                  <p className="text-xs font-normal text-[#f2efe6]/70 leading-relaxed">
                    Move and click or tap in 3D space to shoot webs. Press [R] to reload or [E] for Spider-Sense Slow-Mo.
                  </p>
                  <div className="flex justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsPaused(false)}
                      className="min-h-[42px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] cursor-pointer transition-colors"
                    >
                      RESUME
                    </button>
                    <button
                      type="button"
                      onClick={() => startLevel(selectedLevelId)}
                      className="min-h-[42px] border border-[#f2efe6]/25 hover:border-[#ff3b2f] text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] cursor-pointer transition-colors"
                    >
                      RESTART
                    </button>
                  </div>
                </div>
              </div>
            )}

            {levelVictory && (
              <div className="absolute inset-0 bg-[#050507]/88 flex items-center justify-center z-40 p-4">
                <div className="bg-[#0a0a0d]/95 border border-[#ff3b2f]/55 p-6 max-w-md w-full text-center space-y-4">
                  <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                    ROOFTOP SECTOR SECURED
                  </span>
                  <h3 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6]">
                    {currentLevelConfig.name}
                  </h3>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-6 h-6 ${
                          s <= levelStarsWon ? 'fill-[#ff3b2f] text-[#ff3b2f]' : 'text-[#f2efe6]/20'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="bg-[#050507] border border-[#dc2626]/30 p-3.5 text-left spidey-mono text-[11px] text-[#f2efe6]/85 space-y-1.5">
                    <div className="flex justify-between">
                      <span>SCORE</span>
                      <span className="text-[#ff3b2f]">{score.toLocaleString()} PTS</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ACCURACY</span>
                      <span>
                        {shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 0}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>MAX COMBO</span>
                      <span className="text-[#ff3b2f]">{maxCombo}x</span>
                    </div>
                  </div>
                  <div className="flex gap-2.5 justify-center">
                    <button
                      type="button"
                      onClick={() => startLevel(selectedLevelId)}
                      className="min-h-[42px] border border-[#f2efe6]/25 hover:border-[#ff3b2f] text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] cursor-pointer"
                    >
                      RETRY
                    </button>
                    {selectedLevelId < WEB_THROWER_LEVELS.length ? (
                      <button
                        type="button"
                        onClick={() => startLevel(selectedLevelId + 1)}
                        className="min-h-[42px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-5 py-2 spidey-mono text-[10px] flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span>NEXT STAGE</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setInLevelSelect(true)}
                        className="min-h-[42px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-5 py-2 spidey-mono text-[10px] cursor-pointer transition-colors"
                      >
                        STAGE SELECT
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {gameOver && (
              <div className="absolute inset-0 bg-[#050507]/90 flex items-center justify-center z-40 p-4">
                <div className="bg-[#0a0a0d]/95 border border-[#ff3b2f]/60 p-6 text-center max-w-sm w-full space-y-4">
                  <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                    TIME EXPIRED
                  </span>
                  <h3 className="font-comic text-3xl tracking-wide text-[#f2efe6]">
                    Target Goal Missed
                  </h3>
                  <p className="spidey-mono text-xs text-[#f2efe6]/70 tabular-nums">
                    {score.toLocaleString()} / {currentLevelConfig.targetScore.toLocaleString()} PTS
                  </p>
                  <div className="flex gap-2.5 justify-center">
                    <button
                      type="button"
                      onClick={() => startLevel(selectedLevelId)}
                      className="min-h-[42px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-5 py-2 spidey-mono text-[10px] flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>TRY AGAIN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInLevelSelect(true)}
                      className="min-h-[42px] border border-[#f2efe6]/25 hover:border-[#ff3b2f] text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] cursor-pointer"
                    >
                      STAGES
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile & Desktop Tactile Action Dock */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0a0a0d] border border-[#dc2626]/25 p-3 spidey-mono text-[10px] text-[#f2efe6]">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-[9px] text-[#f2efe6]/60 mb-1">
                  <span>SPIDER-SENSE</span>
                  <span>{spiderSenseEnergy}%</span>
                </div>
                <div className="w-full bg-[#050507] h-2 overflow-hidden border border-[#dc2626]/25">
                  <div
                    className="h-full bg-[#ff3b2f] transition-all"
                    style={{ width: `${spiderSenseEnergy}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={triggerSpiderSenseSlowMo}
                disabled={spiderSenseEnergy < 40 || isSlowMoActive}
                className="min-h-[44px] border border-[#dc2626]/60 hover:border-[#ff3b2f] disabled:opacity-40 text-[#ff3b2f] px-3 py-2 flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>SLOW-MO [E]</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-[9px] text-[#f2efe6]/60 mb-1">
                  <span>WEB FLUID</span>
                  <span>
                    {ammo}/{maxAmmo}
                  </span>
                </div>
                <div className="w-full bg-[#050507] h-2 overflow-hidden border border-[#dc2626]/25">
                  <div
                    className="h-full bg-[#f2efe6] transition-all"
                    style={{ width: `${(ammo / maxAmmo) * 100}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={reloadWeb}
                disabled={ammo === maxAmmo}
                className="min-h-[44px] border border-[#f2efe6]/35 hover:border-[#ff3b2f] disabled:opacity-40 text-[#f2efe6] px-3 py-2 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>RELOAD [R]</span>
              </button>
            </div>

            <div className="text-[9px] text-[#f2efe6]/55 flex items-center md:justify-end">
              <span>TAP/CLICK 3D ARENA OR [SPACE] FIRE · [R] RELOAD · [E] SLOW-MO</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
