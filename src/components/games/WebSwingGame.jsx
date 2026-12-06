/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { playSound } from '../../utils/audio';
import { useSpiderAuth } from '../../context/AuthContext';
import {
  WEB_SWING_LEVELS,
  DIFFICULTY_MULTIPLIERS,
} from '../../data/arcadeLevelsData';
import {
  loadGameMasterProfile,
  saveGameMasterProfile,
  calculateUpdatedProfile,
  generateLocalAdaptiveChallenge,
  fetchAdaptiveLevelChallenge,
  DEFAULT_SKILL_PROFILE,
} from '../../utils/aiGameMaster';
import { createSpiderVerseStage } from './three/threeEngine';
import {
  createSkyscraperWindowTexture,
  createWaterTowerGroup,
  buildManhattanSkylineBackdrop,
} from './three/manhattanCityscape';
import {
  createSpiderManFigure,
  createOscorpDroneModel,
  createPumpkinBombModel,
  createMasonryDebrisModel,
  createCollectibleModel,
  createHazardSpecialModel,
} from './three/spiderModels';
import {
  Zap,
  RotateCcw,
  ArrowLeft,
  Star,
  Play,
  ArrowRight,
  Lock,
  Target,
} from 'lucide-react';

function disposeObj(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
    }
  });
}

export const WebSwingGame = ({ onBackToArcade, onAddScore }) => {
  const { userProfile, recordSession, syncAnswerResult } = useSpiderAuth();

  const [levelProgress, setLevelProgress] = useState(() => {
    try {
      const saved = localStorage.getItem('spider_web_swing_levels_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      1: { unlocked: true, stars: 0, bestScore: 0, bestDist: 0 },
      2: { unlocked: false, stars: 0, bestScore: 0, bestDist: 0 },
      3: { unlocked: false, stars: 0, bestScore: 0, bestDist: 0 },
      4: { unlocked: false, stars: 0, bestScore: 0, bestDist: 0 },
      5: { unlocked: false, stars: 0, bestScore: 0, bestDist: 0 },
      6: { unlocked: false, stars: 0, bestScore: 0, bestDist: 0 },
    };
  });

  const [selectedLevelId, setSelectedLevelId] = useState(1);
  const [difficulty, setDifficulty] = useState('NORMAL');
  const [inLevelSelect, setInLevelSelect] = useState(true);

  const [skillProfile, setSkillProfile] = useState(DEFAULT_SKILL_PROFILE);
  const [adaptiveChallenge, setAdaptiveChallenge] = useState(null);
  const [secondChanceActive, setSecondChanceActive] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [levelVictory, setLevelVictory] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [tokensCount, setTokensCount] = useState(0);
  const [combo, setCombo] = useState(1);
  const [maxCombo, setMaxCombo] = useState(1);
  const [spiderSenseEnergy, setSpiderSenseEnergy] = useState(0);
  const [isSlowMoActive, setIsSlowMoActive] = useState(false);
  const [boostEnergy, setBoostEnergy] = useState(100);
  const [screenShake, setScreenShake] = useState(false);
  const [levelStarsWon, setLevelStarsWon] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [gForce, setGForce] = useState(1.0);
  const [hasTargetedAnchor, setHasTargetedAnchor] = useState(false);
  const [statusCallout, setStatusCallout] = useState(null);

  const mountRef = useRef(null);
  const countdownRef = useRef(null);
  const calloutTimerRef = useRef(null);
  const keysRef = useRef({});
  const adaptiveRef = useRef(null);
  const skillRef = useRef(DEFAULT_SKILL_PROFILE);

  const currentLevelConfig =
    WEB_SWING_LEVELS.find((l) => l.id === selectedLevelId) || WEB_SWING_LEVELS[0];

  const engineRef = useRef({
    stage: null,
    hero: null,
    webLine: null,
    previewLine: null,
    anchorBeacon: null,
    sharedBuildingMat: null,
    sharedWindowTex: null,
    level: currentLevelConfig,
    difficulty: 'NORMAL',
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    levelVictory: false,
    scoreVal: 0,
    distanceMeters: 0,
    tokensVal: 0,
    comboVal: 1,
    maxComboVal: 1,
    spiderSenseEnergy: 0,
    isSlowMoActive: false,
    slowMoTimer: 0,
    boostEnergy: 100,
    secondChanceActive: false,
    secondChanceUsed: false,
    startTime: 0,
    nextBuildingX: -12,
    buildingCounter: 0,
    player: {
      x: 0,
      y: 13.5,
      vx: 14,
      vy: 0,
      isWebbed: false,
      anchorX: 0,
      anchorY: 0,
      ropeLength: 9,
      ropeAngle: 0,
      angularVel: 0,
      tensionForce: 0,
    },
    targetedAnchor: null,
    buildings: [],
    tokens: [],
    obstacles: [],
  });

  useEffect(() => {
    adaptiveRef.current = adaptiveChallenge;
  }, [adaptiveChallenge]);

  useEffect(() => {
    skillRef.current = skillProfile;
  }, [skillProfile]);

  const showCallout = useCallback((text, color = '#facc15') => {
    setStatusCallout({ text, color });
    if (calloutTimerRef.current) clearTimeout(calloutTimerRef.current);
    calloutTimerRef.current = setTimeout(() => setStatusCallout(null), 1150);
  }, []);

  const saveProgress = useCallback((levelId, stars, finalScore, finalDist) => {
    setLevelProgress((prev) => {
      const current = prev[levelId] || { unlocked: true, stars: 0, bestScore: 0, bestDist: 0 };
      const nextLevelId = levelId + 1;
      const nextLevelState = prev[nextLevelId] || {
        unlocked: false,
        stars: 0,
        bestScore: 0,
        bestDist: 0,
      };
      const updated = {
        ...prev,
        [levelId]: {
          unlocked: true,
          stars: Math.max(current.stars, stars),
          bestScore: Math.max(current.bestScore, finalScore),
          bestDist: Math.max(current.bestDist, finalDist),
        },
        ...(stars > 0 && nextLevelId <= WEB_SWING_LEVELS.length
          ? { [nextLevelId]: { ...nextLevelState, unlocked: true } }
          : {}),
      };
      try {
        localStorage.setItem('spider_web_swing_levels_v2', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    loadGameMasterProfile(userProfile?.id).then((prof) => {
      setSkillProfile(prof);
      const initial = generateLocalAdaptiveChallenge(prof, 'web_swing', selectedLevelId);
      setAdaptiveChallenge(initial);
      if (initial.secondChanceBoost) setSecondChanceActive(true);
    });
  }, [userProfile?.id, selectedLevelId]);

  const detectBestAnchor = useCallback((px, py, buildings) => {
    const anchorScale = adaptiveRef.current?.anchorSize || 1.0;
    const minDist = 4.0 / anchorScale;
    const maxDist = 24.0 * anchorScale;
    let best = null;
    let bestScore = -Infinity;

    for (const b of buildings) {
      if (b.x + b.width < px - 4 || b.x > px + 28) continue;
      for (const a of b.anchors) {
        const dx = a.x - px;
        const dy = a.y - py;
        const dist = Math.hypot(dx, dy);
        if (dx >= 1.2 && dy >= 1.5 && dist >= minDist && dist <= maxDist) {
          const elev = Math.atan2(dy, dx);
          const angleScore = Math.max(0, 1 - Math.abs(elev - 0.78) / (1.05 * Math.min(1.4, anchorScale)));
          const distScore = 1 - dist / maxDist;
          const total = angleScore * 0.6 + distScore * 0.4;
          if (total > bestScore) {
            bestScore = total;
            best = a;
          }
        }
      }
    }
    return best;
  }, []);

  const spawnWorldAhead = useCallback((targetX, config) => {
    const eng = engineRef.current;
    if (!eng.stage) return;
    const { scene } = eng.stage;

    const challenge = adaptiveRef.current;
    const isStruggling = challenge?.antiFrustrationActive || (challenge && challenge.difficulty <= 3);
    const isDominating = challenge?.antiBoredomActive || (challenge && challenge.difficulty >= 7);

    let minW = 7.5;
    let maxW = 12.5;
    let minGap = 4.5;
    let maxGap = 8.5;

    if (isStruggling) {
      minW = 10;
      maxW = 15;
      minGap = 3.2;
      maxGap = 5.8;
    } else if (isDominating) {
      minW = 6.5;
      maxW = 10;
      minGap = 6;
      maxGap = 10.5;
    }

    let obsFreq = config.obstacleFrequency;
    if (challenge) {
      obsFreq = Math.max(0.08, Math.min(0.55, obsFreq * challenge.spawnRate));
    }

    while (eng.nextBuildingX < targetX + 95) {
      eng.buildingCounter += 1;
      const idx = eng.buildingCounter;
      const w = minW + Math.random() * (maxW - minW);
      const roofY = idx <= 2 ? 4.8 : 4.2 + Math.random() * 5.2;

      const bGroup = new THREE.Group();
      const bodyGeo = new THREE.BoxGeometry(w, roofY, 8);
      const bodyMesh = new THREE.Mesh(bodyGeo, eng.sharedBuildingMat);
      bodyMesh.position.set(eng.nextBuildingX + w * 0.5, roofY * 0.5, 0);
      bodyMesh.receiveShadow = true;
      bGroup.add(bodyMesh);

      // Crimson roof rim
      const rim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.25, 0.35, 8.25),
        new THREE.MeshStandardMaterial({
          color: 0xff3b2f,
          emissive: 0x991b1b,
          emissiveIntensity: 0.4,
        })
      );
      rim.position.set(eng.nextBuildingX + w * 0.5, roofY, 0);
      bGroup.add(rim);

      // Rooftop water tower or spire + overhead swing gantry anchor pylon
      if (Math.random() > 0.45) {
        const wt = createWaterTowerGroup(0xff3b2f);
        wt.scale.setScalar(0.8);
        wt.position.set(eng.nextBuildingX + w * 0.35, roofY, -1.6);
        bGroup.add(wt);
      }

      // Elevated anchor spire (ensures Spider-Man swings overhead cleanly!)
      const anchorX = eng.nextBuildingX + w * 0.5;
      const anchorY = roofY + 11.5;
      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.16, 11.5, 6),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 })
      );
      pylon.position.set(anchorX, roofY + 5.75, -3.2);
      bGroup.add(pylon);

      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff3b2f })
      );
      beacon.position.set(anchorX, anchorY, -3.2);
      bGroup.add(beacon);

      scene.add(bGroup);

      const anchors = [
        { id: `a_${idx}_main`, x: anchorX, y: anchorY },
        { id: `a_${idx}_lead`, x: eng.nextBuildingX + w * 0.85, y: anchorY - 1.0 },
      ];

      eng.buildings.push({
        id: idx,
        x: eng.nextBuildingX,
        width: w,
        roofY,
        group: bGroup,
        anchors,
      });

      // Spawn 3D Tokens & Web Fluid canisters along swing arc
      if (idx > 1 && Math.random() < (isStruggling ? 0.85 : 0.72)) {
        const isFluid = Math.random() < (isStruggling ? 0.3 : 0.18);
        const tokenMesh = createCollectibleModel(isFluid);
        const tx = eng.nextBuildingX + w * 0.5 + (Math.random() - 0.5) * 4;
        const ty = roofY + 3.2 + Math.random() * 5.2;
        tokenMesh.position.set(tx, ty, 0);
        scene.add(tokenMesh);
        eng.tokens.push({
          id: Date.now() + Math.random(),
          x: tx,
          y: ty,
          type: isFluid ? 'web_fluid' : 'token',
          collected: false,
          mesh: tokenMesh,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Spawn 3D Obstacles (never on first 2 buildings)
      if (idx > 2 && Math.random() < obsFreq && config.allowedObstacles.length > 0) {
        const obsType =
          config.allowedObstacles[Math.floor(Math.random() * config.allowedObstacles.length)];
        let obsMesh;
        if (obsType === 'pumpkin_bomb') obsMesh = createPumpkinBombModel();
        else if (obsType === 'falling_debris') obsMesh = createMasonryDebrisModel();
        else if (obsType === 'electric_tower') obsMesh = createHazardSpecialModel('electric');
        else obsMesh = createOscorpDroneModel();

        const ox = eng.nextBuildingX + w + 2.0 + Math.random() * 2.5;
        const oy = roofY + 2.5 + Math.random() * 6.0;
        obsMesh.position.set(ox, oy, 0);
        scene.add(obsMesh);

        eng.obstacles.push({
          id: Date.now() + Math.random(),
          x: ox,
          y: oy,
          vx: obsType === 'pumpkin_bomb' ? -3.4 : obsType === 'drone' ? -1.8 : 0,
          vy: obsType === 'falling_debris' ? -2.4 : 0,
          type: obsType,
          radius: 1.05,
          warned: false,
          mesh: obsMesh,
        });
      }

      const gap = minGap + Math.random() * (maxGap - minGap);
      eng.nextBuildingX += w + gap;
    }
  }, []);

  const clearWorldObjects = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.stage) return;
    const { scene } = eng.stage;
    for (const b of eng.buildings) {
      scene.remove(b.group);
      disposeObj(b.group);
    }
    for (const t of eng.tokens) {
      scene.remove(t.mesh);
      disposeObj(t.mesh);
    }
    for (const o of eng.obstacles) {
      scene.remove(o.mesh);
      disposeObj(o.mesh);
    }
    eng.buildings = [];
    eng.tokens = [];
    eng.obstacles = [];
  }, []);

  const handleWebShoot = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;
    const player = eng.player;
    if (player.isWebbed) return;

    const target =
      eng.targetedAnchor || detectBestAnchor(player.x, player.y, eng.buildings);
    if (!target) return;

    player.isWebbed = true;
    player.anchorX = target.x;
    player.anchorY = target.y;

    const rx = player.x - target.x;
    const ry = player.y - target.y;
    player.ropeLength = Math.max(4.5, Math.min(18, Math.hypot(rx, ry)));
    player.ropeAngle = Math.atan2(rx, -ry);

    const tx = Math.cos(player.ropeAngle);
    const ty = Math.sin(player.ropeAngle);
    const tanSpeed = player.vx * tx + player.vy * ty;
    player.angularVel = Math.max(0.8, tanSpeed / player.ropeLength);

    playSound('web_shoot');
  }, [detectBestAnchor]);

  const handleWebRelease = useCallback(() => {
    const eng = engineRef.current;
    const player = eng.player;
    if (!player.isWebbed) return;
    player.isWebbed = false;

    const tanSpeed = player.angularVel * player.ropeLength;
    player.vx = Math.max(8, tanSpeed * Math.cos(player.ropeAngle));
    player.vy = tanSpeed * Math.sin(player.ropeAngle);

    if (Math.abs(player.ropeAngle) < 0.35 && player.vx > 10) {
      const diffMult = DIFFICULTY_MULTIPLIERS[eng.difficulty].scoreMult;
      const bonus = Math.round(200 * diffMult * eng.comboVal);
      player.vx += 3.8;
      player.vy += 3.6;
      eng.scoreVal += bonus;
      setScore(eng.scoreVal);
      playSound('combo');
      showCallout(`APEX SLINGSHOT! +${bonus}`, '#facc15');
    } else {
      playSound('web_release');
    }
  }, [showCallout]);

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
      showCallout('SPIDER-SENSE TIME WARP!', '#facc15');
    }
  }, [showCallout]);

  const triggerBoost = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;
    if (eng.boostEnergy >= 25) {
      eng.boostEnergy -= 25;
      setBoostEnergy(Math.round(eng.boostEnergy));
      eng.player.vx = Math.min(eng.player.vx + 7.5, 28);
      eng.player.vy = Math.max(eng.player.vy + 5.5, 6.5);
      playSound('thwip');
      showCallout('WEB-ZIP BOOST!', '#38bdf8');
    }
  }, [showCallout]);

  const startLevel = useCallback(
    (levelId) => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      const config = WEB_SWING_LEVELS.find((l) => l.id === levelId) || WEB_SWING_LEVELS[0];

      setSelectedLevelId(levelId);
      setInLevelSelect(false);
      setIsPlaying(false);
      setIsPaused(false);
      setLevelVictory(false);
      setGameOver(false);
      setScore(0);
      setDistance(0);
      setTokensCount(0);
      setCombo(1);
      setMaxCombo(1);
      setSpiderSenseEnergy(0);
      setIsSlowMoActive(false);
      setBoostEnergy(100);
      setStatusCallout(null);
      setCountdown(3);
      setRetryCount((r) => r + 1);

      const eng = engineRef.current;
      clearWorldObjects();
      eng.level = config;
      eng.difficulty = difficulty;
      eng.isPlaying = false;
      eng.isPaused = false;
      eng.gameOver = false;
      eng.levelVictory = false;
      eng.scoreVal = 0;
      eng.distanceMeters = 0;
      eng.tokensVal = 0;
      eng.comboVal = 1;
      eng.maxComboVal = 1;
      eng.spiderSenseEnergy = 0;
      eng.isSlowMoActive = false;
      eng.slowMoTimer = 0;
      eng.boostEnergy = 100;
      eng.secondChanceUsed = false;
      eng.secondChanceActive = Boolean(adaptiveRef.current?.secondChanceBoost);
      eng.nextBuildingX = -10;
      eng.buildingCounter = 0;
      eng.player = {
        x: 0,
        y: 13.5,
        vx: 11 + config.baseSpeed * 0.7,
        vy: 1.5,
        isWebbed: false,
        anchorX: 0,
        anchorY: 0,
        ropeLength: 9,
        ropeAngle: 0,
        angularVel: 0,
        tensionForce: 0,
      };
      eng.targetedAnchor = null;

      if (eng.stage) {
        spawnWorldAhead(0, config);
      }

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
          eng.startTime = performance.now();
          setIsPlaying(true);
          return null;
        });
      }, 650);
    },
    [difficulty, clearWorldObjects, spawnWorldAhead]
  );

  useEffect(() => {
    const eng = engineRef.current;
    eng.isPlaying = isPlaying;
    eng.isPaused = isPaused;
    eng.gameOver = gameOver;
    eng.levelVictory = levelVictory;
  }, [isPlaying, isPaused, gameOver, levelVictory]);

  // Mount Three.js Manhattan Canyon Scene
  useEffect(() => {
    if (inLevelSelect || !mountRef.current) return;

    const stage = createSpiderVerseStage(mountRef.current, {
      fov: 54,
      backgroundColor: 0x07070b,
      fogDensity: 0.0085,
      cameraPos: [4, 11, 24],
      lookAt: [6, 10, 0],
    });
    engineRef.current.stage = stage;
    const { scene, camera, renderer, isSoftwareGl } = stage;

    const winTex = createSkyscraperWindowTexture('#ff3b2f', '#0d101b');
    winTex.repeat.set(1, 2);
    const bMat = new THREE.MeshStandardMaterial({
      map: winTex,
      emissiveMap: winTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.65,
      metalness: 0.3,
    });
    engineRef.current.sharedWindowTex = winTex;
    engineRef.current.sharedBuildingMat = bMat;

    // Street canyon floor plane
    const street = new THREE.Mesh(
      new THREE.PlaneGeometry(4000, 50),
      new THREE.MeshStandardMaterial({ color: 0x050508, roughness: 0.9 })
    );
    street.rotation.x = -Math.PI / 2;
    street.position.set(1500, 0, 0);
    scene.add(street);

    // Distant skyline backdrop that follows camera X
    const backdrop = buildManhattanSkylineBackdrop(scene, {
      count: isSoftwareGl ? 28 : 48,
      minRadius: 34,
      maxRadius: 90,
      centerZOffset: -24,
      baseY: -12,
      minHeight: 28,
      maxHeight: 68,
      accentHex: '#ff3b2f',
    });

    // Articulated 3D Spider-Man Hero
    const hero = createSpiderManFigure('peter-616', { scale: 0.85 });
    hero.root.rotation.y = Math.PI / 2;
    scene.add(hero.root);
    engineRef.current.hero = hero;

    // Tensile 3D Web Tether Cylinder
    const webLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1, 8),
      new THREE.MeshBasicMaterial({ color: 0xf2efe6 })
    );
    webLine.visible = false;
    scene.add(webLine);
    engineRef.current.webLine = webLine;

    // Aim preview dashed line + golden lock-on diamond
    const previewGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    const previewLine = new THREE.Line(
      previewGeo,
      new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.55 })
    );
    previewLine.visible = false;
    scene.add(previewLine);
    engineRef.current.previewLine = previewLine;

    const anchorBeacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true })
    );
    anchorBeacon.visible = false;
    scene.add(anchorBeacon);
    engineRef.current.anchorBeacon = anchorBeacon;

    // Initial skyline chunk
    spawnWorldAhead(0, engineRef.current.level);

    const vecOrigin = new THREE.Vector3();
    const vecAnchor = new THREE.Vector3();
    const vecDiff = new THREE.Vector3();
    let animId = 0;
    let lastTime = performance.now();
    let uiSyncTimer = 0;

    const finalizeAiTelemetry = (success, eng, curDist) => {
      const accuracy = Math.min(
        100,
        Math.round((eng.tokensVal / Math.max(1, eng.level.tokenTarget)) * 100)
      );
      const durationSec = Math.max(
        1,
        Math.round((performance.now() - (eng.startTime || performance.now())) / 1000)
      );
      const metrics = {
        gameId: 'web_swing',
        levelId: eng.level.id,
        success,
        score: eng.scoreVal,
        currentCombo: eng.comboVal,
        maxCombo: eng.maxComboVal,
        accuracy,
        damageTaken: success ? 0 : 1,
        distanceTravelled: curDist,
        levelCompletionTime: durationSec,
        retries: retryCount,
        survivalSeconds: durationSec,
      };
      const updated = calculateUpdatedProfile(skillRef.current, metrics);
      setSkillProfile(updated);
      saveGameMasterProfile(updated, userProfile?.id);
      fetchAdaptiveLevelChallenge(
        'web_swing',
        success ? eng.level.id + 1 : eng.level.id,
        updated,
        metrics
      ).then((nextCh) => {
        setAdaptiveChallenge(nextCh);
        if (nextCh.secondChanceBoost) setSecondChanceActive(true);
      });
    };

    const triggerSecondChance = (eng, label, safeY) => {
      eng.secondChanceUsed = true;
      eng.secondChanceActive = false;
      setSecondChanceActive(false);
      eng.player.isWebbed = false;
      eng.player.vy = 13;
      eng.player.vx = Math.max(eng.player.vx, 14);
      eng.player.y = Math.max(eng.player.y, safeY);
      playSound('powerup');
      showCallout(label, '#facc15');
    };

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
      const player = eng.player;

      if (active) {
        const level = eng.level;
        const diffMult = DIFFICULTY_MULTIPLIERS[eng.difficulty];

        if (eng.isSlowMoActive) {
          eng.slowMoTimer -= rawDt;
          if (eng.slowMoTimer <= 0) {
            eng.isSlowMoActive = false;
            setIsSlowMoActive(false);
          }
        }

        eng.boostEnergy = Math.min(100, eng.boostEnergy + rawDt * 12);

        const bestAnchor = detectBestAnchor(player.x, player.y, eng.buildings);
        eng.targetedAnchor = bestAnchor;

        // Sub-stepped pendulum / ballistic physics
        const SUB = 3;
        const subDt = dt / SUB;
        const grav = level.gravity * 36;

        for (let s = 0; s < SUB; s++) {
          if (player.isWebbed) {
            const angAcc = -(grav / player.ropeLength) * Math.sin(player.ropeAngle);
            player.angularVel += angAcc * subDt;
            if (keysRef.current.KeyA || keysRef.current.ArrowLeft) player.angularVel -= 1.2 * subDt;
            if (keysRef.current.KeyD || keysRef.current.ArrowRight) player.angularVel += 1.4 * subDt;
            player.angularVel *= 0.999;
            player.ropeAngle += player.angularVel * subDt;

            player.x = player.anchorX + player.ropeLength * Math.sin(player.ropeAngle);
            player.y = player.anchorY - player.ropeLength * Math.cos(player.ropeAngle);

            const tan = player.angularVel * player.ropeLength;
            player.vx = tan * Math.cos(player.ropeAngle);
            player.vy = tan * Math.sin(player.ropeAngle);
            const centripetal = (tan * tan) / player.ropeLength;
            player.tensionForce = grav * Math.cos(player.ropeAngle) + centripetal;
          } else {
            player.vy -= grav * subDt;
            player.vy = Math.max(-22, player.vy);
            if (keysRef.current.KeyA || keysRef.current.ArrowLeft) {
              player.vx = Math.max(7, player.vx - 8 * subDt);
            }
            if (keysRef.current.KeyD || keysRef.current.ArrowRight) {
              player.vx = Math.min(level.maxSpeed * 2.1 * diffMult.speedScale, player.vx + 9 * subDt);
            }
            player.x += player.vx * diffMult.speedScale * subDt;
            player.y += player.vy * subDt;
            player.tensionForce = 0;
          }
        }

        // Stream skyscrapers ahead & prune buildings far behind
        spawnWorldAhead(player.x, level);
        while (eng.buildings.length > 0 && eng.buildings[0].x + eng.buildings[0].width < player.x - 32) {
          const old = eng.buildings.shift();
          scene.remove(old.group);
          disposeObj(old.group);
        }

        const curDist = Math.max(0, Math.floor(player.x * 2.2));
        eng.distanceMeters = curDist;

        // Victory Check
        if (curDist >= level.targetDistance) {
          eng.levelVictory = true;
          setLevelVictory(true);
          setDistance(curDist);
          playSound('level_complete');

          let stars = 1;
          if (eng.scoreVal >= level.targetScore) stars += 1;
          if (eng.tokensVal >= level.tokenTarget) stars += 1;
          setLevelStarsWon(stars);

          saveProgress(level.id, stars, eng.scoreVal, curDist);
          if (onAddScore) onAddScore(eng.scoreVal);
          syncAnswerResult(true, level.xpReward, eng.comboVal);
          recordSession({
            gameMode: `web_swing_lvl_${level.id}`,
            score: eng.scoreVal,
            questionsAnswered: eng.tokensVal,
            correctAnswers: eng.tokensVal,
            accuracy: 100,
            bestStreak: eng.maxComboVal,
            xpEarned: level.xpReward,
            completedAt: new Date().toISOString(),
            factsDiscovered: 1,
          });
          finalizeAiTelemetry(true, eng, curDist);
        }

        // Street crash check
        if (player.y <= 0.7 && !eng.gameOver && !eng.levelVictory) {
          if (eng.secondChanceActive && !eng.secondChanceUsed) {
            triggerSecondChance(eng, 'SPIDER-SENSE SECOND CHANCE VAULT!', 10);
          } else {
            eng.gameOver = true;
            setGameOver(true);
            setScreenShake(true);
            playSound('game_over');
            saveProgress(level.id, 0, eng.scoreVal, curDist);
            if (onAddScore) onAddScore(eng.scoreVal);
            finalizeAiTelemetry(false, eng, curDist);
          }
        }

        // Building rooftop collision check
        if (!eng.gameOver && !eng.levelVictory) {
          for (const b of eng.buildings) {
            if (
              player.x + 0.55 > b.x &&
              player.x - 0.55 < b.x + b.width &&
              player.y - 0.85 < b.roofY
            ) {
              if (eng.secondChanceActive && !eng.secondChanceUsed) {
                triggerSecondChance(eng, 'ROOFTOP PARKOUR RECOVERY!', b.roofY + 4.5);
                break;
              } else {
                eng.gameOver = true;
                setGameOver(true);
                setScreenShake(true);
                playSound('hit');
                saveProgress(level.id, 0, eng.scoreVal, curDist);
                if (onAddScore) onAddScore(eng.scoreVal);
                finalizeAiTelemetry(false, eng, curDist);
                break;
              }
            }
          }
        }

        // Token pickups
        for (let i = eng.tokens.length - 1; i >= 0; i--) {
          const t = eng.tokens[i];
          t.mesh.rotation.y += dt * 3.5;
          t.mesh.position.y = t.y + Math.sin(now * 0.005 + t.phase) * 0.45;
          if (!t.collected && Math.hypot(player.x - t.x, player.y - t.mesh.position.y) < 1.95) {
            t.collected = true;
            scene.remove(t.mesh);
            disposeObj(t.mesh);
            eng.tokens.splice(i, 1);

            eng.tokensVal += 1;
            setTokensCount(eng.tokensVal);

            if (t.type === 'web_fluid') {
              eng.spiderSenseEnergy = Math.min(100, eng.spiderSenseEnergy + 30);
              eng.boostEnergy = 100;
              eng.scoreVal += 450;
              setScore(eng.scoreVal);
              playSound('powerup');
              showCallout('WEB FLUID MAX +450', '#38bdf8');
            } else {
              eng.comboVal = Math.min(5, eng.comboVal + 1);
              eng.maxComboVal = Math.max(eng.maxComboVal, eng.comboVal);
              setCombo(eng.comboVal);
              setMaxCombo(eng.maxComboVal);
              eng.spiderSenseEnergy = Math.min(100, eng.spiderSenseEnergy + 10);
              const pts = Math.round(200 * diffMult.scoreMult * eng.comboVal);
              eng.scoreVal += pts;
              setScore(eng.scoreVal);
              playSound('token');
              showCallout(`+${pts} (${eng.comboVal}x)`, '#facc15');
            }
          } else if (t.x < player.x - 24) {
            scene.remove(t.mesh);
            disposeObj(t.mesh);
            eng.tokens.splice(i, 1);
          }
        }

        // Obstacles simulation & hit check
        const adaptiveObsSpeed = (adaptiveRef.current?.obstacleSpeed || 1.0) * diffMult.speedScale;
        for (let i = eng.obstacles.length - 1; i >= 0; i--) {
          const obs = eng.obstacles[i];
          obs.x += obs.vx * adaptiveObsSpeed * dt;
          obs.y += obs.vy * adaptiveObsSpeed * dt;
          obs.mesh.position.set(obs.x, obs.y, 0);
          obs.mesh.rotation.y += dt * 2.5;

          const dist = Math.hypot(player.x - obs.x, player.y - obs.y);
          if (dist < 6.5 && !obs.warned) {
            obs.warned = true;
            playSound('spider-sense');
          }
          if (dist < obs.radius + 0.72 && !eng.gameOver && !eng.levelVictory) {
            if (eng.secondChanceActive && !eng.secondChanceUsed) {
              triggerSecondChance(eng, 'DANGER DEFLECTED!', player.y + 4);
              obs.x = -999;
            } else {
              eng.gameOver = true;
              setGameOver(true);
              setScreenShake(true);
              playSound('hit');
              saveProgress(level.id, 0, eng.scoreVal, curDist);
              if (onAddScore) onAddScore(eng.scoreVal);
              finalizeAiTelemetry(false, eng, curDist);
              break;
            }
          }
          if (obs.x < player.x - 25 || obs.y < -4) {
            scene.remove(obs.mesh);
            disposeObj(obs.mesh);
            eng.obstacles.splice(i, 1);
          }
        }

        uiSyncTimer += rawDt;
        if (uiSyncTimer >= 0.08) {
          uiSyncTimer = 0;
          setDistance(curDist);
          setBoostEnergy(Math.round(eng.boostEnergy));
          setSpiderSenseEnergy(Math.round(eng.spiderSenseEnergy));
          setHasTargetedAnchor(Boolean(eng.targetedAnchor));
          setSpeedKmh(Math.round(Math.hypot(player.vx, player.vy) * 4.2));
          setGForce(Number((1.0 + Math.abs(player.tensionForce) / 40).toFixed(1)));
        }
      }

      // Pose 3D Spider-Man Hero & Camera
      hero.root.position.set(player.x, player.y, 0);
      if (player.isWebbed) {
        hero.root.rotation.z = THREE.MathUtils.clamp(player.ropeAngle * 0.65, -0.7, 0.7);
        hero.rightArm.rotation.x = -2.6;
        hero.leftArm.rotation.x = -0.6;
        hero.leftLeg.rotation.x = 0.55;
        hero.rightLeg.rotation.x = 0.25;
      } else {
        hero.root.rotation.z = THREE.MathUtils.clamp(player.vy * 0.035, -0.5, 0.5);
        hero.rightArm.rotation.x = -0.5;
        hero.leftArm.rotation.x = 0.4;
        hero.leftLeg.rotation.x = -0.3;
        hero.rightLeg.rotation.x = 0.4;
      }

      // Update Web Line / Preview Line
      if (player.isWebbed) {
        vecOrigin.set(player.x, player.y + 1.15, 0);
        vecAnchor.set(player.anchorX, player.anchorY, -3.2);
        vecDiff.copy(vecAnchor).sub(vecOrigin);
        webLine.visible = true;
        webLine.scale.set(1, Math.max(0.1, vecDiff.length()), 1);
        webLine.position.copy(vecOrigin).addScaledVector(vecDiff, 0.5);
        webLine.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          vecDiff.clone().normalize()
        );
        previewLine.visible = false;
        anchorBeacon.visible = false;
      } else {
        webLine.visible = false;
        if (eng.targetedAnchor) {
          previewLine.visible = true;
          const posAttr = previewLine.geometry.attributes.position;
          posAttr.setXYZ(0, player.x, player.y + 1.0, 0);
          posAttr.setXYZ(1, eng.targetedAnchor.x, eng.targetedAnchor.y, -3.2);
          posAttr.needsUpdate = true;

          anchorBeacon.visible = true;
          anchorBeacon.position.set(eng.targetedAnchor.x, eng.targetedAnchor.y, -3.2);
          anchorBeacon.rotation.y += rawDt * 3.2;
        } else {
          previewLine.visible = false;
          anchorBeacon.visible = false;
        }
      }

      // Smooth 3D Chase Camera
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, player.x + 5.5, rawDt * 7);
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        THREE.MathUtils.clamp(player.y * 0.55 + 6.0, 9.5, 22),
        rawDt * 5
      );
      camera.lookAt(player.x + 7.5, THREE.MathUtils.clamp(player.y * 0.7 + 2.5, 6, 18), 0);

      backdrop.group.position.x = camera.position.x;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      clearWorldObjects();
      engineRef.current.stage = null;
      stage.dispose();
    };
  }, [
    inLevelSelect,
    clearWorldObjects,
    detectBestAnchor,
    onAddScore,
    recordSession,
    retryCount,
    saveProgress,
    showCallout,
    spawnWorldAhead,
    syncAnswerResult,
    userProfile?.id,
  ]);

  useEffect(() => {
    const onKeyDown = (e) => {
      keysRef.current[e.code] = true;
      if (inLevelSelect) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleWebShoot();
      } else if (e.code === 'KeyE') {
        triggerSpiderSenseSlowMo();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyW') {
        triggerBoost();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (isPlaying && !gameOver && !levelVictory) {
          setIsPaused((prev) => !prev);
          playSound('click');
        }
      }
    };
    const onKeyUp = (e) => {
      keysRef.current[e.code] = false;
      if (e.code === 'Space') handleWebRelease();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    inLevelSelect,
    isPlaying,
    gameOver,
    levelVictory,
    handleWebShoot,
    handleWebRelease,
    triggerSpiderSenseSlowMo,
    triggerBoost,
  ]);

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (calloutTimerRef.current) clearTimeout(calloutTimerRef.current);
    };
  }, []);

  return (
    <section className="space-y-5" id="web-swing-arcade-game">
      {/* Header Banner */}
      <div className="spidey-glass text-[#f2efe6] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                ARCADE #07 · THREE.JS 3D
              </span>
              <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/75">
                3D PENDULUM SKYLINE
              </span>
            </div>
            <h1 className="font-comic text-4xl sm:text-5xl text-[#f2efe6] tracking-wide">
              Web Swing: New York 3D
            </h1>
            <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/70 mt-1.5 max-w-xl leading-relaxed">
              Swing through an endless 3D dark Manhattan corridor. Latch rooftop pylons, nail bottom-arc apex slingshots, and evade Oscorp hazards.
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
                Select 3D Swing Sector & Difficulty
              </h2>
              <p className="text-xs font-normal text-[#f2efe6]/65 mt-1">
                Reach target distance and collect tokens across 3D Manhattan skylines.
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
                  className={`min-h-[36px] px-3 py-1.5 spidey-mono text-[10px] cursor-pointer transition-colors ${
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

          <div className="bg-[#050507]/65 text-[#f2efe6] p-4 border border-[#dc2626]/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="spidey-mono text-[10px] text-[#ff3b2f] inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  AI GAME MASTER · {skillProfile.adaptiveRank.toUpperCase()} (LVL {skillProfile.skillLevel}/10)
                </span>
                {adaptiveChallenge?.secondChanceBoost && (
                  <span className="spidey-mono text-[9px] text-[#ff3b2f] border border-[#dc2626]/45 px-2 py-0.5">
                    SECOND CHANCE SHIELD ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs font-normal text-[#f2efe6]/70">
                {adaptiveChallenge?.tacticalBrief ||
                  'AI Game Master dynamically tunes rooftop anchor spacing and hazard speed.'}
              </p>
            </div>
            <div className="grid grid-cols-3 border border-[#dc2626]/30 bg-[#0a0a0d] divide-x divide-[#dc2626]/20 text-center spidey-mono text-[10px] min-w-[230px]">
              <div className="px-3 py-2">
                <div className="text-[9px] text-[#f2efe6]/50">MOVEMENT</div>
                <div className="text-[#ff3b2f] mt-0.5">{skillProfile.movementSkill}/10</div>
              </div>
              <div className="px-3 py-2">
                <div className="text-[9px] text-[#f2efe6]/50">REACTION</div>
                <div className="text-[#f2efe6] mt-0.5">{skillProfile.reactionSkill}/10</div>
              </div>
              <div className="px-3 py-2">
                <div className="text-[9px] text-[#f2efe6]/50">RATE</div>
                <div className="text-[#ff3b2f] mt-0.5">{skillProfile.performanceScore}%</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WEB_SWING_LEVELS.map((lvl) => {
              const prog = levelProgress[lvl.id] || {
                unlocked: lvl.unlockedByDefault || false,
                stars: 0,
                bestScore: 0,
                bestDist: 0,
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
                        STAGE {lvl.id} · {lvl.targetDistance}M
                      </span>
                      {isLocked ? (
                        <span className="flex items-center gap-1 spidey-mono text-[10px] text-[#f2efe6]/45">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      ) : (
                        <div className="flex gap-1">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= prog.stars ? 'fill-[#ff3b2f] text-[#ff3b2f]' : 'text-[#f2efe6]/20'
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
                      <div>DIST: {lvl.targetDistance}M</div>
                      <div>TOKENS: {lvl.tokenTarget}</div>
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

      {/* Playable 3D Swing Viewport */}
      {!inLevelSelect && (
        <div className="border border-[#dc2626]/35 bg-[#050507] p-3 sm:p-4 space-y-3">
          {/* Top Telemetry Bar */}
          <div className="bg-[#0a0a0d] text-[#f2efe6] p-3 border border-[#dc2626]/25 flex flex-wrap items-center justify-between gap-2 spidey-mono text-[10px]">
            <div className="flex items-center gap-3">
              <span className="text-[#ff3b2f]">
                S{currentLevelConfig.id}: {currentLevelConfig.name}
              </span>
              <span className="text-[#f2efe6] tabular-nums">
                {distance}m / {currentLevelConfig.targetDistance}m
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 tabular-nums">
              <span>
                SCORE <strong className="text-[#ff3b2f]">{score.toLocaleString()}</strong>
              </span>
              <span>
                TOKENS <strong className="text-[#f2efe6]">{tokensCount}/{currentLevelConfig.tokenTarget}</strong>
              </span>
              <span className="text-[#f2efe6]/85 hidden sm:inline">{speedKmh} KM/H</span>
              <span className="text-[#ff3b2f] hidden md:inline">{gForce}G</span>
              <span className="px-2 py-0.5 border border-[#dc2626]/40">{combo}x</span>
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

          {/* 3D Canvas Viewport */}
          <div
            className={`relative w-full h-[380px] sm:h-[480px] border border-[#dc2626]/40 overflow-hidden select-none bg-[#050507] cursor-pointer ${
              screenShake ? 'shake-comic' : ''
            }`}
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleWebShoot();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleWebRelease();
            }}
            onPointerCancel={handleWebRelease}
          >
            <div ref={mountRef} className="w-full h-full" />

            <div className="absolute top-3 left-3 bg-[#050507]/85 border border-[#dc2626]/40 px-2.5 py-1 spidey-mono text-[10px] text-[#f2efe6]/85 flex items-center gap-1.5 pointer-events-none">
              <Target
                className={`w-3.5 h-3.5 ${hasTargetedAnchor ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/45'}`}
              />
              <span>
                {hasTargetedAnchor
                  ? 'ANCHOR READY [HOLD SPACE / TOUCH]'
                  : 'AIRBORNE'}
              </span>
            </div>

            {statusCallout && (
              <div
                className="absolute top-3 right-3 bg-[#050507]/90 border border-[#dc2626]/50 px-3 py-1 spidey-mono text-[10px] pointer-events-none"
                style={{ color: statusCallout.color }}
              >
                {statusCallout.text}
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 bg-[#050507]/80 flex items-center justify-center pointer-events-none z-30">
                <div className="text-center">
                  <div className="font-comic text-7xl sm:text-9xl text-[#ff3b2f] tabular-nums">{countdown}</div>
                  <div className="spidey-mono text-xs sm:text-sm tracking-[0.2em] text-[#f2efe6] mt-2">
                    READY TO SWING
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
                    Hold SPACE, mouse button, or touch screen to attach web line. Release near the bottom of your arc for Apex Slingshot boost.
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
                      className="min-h-[42px] border border-[#f2efe6]/25 hover:border-[#ff3b2f] text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] cursor-pointer"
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
                    SKYLINE CLEARED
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
                      <span>DISTANCE</span>
                      <span className="text-[#ff3b2f]">{distance}m</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SCORE</span>
                      <span className="text-[#f2efe6]">{score.toLocaleString()} PTS</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TOKENS</span>
                      <span>
                        {tokensCount}/{currentLevelConfig.tokenTarget}
                      </span>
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
                    {selectedLevelId < WEB_SWING_LEVELS.length ? (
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
                    WIPEOUT
                  </span>
                  <h3 className="font-comic text-3xl tracking-wide text-[#f2efe6]">
                    Crashed in Manhattan
                  </h3>
                  <p className="spidey-mono text-xs text-[#f2efe6]/70 tabular-nums">
                    {distance}m · {score.toLocaleString()} PTS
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleWebShoot();
                }}
                onPointerUp={(e) => {
                  e.preventDefault();
                  handleWebRelease();
                }}
                onPointerCancel={handleWebRelease}
                className="min-h-[44px] flex-1 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-4 py-2 cursor-pointer transition-colors"
              >
                HOLD TO SWING [SPACE]
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-[9px] text-[#f2efe6]/60 mb-1">
                  <span>WEB BOOST</span>
                  <span>{boostEnergy}%</span>
                </div>
                <div className="w-full bg-[#050507] h-2 border border-[#dc2626]/25">
                  <div className="h-full bg-[#f2efe6]" style={{ width: `${boostEnergy}%` }} />
                </div>
              </div>
              <button
                type="button"
                onClick={triggerBoost}
                disabled={boostEnergy < 25}
                className="min-h-[44px] border border-[#f2efe6]/35 hover:border-[#ff3b2f] disabled:opacity-40 text-[#f2efe6] px-3 py-2 cursor-pointer"
              >
                BOOST [SHIFT]
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-[9px] text-[#f2efe6]/60 mb-1">
                  <span>SLOW-MO</span>
                  <span>{spiderSenseEnergy}%</span>
                </div>
                <div className="w-full bg-[#050507] h-2 border border-[#dc2626]/25">
                  <div className="h-full bg-[#ff3b2f]" style={{ width: `${spiderSenseEnergy}%` }} />
                </div>
              </div>
              <button
                type="button"
                onClick={triggerSpiderSenseSlowMo}
                disabled={spiderSenseEnergy < 40 || isSlowMoActive}
                className="min-h-[44px] border border-[#dc2626]/60 hover:border-[#ff3b2f] disabled:opacity-40 text-[#ff3b2f] px-3 py-2 cursor-pointer"
              >
                SLOW-MO [E]
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
