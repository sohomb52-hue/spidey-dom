/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { playSound } from '../../utils/audio';
import { useSpiderAuth } from '../../context/AuthContext';
import {
  SPIDER_SENSE_LEVELS,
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
  buildManhattanSkylineBackdrop,
  createRooftopConcreteTexture,
  createWaterTowerGroup,
} from './three/manhattanCityscape';
import {
  createSpiderManFigure,
  createTaxiSpeederModel,
  createMasonryDebrisModel,
  createPumpkinBombModel,
  createRhinoMechModel,
  createHazardSpecialModel,
} from './three/spiderModels';
import {
  Zap,
  Heart,
  RotateCcw,
  ArrowLeft,
  Star,
  Play,
  ArrowRight,
  Lock,
} from 'lucide-react';

const DANGER_TEMPLATES = {
  car: {
    name: 'CHARGING SPEEDER CAB',
    requiredAction: 'JUMP',
    actionHint: 'JUMP OVER IT! [↑ JUMP / W]',
    direction: 'left',
    startPos: [-16, 0.4, 2.0],
    endPos: [0, 0.4, 2.0],
    color: 0xfacc15,
  },
  debris: {
    name: 'FALLING MASONRY BRICKS',
    requiredAction: 'LEFT',
    actionHint: 'VAULT LEFT! [← LEFT / A]',
    direction: 'top',
    startPos: [0.3, 15.5, 1.8],
    endPos: [0.2, 1.1, 2.0],
    color: 0xff3b2f,
  },
  projectile: {
    name: 'PUMPKIN BOMB MISSILE',
    requiredAction: 'WEB',
    actionHint: 'WEB COUNTER IN MID-AIR! [SPACE / WEB]',
    direction: 'right',
    startPos: [15.5, 4.4, -3.0],
    endPos: [0.3, 1.8, 1.9],
    color: 0xea580c,
  },
  enemy: {
    name: 'RHINO CRUSHING CHARGE',
    requiredAction: 'DUCK',
    actionHint: 'DUCK UNDER CHARGE! [↓ DUCK / S]',
    direction: 'center',
    startPos: [0, 0.2, -18.5],
    endPos: [0, 0.2, 1.8],
    color: 0x94a3b8,
  },
  electric: {
    name: 'ELECTRO VOLTAGE ARC',
    requiredAction: 'RIGHT',
    actionHint: 'EVADE RIGHT! [→ RIGHT / D]',
    direction: 'left',
    startPos: [-14.5, 1.8, 0.5],
    endPos: [-0.2, 1.4, 2.0],
    color: 0x38bdf8,
  },
  web_trap: {
    name: 'SYMBIOTE TENDRIL NET',
    requiredAction: 'WEB',
    actionHint: 'FIRE COUNTER-WEB! [SPACE / WEB]',
    direction: 'center',
    startPos: [0, 2.6, -16.5],
    endPos: [0, 1.5, 1.9],
    color: 0xa855f7,
  },
  laser: {
    name: 'OSCORP DRONE LASER SWEEP',
    requiredAction: 'DUCK',
    actionHint: 'DUCK UNDER LASER! [↓ DUCK / S]',
    direction: 'top',
    startPos: [0, 8.2, -14.0],
    endPos: [0, 1.85, 2.0],
    color: 0xff3b2f,
  },
};

function buildThreatMesh(type) {
  let model;
  if (type === 'car') model = createTaxiSpeederModel();
  else if (type === 'debris') model = createMasonryDebrisModel();
  else if (type === 'projectile') model = createPumpkinBombModel();
  else if (type === 'enemy') model = createRhinoMechModel();
  else model = createHazardSpecialModel(type);

  const wrapper = new THREE.Group();
  wrapper.add(model);
  return wrapper;
}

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

export const SpiderSenseGame = ({ onBackToArcade, onAddScore }) => {
  const { userProfile, recordSession, syncAnswerResult } = useSpiderAuth();

  const [levelProgress, setLevelProgress] = useState(() => {
    try {
      const saved = localStorage.getItem('spider_sense_reaction_levels_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      1: { unlocked: true, stars: 0, bestScore: 0, fastestMs: 0 },
      2: { unlocked: false, stars: 0, bestScore: 0, fastestMs: 0 },
      3: { unlocked: false, stars: 0, bestScore: 0, fastestMs: 0 },
      4: { unlocked: false, stars: 0, bestScore: 0, fastestMs: 0 },
      5: { unlocked: false, stars: 0, bestScore: 0, fastestMs: 0 },
      6: { unlocked: false, stars: 0, bestScore: 0, fastestMs: 0 },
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
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [threatsCleared, setThreatsCleared] = useState(0);
  const [perfectDodges, setPerfectDodges] = useState(0);
  const [fastestReactionSec, setFastestReactionSec] = useState(null);
  const [activeDanger, setActiveDanger] = useState(null);
  const [windowPct, setWindowPct] = useState(100);
  const [spiderSenseEnergy, setSpiderSenseEnergy] = useState(0);
  const [isSlowMoActive, setIsSlowMoActive] = useState(false);
  const [feedbackText, setFeedbackText] = useState(null);
  const [screenShake, setScreenShake] = useState(false);
  const [levelStarsWon, setLevelStarsWon] = useState(0);

  const mountRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const adaptiveRef = useRef(null);
  const skillRef = useRef(DEFAULT_SKILL_PROFILE);

  const currentLevelConfig =
    SPIDER_SENSE_LEVELS.find((l) => l.id === selectedLevelId) || SPIDER_SENSE_LEVELS[0];

  const engineRef = useRef({
    stage: null,
    hero: null,
    radarRingOuter: null,
    radarRingInner: null,
    webBeam: null,
    particles: [],
    level: currentLevelConfig,
    difficulty: 'NORMAL',
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    levelVictory: false,
    scoreVal: 0,
    livesVal: 3,
    comboVal: 0,
    maxComboVal: 0,
    threatsClearedVal: 0,
    perfectDodgesVal: 0,
    fastestReactionSec: null,
    spiderSenseEnergy: 0,
    isSlowMoActive: false,
    slowMoTimer: 0,
    secondChanceActive: false,
    sessionStartTime: 0,
    reactionTimesMs: [],
    damageTaken: 0,
    retryCount: 0,
    activeThreat: null,
    nextSpawnMs: 550,
    pose: 'READY',
    poseTimer: 0,
    webBeamTimer: 0,
  });

  useEffect(() => {
    adaptiveRef.current = adaptiveChallenge;
  }, [adaptiveChallenge]);

  useEffect(() => {
    skillRef.current = skillProfile;
  }, [skillProfile]);

  useEffect(() => {
    loadGameMasterProfile(userProfile?.id).then((prof) => {
      setSkillProfile(prof);
      const initial = generateLocalAdaptiveChallenge(prof, 'spider_sense', selectedLevelId);
      setAdaptiveChallenge(initial);
    });
  }, [userProfile?.id, selectedLevelId]);

  const showFeedback = useCallback((text, color, sub) => {
    setFeedbackText({ text, color, sub });
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedbackText(null), 1300);
  }, []);

  const saveProgress = useCallback((levelId, stars, finalScore, reactionMs) => {
    setLevelProgress((prev) => {
      const current = prev[levelId] || { unlocked: true, stars: 0, bestScore: 0, fastestMs: 0 };
      const nextLevelId = levelId + 1;
      const nextLevelState = prev[nextLevelId] || {
        unlocked: false,
        stars: 0,
        bestScore: 0,
        fastestMs: 0,
      };
      const updatedFastest =
        current.fastestMs === 0
          ? reactionMs
          : reactionMs > 0
            ? Math.min(current.fastestMs, reactionMs)
            : current.fastestMs;

      const updated = {
        ...prev,
        [levelId]: {
          unlocked: true,
          stars: Math.max(current.stars, stars),
          bestScore: Math.max(current.bestScore, finalScore),
          fastestMs: updatedFastest,
        },
        ...(stars > 0 && nextLevelId <= SPIDER_SENSE_LEVELS.length
          ? { [nextLevelId]: { ...nextLevelState, unlocked: true } }
          : {}),
      };

      try {
        localStorage.setItem('spider_sense_reaction_levels_v2', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const spawnBurstParticles = useCallback((pos, colorHex, count = 14) => {
    const eng = engineRef.current;
    if (!eng.stage) return;
    const geo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
      });
      const p = new THREE.Mesh(geo.clone(), mat);
      p.position.copy(pos);
      const speed = 3 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.7;
      eng.stage.scene.add(p);
      eng.particles.push({
        mesh: p,
        vx: Math.cos(theta) * Math.sin(phi) * speed,
        vy: Math.cos(phi) * speed + 2,
        vz: Math.sin(theta) * Math.sin(phi) * speed,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
    geo.dispose();
  }, []);

  const finalizeGameOver = useCallback(() => {
    const eng = engineRef.current;
    eng.isPlaying = false;
    eng.gameOver = true;
    setIsPlaying(false);
    setGameOver(true);
    setActiveDanger(null);
    playSound('game_over');

    saveProgress(eng.level.id, 0, eng.scoreVal, 0);
    if (onAddScore && eng.scoreVal > 0) onAddScore(eng.scoreVal);

    const totalThreats = Math.max(1, eng.threatsClearedVal + eng.damageTaken);
    const accuracy = Math.round((eng.threatsClearedVal / totalThreats) * 100);
    const sessionDuration = Math.max(
      1,
      Math.round((performance.now() - eng.sessionStartTime) / 1000)
    );
    const avgReact =
      eng.reactionTimesMs.length > 0
        ? Math.round(
            eng.reactionTimesMs.reduce((a, b) => a + b, 0) / eng.reactionTimesMs.length
          )
        : 650;

    const metrics = {
      gameId: 'spider_sense',
      levelId: eng.level.id,
      success: false,
      score: eng.scoreVal,
      reactionTimesMs: eng.reactionTimesMs,
      averageReactionMs: avgReact,
      currentCombo: eng.comboVal,
      maxCombo: eng.maxComboVal,
      accuracy,
      damageTaken: eng.damageTaken,
      levelCompletionTime: sessionDuration,
      retries: eng.retryCount,
      survivalSeconds: sessionDuration,
    };

    const updatedProfile = calculateUpdatedProfile(skillRef.current, metrics);
    setSkillProfile(updatedProfile);
    saveGameMasterProfile(updatedProfile, userProfile?.id);
    fetchAdaptiveLevelChallenge('spider_sense', eng.level.id, updatedProfile, metrics).then(
      setAdaptiveChallenge
    );
  }, [onAddScore, saveProgress, userProfile?.id]);

  const finalizeVictory = useCallback(
    (lastReactionSec) => {
      const eng = engineRef.current;
      eng.isPlaying = false;
      eng.levelVictory = true;
      setIsPlaying(false);
      setLevelVictory(true);
      setActiveDanger(null);
      playSound('level_complete');

      let stars = 1;
      if (eng.scoreVal >= eng.level.targetScore) stars++;
      if (eng.perfectDodgesVal >= eng.level.perfectDodgeTarget) stars++;
      setLevelStarsWon(stars);

      saveProgress(eng.level.id, stars, eng.scoreVal, Math.round(lastReactionSec * 1000));
      if (onAddScore) onAddScore(eng.scoreVal);
      syncAnswerResult(true, eng.level.xpReward, eng.maxComboVal);
      recordSession({
        gameMode: `spider_sense_lvl_${eng.level.id}`,
        score: eng.scoreVal,
        questionsAnswered: eng.level.threatCount,
        correctAnswers: eng.threatsClearedVal,
        accuracy: Math.round((eng.threatsClearedVal / eng.level.threatCount) * 100),
        bestStreak: eng.maxComboVal,
        xpEarned: eng.level.xpReward,
        completedAt: new Date().toISOString(),
        factsDiscovered: 1,
      });

      const totalThreats = Math.max(1, eng.threatsClearedVal + eng.damageTaken);
      const accuracy = Math.round((eng.threatsClearedVal / totalThreats) * 100);
      const sessionDuration = Math.max(
        1,
        Math.round((performance.now() - eng.sessionStartTime) / 1000)
      );
      const avgReact =
        eng.reactionTimesMs.length > 0
          ? Math.round(
              eng.reactionTimesMs.reduce((a, b) => a + b, 0) / eng.reactionTimesMs.length
            )
          : Math.round(lastReactionSec * 1000);

      const metrics = {
        gameId: 'spider_sense',
        levelId: eng.level.id,
        success: true,
        score: eng.scoreVal,
        reactionTimesMs: eng.reactionTimesMs,
        averageReactionMs: avgReact,
        currentCombo: eng.comboVal,
        maxCombo: eng.maxComboVal,
        accuracy,
        damageTaken: eng.damageTaken,
        levelCompletionTime: sessionDuration,
        retries: eng.retryCount,
        survivalSeconds: sessionDuration,
      };

      const updatedProfile = calculateUpdatedProfile(skillRef.current, metrics);
      setSkillProfile(updatedProfile);
      saveGameMasterProfile(updatedProfile, userProfile?.id);
      fetchAdaptiveLevelChallenge(
        'spider_sense',
        eng.level.id + 1,
        updatedProfile,
        metrics
      ).then(setAdaptiveChallenge);
    },
    [onAddScore, recordSession, saveProgress, syncAnswerResult, userProfile?.id]
  );

  const scheduleNextSpawnEngine = useCallback(() => {
    const eng = engineRef.current;
    const spawnScale = adaptiveRef.current?.spawnRate || 1.0;
    const rawDelay =
      Math.floor(
        Math.random() * (eng.level.spawnIntervalMax - eng.level.spawnIntervalMin + 1)
      ) + eng.level.spawnIntervalMin;
    eng.nextSpawnMs = Math.max(360, Math.round(rawDelay / spawnScale));
  }, []);

  const spawnThreatEngine = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.stage || !eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;

    if (eng.activeThreat && eng.activeThreat.mesh) {
      eng.stage.scene.remove(eng.activeThreat.mesh);
      disposeObj(eng.activeThreat.mesh);
    }

    const allowedTypes = eng.level.allowedThreatTypes;
    const randomType = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
    const template = DANGER_TEMPLATES[randomType] || DANGER_TEMPLATES.car;
    const diffMult = DIFFICULTY_MULTIPLIERS[eng.difficulty];

    const baseWindowSec = adaptiveRef.current
      ? adaptiveRef.current.reactionWindowMs / 1000
      : eng.level.baseReactionWindow * diffMult.windowScale;
    const windowSeconds = Math.max(0.32, baseWindowSec * (eng.isSlowMoActive ? 1.85 : 1.0));

    const mesh = buildThreatMesh(randomType);
    mesh.position.set(template.startPos[0], template.startPos[1], template.startPos[2]);
    // Orient rhino & cab toward Spider-Man
    if (randomType === 'car') {
      mesh.rotation.y = Math.PI / 2;
    }
    eng.stage.scene.add(mesh);

    const threatObj = {
      id: Date.now() + Math.random(),
      type: randomType,
      name: template.name,
      requiredAction: template.requiredAction,
      actionHint: template.actionHint,
      direction: template.direction,
      windowSeconds,
      elapsedSec: 0,
      startPos: new THREE.Vector3(...template.startPos),
      endPos: new THREE.Vector3(...template.endPos),
      color: template.color,
      mesh,
      resolved: false,
    };

    eng.activeThreat = threatObj;
    eng.pose = 'READY';
    eng.poseTimer = 0;

    setActiveDanger({
      id: threatObj.id,
      type: threatObj.type,
      name: threatObj.name,
      requiredAction: threatObj.requiredAction,
      actionHint: threatObj.actionHint,
      direction: threatObj.direction,
      windowSeconds: threatObj.windowSeconds,
    });
    setWindowPct(100);
    playSound('spider-sense');
  }, []);

  const applyDamage = useCallback(
    (reasonTitle, reasonSub) => {
      const eng = engineRef.current;
      eng.damageTaken += 1;
      eng.comboVal = 0;
      eng.pose = 'HIT';
      eng.poseTimer = 0.45;
      setCombo(0);
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 380);

      if (eng.activeThreat && eng.activeThreat.mesh && eng.stage) {
        spawnBurstParticles(eng.activeThreat.mesh.position, 0xff3b2f, 16);
        eng.stage.scene.remove(eng.activeThreat.mesh);
        disposeObj(eng.activeThreat.mesh);
      }
      eng.activeThreat = null;
      setActiveDanger(null);

      if (eng.livesVal - 1 <= 0 && eng.secondChanceActive) {
        eng.secondChanceActive = false;
        eng.livesVal = 1;
        setSecondChanceActive(false);
        setLives(1);
        playSound('powerup');
        showFeedback(
          'SPIDER-SENSE SHIELD ACTIVATED!',
          '#facc15',
          'Survival boost absorbed the fatal strike!'
        );
        scheduleNextSpawnEngine();
        return;
      }

      eng.livesVal = Math.max(0, eng.livesVal - 1);
      setLives(eng.livesVal);
      showFeedback(reasonTitle, '#ef4444', reasonSub);

      if (eng.livesVal <= 0) {
        finalizeGameOver();
      } else {
        scheduleNextSpawnEngine();
      }
    },
    [finalizeGameOver, scheduleNextSpawnEngine, showFeedback, spawnBurstParticles]
  );

  const handleAction = useCallback(
    (action) => {
      const eng = engineRef.current;
      if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;

      const threat = eng.activeThreat;
      if (!threat || threat.resolved) {
        playSound('wrong');
        eng.comboVal = 0;
        setCombo(0);
        showFeedback('FALSE ALARM!', '#f87171', 'Wait for your Spider-Sense ring to flare!');
        return;
      }

      threat.resolved = true;
      const reactionSec = Math.max(0.05, threat.elapsedSec);
      eng.reactionTimesMs.push(Math.round(reactionSec * 1000));
      if (eng.fastestReactionSec === null || reactionSec < eng.fastestReactionSec) {
        eng.fastestReactionSec = reactionSec;
        setFastestReactionSec(reactionSec);
      }

      const isCorrect = action === threat.requiredAction;

      if (isCorrect) {
        const diffMult = DIFFICULTY_MULTIPLIERS[eng.difficulty];
        const isPerfect = reactionSec <= threat.windowSeconds * 0.48;

        eng.comboVal += 1;
        eng.maxComboVal = Math.max(eng.maxComboVal, eng.comboVal);
        setCombo(eng.comboVal);
        setMaxCombo(eng.maxComboVal);

        if (isPerfect) {
          eng.perfectDodgesVal += 1;
          setPerfectDodges(eng.perfectDodgesVal);
          playSound('perfect');
        } else {
          playSound('correct');
        }

        const basePts = isPerfect ? 500 : 260;
        const timeBonus = Math.max(0, Math.round((threat.windowSeconds - reactionSec) * 220));
        const comboMult = Math.min(5, 1 + Math.floor(eng.comboVal / 3));
        const slowMoBonus = eng.isSlowMoActive ? 2 : 1;
        const totalPts = Math.round(
          (basePts + timeBonus) * diffMult.scoreMult * comboMult * slowMoBonus
        );

        eng.scoreVal += totalPts;
        setScore(eng.scoreVal);

        const rechargeScale = adaptiveRef.current?.spiderSenseRecharge || 1.0;
        eng.spiderSenseEnergy = Math.min(
          100,
          eng.spiderSenseEnergy + Math.round((isPerfect ? 18 : 11) * rechargeScale)
        );
        setSpiderSenseEnergy(eng.spiderSenseEnergy);

        // Pose + 3D visual FX
        if (action === 'JUMP') eng.pose = 'JUMP';
        else if (action === 'DUCK') eng.pose = 'DUCK';
        else if (action === 'LEFT') eng.pose = 'DODGE_L';
        else if (action === 'RIGHT') eng.pose = 'DODGE_R';
        else if (action === 'WEB') {
          eng.pose = 'WEB';
          eng.webBeamTimer = 0.28;
          if (eng.webBeam && threat.mesh) {
            const origin = new THREE.Vector3(0.35, 1.4, 1.8);
            const target = threat.mesh.position.clone();
            const dir = target.clone().sub(origin);
            const dist = Math.max(0.5, dir.length());
            eng.webBeam.position.copy(origin).addScaledVector(dir, 0.5);
            eng.webBeam.lookAt(target);
            eng.webBeam.rotateX(Math.PI / 2);
            eng.webBeam.scale.set(1, dist, 1);
            eng.webBeam.visible = true;
          }
        }
        eng.poseTimer = 0.42;

        if (threat.mesh && eng.stage) {
          spawnBurstParticles(
            threat.mesh.position,
            isPerfect ? 0xfacc15 : 0x38bdf8,
            isPerfect ? 18 : 12
          );
          eng.stage.scene.remove(threat.mesh);
          disposeObj(threat.mesh);
        }
        eng.activeThreat = null;
        setActiveDanger(null);

        showFeedback(
          isPerfect ? `PERFECT REFLEX! +${totalPts}` : `DODGED! +${totalPts}`,
          isPerfect ? '#facc15' : '#22c55e',
          `${reactionSec.toFixed(3)}s • ${comboMult}x COMBO`
        );

        eng.threatsClearedVal += 1;
        setThreatsCleared(eng.threatsClearedVal);

        if (eng.threatsClearedVal >= eng.level.threatCount) {
          finalizeVictory(reactionSec);
          return;
        }
        scheduleNextSpawnEngine();
      } else {
        playSound('wrong');
        applyDamage(
          `WRONG MOVE! NEEDED [${threat.requiredAction}]`,
          `Pressed ${action} instead of ${threat.requiredAction}`
        );
      }
    },
    [applyDamage, finalizeVictory, scheduleNextSpawnEngine, showFeedback, spawnBurstParticles]
  );

  const triggerSpiderSenseSlowMo = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.isPlaying || eng.isPaused || eng.gameOver || eng.levelVictory) return;
    if (eng.spiderSenseEnergy >= 40 && !eng.isSlowMoActive) {
      eng.isSlowMoActive = true;
      eng.slowMoTimer = 5.0;
      eng.spiderSenseEnergy = Math.max(0, eng.spiderSenseEnergy - 40);
      setIsSlowMoActive(true);
      setSpiderSenseEnergy(eng.spiderSenseEnergy);
      playSound('slowmo');
      showFeedback(
        'SPIDER-SENSE TIME WARP!',
        '#facc15',
        'Hazards slowed 50% • 2x Score Multiplier!'
      );
    }
  }, [showFeedback]);

  // Initialize Three.js 3D Rooftop Helipad Combat Arena
  useEffect(() => {
    if (inLevelSelect || !mountRef.current) return undefined;

    const container = mountRef.current;
    const stage = createSpiderVerseStage(container, {
      fov: 52,
      cameraPos: [0, 5.8, 12.2],
      lookAt: [0, 1.8, -1.5],
      backgroundColor: 0x07070b,
      fogDensity: 0.012,
    });

    buildManhattanSkylineBackdrop(stage.scene, {
      count: stage.isSoftwareGl ? 32 : 56,
      minRadius: 24,
      maxRadius: 82,
      centerZOffset: -10,
      baseY: -22,
      accentHex: '#ff3b2f',
    });

    // Main Octagonal Tactical Rooftop Helipad
    const padTex = createRooftopConcreteTexture();
    const padGeo = new THREE.CylinderGeometry(8.5, 9.2, 1.4, 8);
    const padMat = new THREE.MeshStandardMaterial({
      map: padTex,
      roughness: 0.8,
      metalness: 0.25,
    });
    const helipad = new THREE.Mesh(padGeo, padMat);
    helipad.position.set(0, -0.7, 0);
    helipad.receiveShadow = !stage.isSoftwareGl;
    stage.scene.add(helipad);

    // Crimson glowing perimeter border ring
    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.55, 0.08, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xff3b2f })
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.03;
    stage.scene.add(trimRing);

    // Dual rooftop water towers flanking the arena
    const towerL = createWaterTowerGroup(0xff3b2f);
    towerL.position.set(-7.2, 0, -5.8);
    stage.scene.add(towerL);

    const towerR = createWaterTowerGroup(0x38bdf8);
    towerR.position.set(7.2, 0, -5.8);
    stage.scene.add(towerR);

    // Spider-Sense 3D Radar Rings around Spider-Man
    const radarRingOuter = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.65, 36),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      })
    );
    radarRingOuter.rotation.x = -Math.PI / 2;
    radarRingOuter.position.set(0, 0.06, 2.0);
    stage.scene.add(radarRingOuter);

    const radarRingInner = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.56, 28),
      new THREE.MeshBasicMaterial({
        color: 0xff3b2f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      })
    );
    radarRingInner.rotation.x = -Math.PI / 2;
    radarRingInner.position.set(0, 0.07, 2.0);
    stage.scene.add(radarRingInner);

    // 3D Spider-Man Hero at arena center
    const hero = createSpiderManFigure('peter-616', { scale: 1.1 });
    hero.root.position.set(0, 0, 2.0);
    hero.root.rotation.y = Math.PI; // face incoming threats toward -Z
    stage.scene.add(hero.root);

    // 3D Counter-Web Beam cylinder
    const webBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1, 8),
      new THREE.MeshBasicMaterial({ color: 0xf2efe6 })
    );
    webBeam.visible = false;
    stage.scene.add(webBeam);

    const eng = engineRef.current;
    eng.stage = stage;
    eng.hero = hero;
    eng.radarRingOuter = radarRingOuter;
    eng.radarRingInner = radarRingInner;
    eng.webBeam = webBeam;

    let animId = 0;
    let prevTime = performance.now();

    const loop = (now) => {
      animId = requestAnimationFrame(loop);
      const rawDt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      if (stage.isContextLost()) return;

      const timeScale = eng.isSlowMoActive ? 0.5 : 1.0;
      const dt = rawDt * timeScale;

      if (eng.isPlaying && !eng.isPaused && !eng.gameOver && !eng.levelVictory) {
        // Slow-Mo countdown
        if (eng.isSlowMoActive) {
          eng.slowMoTimer -= rawDt;
          if (eng.slowMoTimer <= 0) {
            eng.isSlowMoActive = false;
            setIsSlowMoActive(false);
          }
        }

        // Active threat progression & timeout
        if (eng.activeThreat && !eng.activeThreat.resolved) {
          const t = eng.activeThreat;
          t.elapsedSec += dt;
          const progress = Math.min(1, t.elapsedSec / t.windowSeconds);
          setWindowPct(Math.max(0, Math.round((1 - progress) * 100)));

          if (t.mesh) {
            t.mesh.position.lerpVectors(t.startPos, t.endPos, progress);
            if (t.type === 'projectile' || t.type === 'debris' || t.type === 'web_trap') {
              t.mesh.rotation.x += dt * 4.5;
              t.mesh.rotation.y += dt * 5.2;
            } else if (t.type === 'electric') {
              t.mesh.rotation.z += dt * 7.5;
            }
          }

          // Radar rings flare urgently as progress approaches 1
          const pulse = 1 + Math.sin(now * 0.025) * 0.14 + progress * 0.25;
          radarRingOuter.scale.setScalar(pulse);
          radarRingOuter.material.color.setHex(progress > 0.65 ? 0xff3b2f : 0xfacc15);
          radarRingOuter.material.opacity = 0.45 + progress * 0.45;
          radarRingInner.scale.setScalar(1.15 - progress * 0.25);

          if (progress >= 1) {
            t.resolved = true;
            playSound('hit');
            applyDamage('HIT! TOO SLOW!', 'Spider-Sense reaction window expired!');
          }
        } else {
          radarRingOuter.scale.setScalar(1 + Math.sin(now * 0.004) * 0.05);
          radarRingOuter.material.color.setHex(eng.isSlowMoActive ? 0x38bdf8 : 0xfacc15);
          radarRingOuter.material.opacity = 0.35;
          radarRingInner.scale.setScalar(1);

          eng.nextSpawnMs -= dt * 1000;
          if (eng.nextSpawnMs <= 0) {
            spawnThreatEngine();
          }
        }
      }

      // Spider-Man 3D Pose Animation
      if (eng.poseTimer > 0) {
        eng.poseTimer -= rawDt;
        if (eng.poseTimer <= 0) eng.pose = 'READY';
      }

      const targetX =
        eng.pose === 'DODGE_L' ? -2.65 : eng.pose === 'DODGE_R' ? 2.65 : 0;
      const targetY = eng.pose === 'JUMP' ? 2.45 : eng.pose === 'DUCK' ? -0.45 : 0;
      const targetRoll =
        eng.pose === 'DODGE_L' ? 0.36 : eng.pose === 'DODGE_R' ? -0.36 : eng.pose === 'HIT' ? 0.45 : 0;

      hero.root.position.x += (targetX - hero.root.position.x) * Math.min(1, rawDt * 18);
      hero.root.position.y += (targetY - hero.root.position.y) * Math.min(1, rawDt * 18);
      hero.body.rotation.z += (targetRoll - hero.body.rotation.z) * Math.min(1, rawDt * 16);

      if (eng.pose === 'DUCK') {
        hero.body.rotation.x += (0.55 - hero.body.rotation.x) * Math.min(1, rawDt * 18);
        hero.leftArm.rotation.x = -0.7;
        hero.rightArm.rotation.x = -0.7;
      } else if (eng.pose === 'JUMP') {
        hero.body.rotation.x += (-0.28 - hero.body.rotation.x) * Math.min(1, rawDt * 16);
        hero.leftArm.rotation.x = -2.2;
        hero.rightArm.rotation.x = -2.2;
      } else if (eng.pose === 'WEB') {
        hero.body.rotation.x += (0.12 - hero.body.rotation.x) * Math.min(1, rawDt * 16);
        hero.rightArm.rotation.x = -1.55;
        hero.leftArm.rotation.x = 0.25;
      } else {
        // Ready battle stance idle
        const bob = Math.sin(now * 0.005) * 0.06;
        hero.body.position.y = bob;
        hero.body.rotation.x += (0.14 - hero.body.rotation.x) * Math.min(1, rawDt * 10);
        hero.leftArm.rotation.x = -0.65 + Math.sin(now * 0.005) * 0.08;
        hero.rightArm.rotation.x = -0.75 - Math.sin(now * 0.005) * 0.08;
      }

      // Counter-web beam fade
      if (eng.webBeamTimer > 0) {
        eng.webBeamTimer -= rawDt;
        if (eng.webBeamTimer <= 0) webBeam.visible = false;
      }

      // Update 3D burst sparks
      for (let i = eng.particles.length - 1; i >= 0; i--) {
        const pt = eng.particles[i];
        pt.life -= rawDt;
        pt.mesh.position.x += pt.vx * rawDt;
        pt.mesh.position.y += pt.vy * rawDt;
        pt.mesh.position.z += pt.vz * rawDt;
        pt.vy -= 12 * rawDt;
        pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
        if (pt.life <= 0) {
          stage.scene.remove(pt.mesh);
          pt.mesh.geometry.dispose();
          pt.mesh.material.dispose();
          eng.particles.splice(i, 1);
        }
      }

      // Subtle camera follow on dodge
      stage.camera.position.x += (hero.root.position.x * 0.28 - stage.camera.position.x) * 0.12;
      stage.camera.lookAt(hero.root.position.x * 0.25, 1.75, -1.2);

      stage.renderer.render(stage.scene, stage.camera);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      if (eng.activeThreat && eng.activeThreat.mesh) {
        disposeObj(eng.activeThreat.mesh);
        eng.activeThreat = null;
      }
      for (const pt of eng.particles) {
        pt.mesh.geometry.dispose();
        pt.mesh.material.dispose();
      }
      eng.particles = [];
      stage.dispose();
      eng.stage = null;
    };
  }, [inLevelSelect, applyDamage, spawnThreatEngine]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  // Keyboard Controller
  useEffect(() => {
    if (inLevelSelect) return undefined;
    const handleKeyDown = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        handleAction('JUMP');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        handleAction('DUCK');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        handleAction('LEFT');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        handleAction('RIGHT');
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleAction('WEB');
      } else if (e.code === 'KeyE') {
        triggerSpiderSenseSlowMo();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        const eng = engineRef.current;
        if (eng.isPlaying && !eng.gameOver && !eng.levelVictory) {
          eng.isPaused = !eng.isPaused;
          setIsPaused(eng.isPaused);
          playSound('click');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inLevelSelect, handleAction, triggerSpiderSenseSlowMo]);

  const startLevel = (levelId) => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    const cfg = SPIDER_SENSE_LEVELS.find((l) => l.id === levelId) || SPIDER_SENSE_LEVELS[0];
    setSelectedLevelId(levelId);
    setInLevelSelect(false);
    setIsPlaying(false);
    setIsPaused(false);
    setLevelVictory(false);
    setGameOver(false);
    setScore(0);

    const bonus = adaptiveChallenge?.bonusLife || (adaptiveChallenge?.secondChanceBoost ? 1 : 0);
    const startLives = 3 + bonus;
    setLives(startLives);
    const scBoost = Boolean(adaptiveChallenge?.secondChanceBoost);
    setSecondChanceActive(scBoost);
    setCombo(0);
    setMaxCombo(0);
    setThreatsCleared(0);
    setPerfectDodges(0);
    setFastestReactionSec(null);
    setActiveDanger(null);
    setWindowPct(100);
    setSpiderSenseEnergy(0);
    setIsSlowMoActive(false);
    setFeedbackText(null);
    setCountdown(3);
    setRetryCount((prev) => prev + 1);

    const eng = engineRef.current;
    if (eng.activeThreat && eng.activeThreat.mesh && eng.stage) {
      eng.stage.scene.remove(eng.activeThreat.mesh);
      disposeObj(eng.activeThreat.mesh);
    }
    eng.activeThreat = null;
    eng.level = cfg;
    eng.difficulty = difficulty;
    eng.isPlaying = false;
    eng.isPaused = false;
    eng.gameOver = false;
    eng.levelVictory = false;
    eng.scoreVal = 0;
    eng.livesVal = startLives;
    eng.comboVal = 0;
    eng.maxComboVal = 0;
    eng.threatsClearedVal = 0;
    eng.perfectDodgesVal = 0;
    eng.fastestReactionSec = null;
    eng.spiderSenseEnergy = 0;
    eng.isSlowMoActive = false;
    eng.slowMoTimer = 0;
    eng.secondChanceActive = scBoost;
    eng.sessionStartTime = performance.now();
    eng.reactionTimesMs = [];
    eng.damageTaken = 0;
    eng.retryCount += 1;
    eng.nextSpawnMs = 420;
    eng.pose = 'READY';

    playSound('click');

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        if (prev > 1) {
          playSound('tick');
          return prev - 1;
        }
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        playSound('spider-sense');
        eng.isPlaying = true;
        eng.sessionStartTime = performance.now();
        setIsPlaying(true);
        return null;
      });
    }, 680);
  };

  return (
    <section className="space-y-6" id="spider-sense-danger-game">
      {/* Dark Crimson Comic Hero Banner */}
      <div className="border-4 sm:border-6 border-[#1b1b20] bg-gradient-to-r from-[#07070b] via-[#1c102b] to-[#dc2626] text-white p-4 sm:p-6 ink-shadow-red-multi relative overflow-hidden">
        <div className="comic-dots-red absolute inset-0 opacity-25 pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-[#facc15] text-[#07070b] font-comic text-xs font-black px-2.5 py-0.5 uppercase border border-white">
                3D REFLEX ENGINE #08
              </span>
              <span className="bg-[#dc2626] text-white font-comic text-xs font-black px-2 py-0.5 uppercase">
                THREE.JS HELIPAD ARENA
              </span>
            </div>
            <h1 className="font-comic text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              SPIDER-SENSE 3D: DANGER DETECTOR
            </h1>
            <p className="font-comic text-xs sm:text-sm font-semibold text-white/90 mt-1 max-w-xl">
              Dodge 3D charging cabs, Rhino armor rushes, laser sweeps, and Goblin bombs from a dark Manhattan rooftop helipad!
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToArcade}
            className="bg-white hover:bg-[#ffdf9f] text-[#1b1b20] border-2 border-[#1b1b20] px-3.5 py-2 font-comic text-xs font-black uppercase flex items-center gap-1.5 ink-btn ink-shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>EXIT TO ARCADE</span>
          </button>
        </div>
      </div>

      {inLevelSelect && (
        <div className="border-4 border-[#1b1b20] bg-[#fffbf0] p-5 sm:p-7 ink-shadow-lg space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-3 border-[#1b1b20] pb-4">
            <div>
              <h2 className="font-comic text-xl sm:text-2xl font-black uppercase text-[#1b1b20]">
                SELECT REFLEX STAGE & DIFFICULTY
              </h2>
              <p className="font-comic text-xs text-[#5b403d] font-bold mt-0.5">
                React before 3D incoming threats strike the helipad to earn 3-star mastery.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-white border-2 border-[#1b1b20] p-1 ink-shadow-xs">
              {['EASY', 'NORMAL', 'HARD', 'SPIDER_SENSE'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setDifficulty(d);
                  }}
                  className={`px-2.5 py-1 font-comic text-[10px] sm:text-xs font-black uppercase transition-all cursor-pointer ${
                    difficulty === d
                      ? 'bg-[#dc2626] text-white'
                      : 'bg-transparent text-[#1b1b20] hover:bg-gray-100'
                  }`}
                >
                  {d.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* AI Game Master Card */}
          <div className="bg-[#0b0d16] text-white p-4 border-3 border-[#ff3b2f] ink-shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#ff3b2f] text-white font-comic text-[10px] font-black px-2 py-0.5 uppercase flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#facc15]" />
                  AI GAME MASTER • REFLEX CALIBRATION
                </span>
                <span className="bg-[#facc15] text-[#07070b] font-comic text-[10px] font-black px-2 py-0.5 uppercase">
                  RANK: {skillProfile.adaptiveRank.toUpperCase()} (LVL {skillProfile.skillLevel}/10)
                </span>
                {adaptiveChallenge?.secondChanceBoost && (
                  <span className="bg-green-600 text-white font-comic text-[10px] font-black px-2 py-0.5 uppercase">
                    SECOND CHANCE: +1 HEART
                  </span>
                )}
              </div>
              <p className="font-comic text-xs text-white/90 font-semibold">
                {adaptiveChallenge?.tacticalBrief ||
                  'Precognitive reflex engine measures your 3D dodge reaction speed in milliseconds.'}
              </p>
              {adaptiveChallenge?.aiAssistantVoice && (
                <p className="font-comic text-[11px] text-[#facc15] italic">
                  "{adaptiveChallenge.aiAssistantVoice}"
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 bg-white/10 p-2.5 border border-white/20 text-center min-w-[240px]">
              <div>
                <span className="text-[9px] text-white/70 block font-black uppercase">REACTION</span>
                <span className="font-mono text-sm font-black text-[#38bdf8]">
                  {skillProfile.reactionSkill}/10
                </span>
                <span className="text-[9px] text-white/50 block font-mono">
                  {skillProfile.averageReactionMs}ms
                </span>
              </div>
              <div>
                <span className="text-[9px] text-white/70 block font-black uppercase">WINDOW</span>
                <span className="font-mono text-sm font-black text-[#facc15]">
                  {adaptiveChallenge
                    ? `${(adaptiveChallenge.reactionWindowMs / 1000).toFixed(2)}s`
                    : '0.95s'}
                </span>
                <span className="text-[9px] text-white/50 block font-mono">DODGE TIME</span>
              </div>
              <div>
                <span className="text-[9px] text-white/70 block font-black uppercase">CONSISTENCY</span>
                <span className="font-mono text-sm font-black text-green-400">
                  {skillProfile.consistency}/10
                </span>
                <span className="text-[9px] text-white/50 block font-mono">
                  {skillProfile.performanceScore}% ACC
                </span>
              </div>
            </div>
          </div>

          {/* Stages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SPIDER_SENSE_LEVELS.map((lvl) => {
              const prog = levelProgress[lvl.id] || {
                unlocked: lvl.unlockedByDefault || false,
                stars: 0,
                bestScore: 0,
                fastestMs: 0,
              };
              const isLocked = !prog.unlocked;

              return (
                <div
                  key={lvl.id}
                  className={`border-3 border-[#1b1b20] p-4 flex flex-col justify-between transition-all ${
                    isLocked
                      ? 'bg-gray-100 opacity-60 border-dashed'
                      : 'bg-white hover:bg-[#fffdf0] ink-shadow-md'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-[#1b1b20] text-white font-comic text-[10px] font-black px-2 py-0.5 uppercase">
                        STAGE {lvl.id} • {lvl.threatCount} THREATS
                      </span>
                      {isLocked ? (
                        <span className="flex items-center gap-1 font-comic text-[10px] font-black text-gray-500 uppercase">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      ) : (
                        <div className="flex gap-1 text-[#facc15]">
                          {[1, 2, 3].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= prog.stars ? 'fill-[#facc15] text-[#facc15]' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <h3 className="font-comic text-lg font-black uppercase text-[#1b1b20] leading-tight">
                      {lvl.name}
                    </h3>
                    <p className="font-comic text-[11px] font-black text-[#dc2626] uppercase">
                      {lvl.subtitle}
                    </p>
                    <p className="text-xs text-[#5b403d] font-sans mt-2 line-clamp-2">
                      {lvl.description}
                    </p>

                    <div className="mt-3 pt-2 border-t border-gray-200 grid grid-cols-2 gap-2 text-[10px] font-comic font-bold text-[#1b1b20]">
                      <div>
                        WINDOW: <span className="font-black text-[#dc2626]">{lvl.baseReactionWindow}s</span>
                      </div>
                      <div>
                        PERFECT TARGET: <span className="font-black text-[#ca8a04]">{lvl.perfectDodgeTarget}</span>
                      </div>
                      <div>
                        BEST SCORE: <span className="font-black">{prog.bestScore.toLocaleString()}</span>
                      </div>
                      <div>
                        XP REWARD: <span className="font-black text-[#16a34a]">+{lvl.xpReward} XP</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t-2 border-[#1b1b20]">
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => startLevel(lvl.id)}
                      className={`w-full py-2 px-3 font-comic text-xs font-black uppercase flex items-center justify-center gap-1.5 ${
                        isLocked
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-[#dc2626] hover:bg-[#b8121d] text-white border-2 border-[#1b1b20] ink-btn cursor-pointer'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isLocked ? `LOCKED (CLEAR STAGE ${lvl.id - 1})` : 'LAUNCH 3D ARENA'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!inLevelSelect && (
        <div className="border-4 sm:border-6 border-[#1b1b20] bg-[#07070b] p-2 sm:p-4 ink-shadow-xl space-y-3">
          {/* HUD Bar */}
          <div className="bg-[#0e101a] text-white p-2.5 sm:p-3 border-2 border-white/25 flex flex-wrap items-center justify-between gap-3 text-xs font-comic font-black uppercase">
            <div className="flex items-center gap-3">
              <span className="bg-[#ff3b2f] px-2 py-0.5 border border-white/40">
                STAGE {currentLevelConfig.id}: {currentLevelConfig.name}
              </span>
              <span className="text-[#facc15]">
                WAVE:{' '}
                <span className="text-white font-mono">
                  {threatsCleared}/{currentLevelConfig.threatCount}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-1">
              <span>LIVES:</span>
              <div className="flex gap-1 text-[#dc2626]">
                {Array.from({ length: Math.max(3, lives) }, (_, i) => i + 1).map((l) => (
                  <Heart
                    key={l}
                    className={`w-4 h-4 ${
                      l <= lives
                        ? l > 3
                          ? 'fill-[#facc15] text-[#facc15]'
                          : 'fill-[#dc2626]'
                        : 'text-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span>
                SCORE: <span className="text-[#38bdf8] font-mono">{score.toLocaleString()}</span>
              </span>
              <span
                className={`px-2 py-0.5 border ${
                  combo > 1 ? 'bg-[#dc2626] text-white border-white/60' : 'bg-white/10 text-white/70 border-white/20'
                }`}
              >
                {combo}x COMBO
              </span>
              {fastestReactionSec !== null && (
                <span className="hidden sm:inline text-green-400 font-mono">
                  FASTEST: {fastestReactionSec.toFixed(3)}s
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const eng = engineRef.current;
                  if (!eng.isPlaying || eng.gameOver || eng.levelVictory) return;
                  eng.isPaused = !eng.isPaused;
                  setIsPaused(eng.isPaused);
                  playSound('click');
                }}
                className="bg-white hover:bg-gray-200 text-[#07070b] px-2.5 py-1 font-comic text-[11px] font-black cursor-pointer"
              >
                {isPaused ? 'RESUME' : 'PAUSE'}
              </button>
              <button
                type="button"
                onClick={() => {
                  engineRef.current.isPlaying = false;
                  setInLevelSelect(true);
                }}
                className="bg-[#dc2626] hover:bg-[#b8121d] text-white px-2.5 py-1 font-comic text-[11px] font-black cursor-pointer"
              >
                STAGES
              </button>
            </div>
          </div>

          {/* 3D WebGL Viewport Container */}
          <div
            className={`relative w-full h-[380px] sm:h-[460px] border-3 border-[#ff3b2f]/60 bg-[#07070b] overflow-hidden select-none ${
              screenShake ? 'shake-comic' : ''
            }`}
          >
            <div ref={mountRef} className="w-full h-full" />

            {/* Top Center Feedback Chip */}
            {feedbackText && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none text-center bg-[#07070b]/95 border-2 border-white/80 px-4 py-1.5 ink-shadow-sm">
                <div
                  className="font-comic text-sm sm:text-base font-black uppercase"
                  style={{ color: feedbackText.color }}
                >
                  {feedbackText.text}
                </div>
                {feedbackText.sub && (
                  <div className="font-comic text-[10px] text-white/90 uppercase font-bold">
                    {feedbackText.sub}
                  </div>
                )}
              </div>
            )}

            {/* Incoming Threat Prompt Banner (Bottom Overlay above buttons, never blocks Spider-Man) */}
            {activeDanger && isPlaying && !isPaused && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-md pointer-events-none">
                <div className="bg-[#07070b]/95 border-2 border-[#facc15] px-4 py-2 text-white ink-shadow-md">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-comic text-[11px] font-black uppercase text-[#ff3b2f]">
                      SPIDER-SENSE: {activeDanger.name}
                    </span>
                    <span className="font-mono text-[11px] font-black text-[#facc15]">
                      {windowPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-white/15 overflow-hidden mb-1.5">
                    <div
                      className="h-full transition-none"
                      style={{
                        width: `${windowPct}%`,
                        backgroundColor: windowPct < 35 ? '#ff3b2f' : '#facc15',
                      }}
                    />
                  </div>
                  <div className="text-center font-comic text-xs sm:text-sm font-black uppercase text-[#facc15]">
                    {activeDanger.actionHint}
                  </div>
                </div>
              </div>
            )}

            {/* Pause Banner */}
            {isPaused && !gameOver && !levelVictory && (
              <div className="absolute inset-0 bg-[#07070b]/85 flex items-center justify-center z-40">
                <div className="bg-[#11131e] border-3 border-[#facc15] px-8 py-5 text-center space-y-3">
                  <h3 className="font-comic text-2xl font-black text-white uppercase">
                    ARENA PAUSED
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current.isPaused = false;
                      setIsPaused(false);
                      playSound('click');
                    }}
                    className="bg-[#ff3b2f] text-white px-5 py-2 font-comic text-xs font-black uppercase border-2 border-white cursor-pointer"
                  >
                    RESUME REFLEX TEST
                  </button>
                </div>
              </div>
            )}

            {/* Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 bg-[#07070b]/75 flex items-center justify-center pointer-events-none z-40">
                <div className="text-center font-comic font-black text-white">
                  <div className="text-7xl sm:text-8xl text-[#facc15] drop-shadow-[0_6px_0_#07070b]">
                    {countdown}
                  </div>
                  <div className="text-lg sm:text-2xl uppercase tracking-widest text-[#ff3b2f]">
                    BRACE YOUR SPIDER-SENSE!
                  </div>
                </div>
              </div>
            )}

            {/* Level Victory Modal */}
            {levelVictory && (
              <div className="absolute inset-0 bg-[#07070b]/90 flex items-center justify-center z-50 p-4">
                <div className="bg-[#fffdf0] border-4 sm:border-6 border-[#1b1b20] p-6 max-w-md w-full text-center ink-shadow-2xl space-y-4">
                  <div className="bg-[#16a34a] text-white font-comic text-xs font-black px-3 py-1 uppercase inline-block border-2 border-[#1b1b20]">
                    REFLEX STAGE CLEARED!
                  </div>
                  <h3 className="font-comic text-3xl font-black uppercase text-[#1b1b20]">
                    {currentLevelConfig.name}
                  </h3>

                  <div className="flex justify-center gap-2 text-[#facc15] my-2">
                    {[1, 2, 3].map((star) => (
                      <Star
                        key={star}
                        className={`w-8 h-8 ${
                          star <= levelStarsWon ? 'fill-[#facc15] text-[#facc15]' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="bg-white border-2 border-[#1b1b20] p-3 text-left font-comic text-xs font-bold text-[#1b1b20] space-y-1">
                    <div className="flex justify-between">
                      <span>THREATS CLEARED:</span>
                      <span className="font-black text-[#dc2626]">
                        {threatsCleared}/{currentLevelConfig.threatCount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>FINAL SCORE:</span>
                      <span className="font-black text-[#0284c7]">{score.toLocaleString()} PTS</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PERFECT DODGES:</span>
                      <span className="font-black text-[#ca8a04]">
                        {perfectDodges}/{currentLevelConfig.perfectDodgeTarget}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>FASTEST REACTION:</span>
                      <span className="font-black text-[#16a34a]">
                        {fastestReactionSec ? `${fastestReactionSec.toFixed(3)}s` : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-1 text-[#16a34a]">
                      <span>XP REWARD:</span>
                      <span className="font-black">+{currentLevelConfig.xpReward} XP</span>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => startLevel(selectedLevelId)}
                      className="bg-white text-[#1b1b20] border-2 border-[#1b1b20] px-4 py-2 font-comic text-xs font-black uppercase ink-btn cursor-pointer"
                    >
                      RETRY
                    </button>
                    {selectedLevelId < SPIDER_SENSE_LEVELS.length ? (
                      <button
                        type="button"
                        onClick={() => startLevel(selectedLevelId + 1)}
                        className="bg-[#dc2626] text-white border-2 border-[#1b1b20] px-5 py-2 font-comic text-xs font-black uppercase ink-btn flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>NEXT STAGE</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setInLevelSelect(true)}
                        className="bg-[#16a34a] text-white border-2 border-[#1b1b20] px-5 py-2 font-comic text-xs font-black uppercase ink-btn cursor-pointer"
                      >
                        STAGE SELECT
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Game Over Modal */}
            {gameOver && (
              <div className="absolute inset-0 bg-[#07070b]/90 flex items-center justify-center z-50 p-4">
                <div className="bg-[#fffdf0] border-4 sm:border-6 border-[#1b1b20] p-6 text-center max-w-sm w-full ink-shadow-2xl space-y-4">
                  <div className="bg-[#dc2626] text-white font-comic text-xs font-black px-3 py-1 uppercase inline-block border-2 border-[#1b1b20]">
                    REFLEX OVERLOAD!
                  </div>
                  <h3 className="font-comic text-2xl font-black uppercase text-[#1b1b20]">
                    KNOCKED OUT!
                  </h3>
                  <p className="font-comic text-xs font-bold text-[#5b403d]">
                    Threats Cleared:{' '}
                    <span className="text-[#dc2626] font-black">{threatsCleared}</span> • Score:{' '}
                    <span className="text-[#0284c7] font-black">{score.toLocaleString()}</span>
                  </p>

                  <div className="flex gap-2 justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => startLevel(selectedLevelId)}
                      className="bg-[#dc2626] text-white border-2 border-[#1b1b20] px-5 py-2 font-comic text-xs font-black uppercase ink-btn flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>TRY AGAIN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInLevelSelect(true)}
                      className="bg-white text-[#1b1b20] border-2 border-[#1b1b20] px-4 py-2 font-comic text-xs font-black uppercase ink-btn cursor-pointer"
                    >
                      STAGES
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Tactile Action Dock (Mobile & Desktop 44px+ Hit Targets) */}
          <div className="bg-[#11131e] border-2 border-white/20 p-3 space-y-3 text-white">
            <div className="flex items-center justify-between gap-3 bg-[#07070b] p-2 border border-white/20">
              <div className="flex items-center gap-2 flex-1">
                <div className="w-7 h-7 bg-[#facc15] text-[#07070b] flex items-center justify-center font-black">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-[10px] font-comic font-black uppercase">
                    <span>SPIDER-SENSE TIME WARP</span>
                    <span>{spiderSenseEnergy}%</span>
                  </div>
                  <div className="w-full bg-white/15 h-2.5 border border-white/25">
                    <div
                      className="h-full bg-gradient-to-r from-[#facc15] to-[#ff3b2f] transition-all"
                      style={{ width: `${spiderSenseEnergy}%` }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={triggerSpiderSenseSlowMo}
                disabled={spiderSenseEnergy < 40 || isSlowMoActive}
                className="bg-[#facc15] hover:bg-[#fde047] disabled:opacity-40 text-[#07070b] border-2 border-white/60 px-3 py-2 min-h-[44px] font-comic text-[10px] font-black uppercase cursor-pointer"
              >
                {isSlowMoActive ? 'ACTIVE' : 'SLOW-MO [E]'}
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 font-comic text-xs font-black uppercase">
              <button
                type="button"
                onClick={() => handleAction('LEFT')}
                className="bg-[#1e293b] hover:bg-[#334155] text-white border-2 border-white/30 py-3 px-1 min-h-[52px] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
              >
                <span className="text-base">←</span>
                <span className="text-[10px] mt-0.5">LEFT [A]</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('JUMP')}
                className="bg-[#0284c7] hover:bg-[#0369a1] text-white border-2 border-white/40 py-3 px-1 min-h-[52px] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
              >
                <span className="text-base">↑</span>
                <span className="text-[10px] mt-0.5">JUMP [W]</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('WEB')}
                className="bg-[#dc2626] hover:bg-[#b8121d] text-white border-2 border-white/60 py-3 px-1 min-h-[52px] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
              >
                <span className="text-xs font-black">WEB</span>
                <span className="text-[10px] mt-0.5">[SPACE]</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('DUCK')}
                className="bg-[#b45309] hover:bg-[#92400e] text-white border-2 border-white/40 py-3 px-1 min-h-[52px] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
              >
                <span className="text-base">↓</span>
                <span className="text-[10px] mt-0.5">DUCK [S]</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('RIGHT')}
                className="bg-[#1e293b] hover:bg-[#334155] text-white border-2 border-white/30 py-3 px-1 min-h-[52px] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
              >
                <span className="text-base">→</span>
                <span className="text-[10px] mt-0.5">RIGHT [D]</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
