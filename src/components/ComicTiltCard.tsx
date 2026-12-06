/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

interface ComicTiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  scaleOnHover?: number;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const ComicTiltCard: React.FC<ComicTiltCardProps> = ({
  children,
  className = '',
  maxTilt = 8,
  glare = true,
  scaleOnHover = 1.015,
  onClick
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [disabledTilt, setDisabledTilt] = useState(false);

  useEffect(() => {
    const isTouchDevice =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setDisabledTilt(isTouchDevice);
  }, []);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 280, damping: 26, mass: 0.5 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothMouseY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  const glareX = useTransform(smoothMouseX, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(smoothMouseY, [-0.5, 0.5], ['0%', '100%']);

  const glareBackground = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(circle at ${gx} ${gy}, rgba(143, 195, 230, 0.16) 0%, rgba(255, 176, 46, 0.04) 40%, rgba(6, 11, 20, 0) 70%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabledTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    mouseX.set(x);
    mouseY.set(y);
  };

  if (disabledTilt) {
    return (
      <div
        onClick={onClick}
        className={`relative w-full h-full touch-pan-y ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div style={{ perspective: 1100 }} className="w-full h-full">
      <motion.div
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          mouseX.set(0);
          mouseY.set(0);
        }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d'
        }}
        animate={{ scale: isHovered ? scaleOnHover : 1 }}
        transition={{ scale: { duration: 0.2, ease: 'easeOut' } }}
        className={`relative will-change-transform select-none ${className}`}
      >
        <div style={{ transform: 'translateZ(0px)' }} className="w-full h-full">
          {children}
        </div>

        {glare && (
          <motion.div
            style={{
              background: glareBackground,
              opacity: isHovered ? 1 : 0
            }}
            className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-200"
          />
        )}
      </motion.div>
    </div>
  );
};
