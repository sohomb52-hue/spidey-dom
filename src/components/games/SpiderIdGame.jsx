/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { spiderCharactersList } from '../../data/spiderCharactersData';
import { LikeButton } from '../common/LikeButton';
import { ComicTiltCard } from '../ComicTiltCard';
import { playSound } from '../../utils/audio';
import { createSpiderVerseStage } from './three/threeEngine';
import { buildManhattanSkylineBackdrop } from './three/manhattanCityscape';
import { createSpiderManFigure } from './three/spiderModels';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCw,
  BookOpen,
  Eye,
  Compass,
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

function getVariantAccentHex(variantId) {
  const map = {
    'peter-616': 0xff3b2f,
    'miles-1610': 0xef4444,
    'gwen-65': 0xec4899,
    'miguel-928': 0x38bdf8,
    'noir-90214': 0xa1a1aa,
    'punk-138': 0xfacc15,
    'pavitr-50101': 0xf59e0b,
    'peni-14512': 0xf43f5e,
  };
  return map[variantId] || 0xff3b2f;
}

export const SpiderIdGame = ({ onBackToArcade, onAddScore }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [revealedClues, setRevealedClues] = useState(1);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showDossierSpecs, setShowDossierSpecs] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState(['peter-616']);
  const [viewMode, setViewMode] = useState('challenge');
  const [autoSpin, setAutoSpin] = useState(true);

  const stageMountRef = useRef(null);
  const turntablesRef = useRef({
    stage: null,
    heroGroup: null,
    heroParts: null,
    portalRing: null,
    portalRingOuter: null,
    targetYaw: 0.4,
    currentYaw: 0.4,
    dragging: false,
    lastPointerX: 0,
    isAnswered: false,
    autoSpin: true,
    celebrateTimer: 0,
  });

  const currentHero = spiderCharactersList[currentIndex];
  // First option in spiderCharactersData is always the canonical target for that variant;
  // shuffle safely per index while keeping strict exact equality check.
  const correctOption = currentHero.options[0];
  const shuffledOptions = useMemo(() => {
    const arr = [...currentHero.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const seed = (currentIndex * 31 + i * 17 + currentHero.id.length) % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[seed];
      arr[seed] = tmp;
    }
    return arr;
  }, [currentHero, currentIndex]);

  useEffect(() => {
    turntablesRef.current.isAnswered = isAnswered;
  }, [isAnswered]);

  useEffect(() => {
    turntablesRef.current.autoSpin = autoSpin;
  }, [autoSpin]);

  // Mount Three.js 3D Multiverse Observatory Turntable when in challenge mode
  useEffect(() => {
    if (viewMode !== 'challenge' || !stageMountRef.current) return undefined;

    const container = stageMountRef.current;
    const stage = createSpiderVerseStage(container, {
      fov: 44,
      cameraPos: [0, 2.25, 5.1],
      lookAt: [0, 1.3, 0],
      backgroundColor: 0x07070b,
      fogDensity: 0.016,
    });

    buildManhattanSkylineBackdrop(stage.scene, {
      count: stage.isSoftwareGl ? 24 : 44,
      minRadius: 20,
      maxRadius: 68,
      centerZOffset: -6,
      baseY: -18,
      accentHex: '#ff3b2f',
    });

    // Obsidian Observatory Pedestal
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x11131d,
      metalness: 0.72,
      roughness: 0.3,
    });
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.05, 0.48, 24),
      pedestalMat
    );
    pedestal.position.y = -0.24;
    pedestal.receiveShadow = !stage.isSoftwareGl;
    stage.scene.add(pedestal);

    const portalRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.045, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xff3b2f })
    );
    portalRing.rotation.x = Math.PI / 2;
    portalRing.position.y = 0.04;
    stage.scene.add(portalRing);

    const portalRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.028, 6, 36),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.65,
      })
    );
    portalRingOuter.rotation.x = 0.42;
    portalRingOuter.position.y = 1.35;
    stage.scene.add(portalRingOuter);

    const heroGroup = new THREE.Group();
    stage.scene.add(heroGroup);

    const tt = turntablesRef.current;
    tt.stage = stage;
    tt.heroGroup = heroGroup;
    tt.portalRing = portalRing;
    tt.portalRingOuter = portalRingOuter;

    let animId = 0;
    let prev = performance.now();

    const loop = (now) => {
      animId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (stage.isContextLost()) return;

      if (tt.autoSpin && !tt.dragging) {
        tt.targetYaw += dt * (tt.isAnswered ? 0.65 : 0.35);
      }
      tt.currentYaw += (tt.targetYaw - tt.currentYaw) * Math.min(1, dt * 10);
      heroGroup.rotation.y = tt.currentYaw;

      // Subtle breathing + heroic pose
      if (tt.heroParts) {
        tt.heroParts.body.position.y = Math.sin(now * 0.003) * 0.04;
        tt.heroParts.leftArm.rotation.x = -0.35 + Math.sin(now * 0.0025) * 0.08;
        tt.heroParts.rightArm.rotation.x = -0.45 - Math.sin(now * 0.0025) * 0.08;
      }

      // Stealth Silhouette lighting before solving -> crisp showcase lighting upon reveal
      const targetKey = tt.isAnswered ? 2.0 : 0.3;
      const targetHemi = tt.isAnswered ? 0.85 : 0.24;
      const targetRim = tt.isAnswered ? 2.1 : 3.2;

      stage.lights.keyLight.intensity +=
        (targetKey - stage.lights.keyLight.intensity) * Math.min(1, dt * 7);
      stage.lights.hemiLight.intensity +=
        (targetHemi - stage.lights.hemiLight.intensity) * Math.min(1, dt * 7);
      stage.lights.crimsonRim.intensity +=
        (targetRim - stage.lights.crimsonRim.intensity) * Math.min(1, dt * 7);

      portalRingOuter.rotation.z += dt * 0.5;
      portalRingOuter.rotation.y += dt * 0.35;

      if (tt.celebrateTimer > 0) {
        tt.celebrateTimer -= dt;
        const boost = 1 + Math.sin(now * 0.02) * 0.08;
        portalRing.scale.setScalar(boost);
      } else {
        portalRing.scale.setScalar(1);
      }

      stage.renderer.render(stage.scene, stage.camera);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      stage.dispose();
      tt.stage = null;
      tt.heroGroup = null;
      tt.heroParts = null;
    };
  }, [viewMode]);

  // Swap 3D Spider-Man Variant figure cleanly whenever currentHero changes
  useEffect(() => {
    const tt = turntablesRef.current;
    if (!tt.stage || !tt.heroGroup) return;

    while (tt.heroGroup.children.length > 0) {
      const oldChild = tt.heroGroup.children[0];
      tt.heroGroup.remove(oldChild);
      disposeObj(oldChild);
    }

    const parts = createSpiderManFigure(currentHero.id, { scale: 1.18 });
    tt.heroGroup.add(parts.root);
    tt.heroParts = parts;
    tt.targetYaw = 0.35;
    tt.currentYaw = 0.35;

    const accent = getVariantAccentHex(currentHero.id);
    if (tt.portalRing) tt.portalRing.material.color.setHex(accent);
    if (tt.stage.lights.cityAccentLight) {
      tt.stage.lights.cityAccentLight.color.setHex(accent);
    }
  }, [currentHero.id, viewMode]);

  const handleRevealNextClue = useCallback(() => {
    playSound('click');
    setRevealedClues((prev) => Math.min(prev + 1, 3));
  }, []);

  const handleGuess = useCallback(
    (option) => {
      if (isAnswered) return;
      setSelectedOption(option);
      setIsAnswered(true);

      const matched = option === correctOption;

      if (matched) {
        playSound('correct');
        setIsCorrect(true);
        const points = (4 - revealedClues) * 150;
        setScore((s) => s + points);
        setStreak((st) => st + 1);
        turntablesRef.current.celebrateTimer = 1.2;
        if (onAddScore) onAddScore(points);
        setUnlockedIds((prev) =>
          prev.includes(currentHero.id) ? prev : [...prev, currentHero.id]
        );
      } else {
        playSound('wrong');
        setIsCorrect(false);
        setStreak(0);
      }
    },
    [correctOption, currentHero.id, isAnswered, onAddScore, revealedClues]
  );

  const handleNextHero = useCallback(() => {
    playSound('thwip');
    setIsAnswered(false);
    setSelectedOption(null);
    setIsCorrect(false);
    setRevealedClues(1);
    setShowDossierSpecs(false);
    setCurrentIndex((prev) => (prev + 1) % spiderCharactersList.length);
  }, []);

  // Keyboard Shortcuts: 1-4 answer, C clue, Enter/Space next hero
  useEffect(() => {
    if (viewMode !== 'challenge') return undefined;
    const onKeyDown = (e) => {
      if (e.key >= '1' && e.key <= '4' && !isAnswered) {
        const idx = Number(e.key) - 1;
        if (shuffledOptions[idx]) handleGuess(shuffledOptions[idx]);
      } else if ((e.code === 'KeyC') && !isAnswered) {
        handleRevealNextClue();
      } else if ((e.code === 'Enter' || e.code === 'Space') && isAnswered) {
        e.preventDefault();
        handleNextHero();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, isAnswered, shuffledOptions, handleGuess, handleRevealNextClue, handleNextHero]);

  const handlePointerDown = (e) => {
    const tt = turntablesRef.current;
    tt.dragging = true;
    tt.lastPointerX = e.clientX;
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handlePointerMove = (e) => {
    const tt = turntablesRef.current;
    if (!tt.dragging) return;
    const dx = e.clientX - tt.lastPointerX;
    tt.lastPointerX = e.clientX;
    tt.targetYaw += dx * 0.015;
  };

  const handlePointerUp = () => {
    turntablesRef.current.dragging = false;
  };

  return (
    <section className="space-y-6" id="spider-id-game">
      {/* Dark Crimson Comic Banner */}
      <div className="border-4 border-[#1b1b20] bg-gradient-to-r from-[#07070b] via-[#b8121d] to-[#dc2626] text-white p-4 sm:p-5 ink-shadow-red-multi relative overflow-hidden">
        <div className="comic-dots-red absolute inset-0 opacity-25 pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#facc15] text-[#07070b] font-comic text-xs font-black px-2.5 py-0.5 uppercase border-2 border-white">
                3D OBSERVATORY #02
              </span>
              <span className="bg-white text-[#dc2626] font-comic text-xs font-black px-2 py-0.5 uppercase">
                MULTIVERSE IDENTI-MATCH
              </span>
            </div>
            <h2 className="font-comic text-2xl sm:text-3xl md:text-4xl font-black uppercase text-white tracking-wide mt-1">
              IDENTIFY THE 3D SPIDER-MAN VARIANT
            </h2>
            <p className="text-white/90 font-comic text-xs sm:text-sm font-semibold max-w-xl mt-0.5">
              Rotate the 3D hologram silhouette, analyze costume traits and lore clues, and unmask Spider-Heroes across the multiverse!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setViewMode(viewMode === 'challenge' ? 'spidindex' : 'challenge');
              }}
              className="bg-[#f9bd22] hover:bg-[#ffdf9f] text-[#1b1b20] border-3 border-[#1b1b20] px-3.5 py-2 font-comic text-xs sm:text-sm font-black uppercase ink-btn ink-shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{viewMode === 'challenge' ? 'SPIDER-DEX ARCHIVE' : 'PLAY IDENTI-MATCH'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToArcade}
              className="bg-white hover:bg-[#ffdf9f] text-[#1b1b20] border-3 border-[#1b1b20] px-3.5 py-2 font-comic text-xs sm:text-sm font-black uppercase ink-btn ink-shadow-sm cursor-pointer"
            >
              ← ALL GAMES
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'challenge' ? (
        <div className="border-4 border-[#1b1b20] bg-white p-4 sm:p-6 ink-shadow-lg">
          {/* Status Tracker */}
          <div className="flex flex-wrap items-center justify-between border-b-3 border-[#1b1b20] pb-3 mb-5 gap-2">
            <div className="flex items-center gap-2">
              <span className="bg-[#b8121d] text-white font-comic text-xs font-black px-2 py-0.5 uppercase">
                SUSPECT #{currentIndex + 1} OF {spiderCharactersList.length}
              </span>
              <span className="bg-[#ffdf9f] text-[#261a00] font-comic text-xs font-black px-2 py-0.5 border border-[#1b1b20] uppercase">
                {currentHero.earthTag}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs font-comic font-black">
              <span>
                IDENTIFIED:{' '}
                <span className="text-[#dc2626] font-bold">
                  {unlockedIds.length} / {spiderCharactersList.length}
                </span>
              </span>
              <span>
                SCORE: <span className="text-[#006398]">{score}</span>
              </span>
              <span>
                STREAK: <span className="text-[#765700]">{streak}x</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Cols: Three.js 3D Multiverse Turntable + Dossier Specs Toggle */}
            <div className="lg:col-span-5 flex flex-col items-center space-y-3">
              <div className="w-full max-w-md border-4 border-[#1b1b20] bg-[#07070b] ink-shadow-lg overflow-hidden">
                {/* Turntable Header */}
                <div className="flex justify-between items-center px-3 py-2 bg-[#0e101a] border-b border-white/15 text-white">
                  <span className="bg-[#dc2626] text-white text-[10px] font-comic font-black px-2 py-0.5 uppercase">
                    {isAnswered ? currentHero.earth : 'STEALTH SILHOUETTE'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAutoSpin((s) => !s)}
                      className={`text-[10px] font-comic font-black px-2 py-0.5 border cursor-pointer ${
                        autoSpin
                          ? 'bg-[#facc15] text-[#07070b] border-white'
                          : 'bg-white/10 text-white border-white/30'
                      }`}
                    >
                      {autoSpin ? 'AUTO-SPIN ON' : 'AUTO-SPIN OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDossierSpecs((v) => !v)}
                      className="bg-white/15 hover:bg-white/25 text-white text-[10px] font-comic font-black px-2 py-0.5 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>{showDossierSpecs ? '3D MODEL' : 'DOSSIER'}</span>
                    </button>
                  </div>
                </div>

                {/* Main 3D Stage or Classified Dossier View */}
                <div className="relative w-full h-80 sm:h-96 bg-[#07070b]">
                  <div
                    ref={stageMountRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`w-full h-full cursor-grab active:cursor-grabbing ${
                      showDossierSpecs ? 'hidden' : 'block'
                    }`}
                    style={{ touchAction: 'none' }}
                    title="Drag horizontally to orbit 360° around the 3D Spider-Variant!"
                  />

                  {!showDossierSpecs && (
                    <>
                      <div className="absolute top-2.5 left-2.5 pointer-events-none bg-[#07070b]/90 text-white/80 text-[10px] font-comic font-black px-2 py-0.5 border border-white/25 flex items-center gap-1">
                        <Compass className="w-3 h-3 text-[#facc15]" />
                        <span>DRAG TO ROTATE 360°</span>
                      </div>

                      {!isAnswered && (
                        <div className="absolute top-2.5 right-2.5 pointer-events-none bg-[#dc2626] text-white text-[10px] font-comic font-black px-2 py-0.5 border border-white/40 flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          <span>PROFILE SCAN</span>
                        </div>
                      )}

                      {/* Camera Preset Bar */}
                      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                        <button
                          type="button"
                          onClick={() => {
                            setAutoSpin(false);
                            turntablesRef.current.targetYaw = 0;
                          }}
                          className="bg-[#0e101a]/95 hover:bg-[#ff3b2f] text-white text-[10px] font-comic font-black px-2.5 py-1 border border-white/30 cursor-pointer"
                        >
                          FRONT
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoSpin(false);
                            turntablesRef.current.targetYaw = Math.PI / 2;
                          }}
                          className="bg-[#0e101a]/95 hover:bg-[#ff3b2f] text-white text-[10px] font-comic font-black px-2.5 py-1 border border-white/30 cursor-pointer"
                        >
                          SIDE
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoSpin(false);
                            turntablesRef.current.targetYaw = Math.PI;
                          }}
                          className="bg-[#0e101a]/95 hover:bg-[#ff3b2f] text-white text-[10px] font-comic font-black px-2.5 py-1 border border-white/30 cursor-pointer"
                        >
                          BACK
                        </button>
                      </div>
                    </>
                  )}

                  {showDossierSpecs && (
                    <div className="absolute inset-0 bg-[#fff0f0] p-4 text-[#1b1b20] flex flex-col justify-between overflow-y-auto">
                      <div>
                        <div className="flex justify-between items-center mb-2 border-b-2 border-[#1b1b20] pb-1">
                          <span className="bg-[#dc2626] text-white text-[10px] font-comic font-black px-2 py-0.5 uppercase">
                            MULTIVERSE DOSSIER
                          </span>
                          <span className="font-comic text-xs font-black text-[#dc2626]">
                            {isAnswered ? currentHero.earth : 'CLASSIFIED'}
                          </span>
                        </div>

                        <h4 className="font-comic text-lg font-black uppercase text-[#1b1b20]">
                          {isAnswered ? currentHero.realName : 'IDENTITY CLASSIFIED'}
                        </h4>
                        <p className="text-[11px] font-bold text-[#5b403d] mt-1.5">
                          <span className="text-[#dc2626]">SUIT:</span> {currentHero.suitDescription}
                        </p>
                        <p className="text-[11px] font-bold text-[#006398] mt-2">
                          <span className="text-[#006398]">SIGNATURE POWER:</span>{' '}
                          {currentHero.signaturePower}
                        </p>
                        <p className="text-[11px] font-bold text-[#5b403d] mt-2">
                          <span className="text-[#765700]">DEBUT:</span>{' '}
                          {currentHero.firstAppearance}
                        </p>
                      </div>

                      <div className="bg-white border-2 border-[#1b1b20] p-2.5 mt-3">
                        <p className="font-comic text-[10px] italic text-[#1b1b20] font-black">
                          "{currentHero.quote}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Identity Footer */}
                <div className="text-center bg-[#0e101a] p-2 border-t border-white/15">
                  <p className="font-comic text-xs font-black uppercase text-[#facc15]">
                    {isAnswered ? currentHero.alias : 'IDENTITY CLASSIFIED • INSPECT 3D SUIT'}
                  </p>
                </div>
              </div>

              <div className="w-full max-w-md flex justify-center bg-[#f0ecf4] p-2 border-2 border-[#1b1b20] ink-shadow-sm">
                <LikeButton
                  id={`spider-hero-${currentHero.id}`}
                  initialLikes={1500 + currentIndex * 140}
                  label={`LIKE ${isAnswered ? currentHero.alias : 'HERO'}`}
                  compact
                />
              </div>
            </div>

            {/* Right 7 Cols: Clues & Identity Options */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#f0ecf4] border-3 border-[#1b1b20] p-4 ink-shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-comic text-xs font-black text-[#1b1b20] uppercase flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#dc2626]" /> IDENTITY CLUES REVEALED (
                    {revealedClues}/3):
                  </span>
                  {revealedClues < 3 && !isAnswered && (
                    <button
                      type="button"
                      onClick={handleRevealNextClue}
                      className="bg-[#f9bd22] hover:bg-[#ffdf9f] text-[#1b1b20] border-2 border-[#1b1b20] text-[10px] font-comic font-black px-2.5 py-1 uppercase ink-btn cursor-pointer"
                    >
                      + REVEAL CLUE [C]
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {currentHero.clues.slice(0, revealedClues).map((clue, idx) => (
                    <div
                      key={idx}
                      className="bg-white border-2 border-[#1b1b20] p-3 flex items-start gap-2 ink-shadow-sm"
                    >
                      <span className="bg-[#dc2626] text-white font-mono text-xs font-bold w-5 h-5 flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </span>
                      <p className="font-comic text-xs sm:text-sm font-black text-[#1b1b20] leading-snug">
                        "{clue}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border-3 border-[#1b1b20] p-4 ink-shadow-sm">
                <label className="font-comic text-xs sm:text-sm font-black text-[#1b1b20] uppercase block mb-3">
                  SELECT THE MATCHING SPIDER-MAN HERO (KEYS 1–4):
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {shuffledOptions.map((option, idx) => {
                    let btnStyle = 'bg-white hover:bg-[#cce5ff] text-[#1b1b20]';
                    const isTarget = option === correctOption;
                    if (isAnswered) {
                      if (isTarget) {
                        btnStyle = 'bg-[#22c55e] text-white border-green-800';
                      } else if (selectedOption === option) {
                        btnStyle = 'bg-[#dc2626] text-white border-red-800';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleGuess(option)}
                        className={`border-2 border-[#1b1b20] p-3 min-h-[48px] text-left font-comic text-xs sm:text-sm font-black uppercase ink-btn transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[10px] opacity-65">[{idx + 1}]</span>
                          <span>{option}</span>
                        </span>
                        {isAnswered && (
                          <span>
                            {isTarget ? (
                              <CheckCircle2 className="w-4 h-4 text-white" />
                            ) : selectedOption === option ? (
                              <XCircle className="w-4 h-4 text-white" />
                            ) : null}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isAnswered && (
                <div className="border-3 border-[#1b1b20] p-4 ink-shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#fff0f0] text-[#1b1b20]">
                  <div>
                    <span
                      className={`font-comic text-xs font-black px-2 py-0.5 uppercase border border-[#1b1b20] ${
                        isCorrect ? 'bg-[#22c55e] text-white' : 'bg-[#dc2626] text-white'
                      }`}
                    >
                      {isCorrect ? 'CORRECT! IDENTITY CONFIRMED!' : 'INCORRECT MATCH!'}
                    </span>
                    <h4 className="font-comic text-lg sm:text-xl font-black uppercase text-[#1b1b20] mt-1">
                      {currentHero.alias} ({currentHero.earth})
                    </h4>
                    <p className="text-xs text-[#5b403d] font-semibold mt-0.5">
                      {currentHero.loreSnippet}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextHero}
                    className="bg-[#dc2626] hover:bg-[#b8121d] text-white border-2 border-[#1b1b20] px-5 py-2.5 min-h-[44px] font-comic text-sm font-black uppercase ink-btn whitespace-nowrap ink-shadow-sm flex-shrink-0 cursor-pointer"
                  >
                    NEXT HERO →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="border-4 border-[#1b1b20] bg-white p-4 sm:p-6 ink-shadow-lg">
          <div className="flex flex-wrap items-center justify-between border-b-3 border-[#1b1b20] pb-3 mb-6 gap-2">
            <div>
              <span className="bg-[#b8121d] text-white font-comic text-xs font-black px-2 py-0.5 uppercase">
                MULTIVERSE DOSSIER ARCHIVES
              </span>
              <h3 className="font-comic text-xl sm:text-2xl font-black uppercase text-[#1b1b20] mt-1">
                ALL IDENTIFIED SPIDER-MAN VARIANTS
              </h3>
            </div>
            <span className="bg-[#ffdf9f] px-3 py-1 font-comic text-xs font-black border border-[#1b1b20]">
              COLLECTED: {unlockedIds.length} / {spiderCharactersList.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {spiderCharactersList.map((hero, idx) => {
              const isUnlocked = unlockedIds.includes(hero.id);
              return (
                <ComicTiltCard key={hero.id} maxTilt={10} scaleOnHover={1.02}>
                  <div className="h-full border-3 border-[#1b1b20] bg-[#f0ecf4] p-4 ink-shadow-md flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="bg-[#dc2626] text-white font-comic text-[10px] font-black px-1.5 py-0.5 uppercase border border-[#1b1b20]">
                          {hero.earth}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#5b403d]">
                          {isUnlocked ? 'VERIFIED' : hero.earthTag}
                        </span>
                      </div>

                      <div className="border-2 border-[#1b1b20] overflow-hidden mb-2 bg-black relative h-48">
                        <img
                          src={hero.image}
                          alt={hero.alias}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                        <div className="comic-halftone absolute inset-0 pointer-events-none" />
                      </div>

                      <div className="mb-2 p-1 bg-white border border-[#1b1b20] flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentIndex(idx);
                            setIsAnswered(false);
                            setSelectedOption(null);
                            setRevealedClues(1);
                            setViewMode('challenge');
                          }}
                          className="text-[9px] font-comic font-black text-[#dc2626] hover:underline uppercase cursor-pointer"
                        >
                          INSPECT IN 3D →
                        </button>
                        <LikeButton
                          id={`dex-hero-${hero.id}`}
                          initialLikes={1200 + hero.alias.length * 40}
                          label="LIKE HERO"
                          compact
                        />
                      </div>

                      <h4 className="font-comic text-base font-black uppercase text-[#1b1b20]">
                        {hero.alias}
                      </h4>
                      <p className="text-xs text-[#dc2626] font-black font-comic">
                        {hero.realName}
                      </p>
                      <p className="text-[11px] text-[#5b403d] font-semibold mt-1.5 leading-relaxed">
                        {hero.loreSnippet}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#1b1b20] mt-3 flex justify-between items-center text-[10px] font-comic font-black">
                      <span className="text-[#006398]">{hero.firstAppearance}</span>
                      <span className="text-[#765700]">{hero.signaturePower.split(',')[0]}</span>
                    </div>
                  </div>
                </ComicTiltCard>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
