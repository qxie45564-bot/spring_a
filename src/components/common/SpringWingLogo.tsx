import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MOTION_EASING, useEffectiveMotion } from '../motion/MotionPrimitives';

interface SpringWingLogoProps {
  size?: number;
  variant?: 'student' | 'tech' | 'inverse';
  showWordmark?: boolean;
  animateEntrance?: boolean;
  slogan?: string;
  skipAnimation?: boolean;
}

export const SpringWingLogo: React.FC<SpringWingLogoProps> = ({
  size = 38,
  variant = 'student',
  showWordmark = true,
  animateEntrance = false,
  slogan,
  skipAnimation = false,
}) => {
  const { isStatic } = useEffectiveMotion();
  const shouldAnimate = animateEntrance && !isStatic && !skipAnimation;
  const [settled, setSettled] = useState(!shouldAnimate);

  useEffect(() => {
    if (!shouldAnimate) {
      setSettled(true);
      return;
    }
    const t = window.setTimeout(() => setSettled(true), 1400);
    return () => window.clearTimeout(t);
  }, [shouldAnimate]);

  const primaryColor =
    variant === 'inverse'
      ? '#FFFFFF'
      : variant === 'tech'
        ? '#4F7FA8'
        : '#397D76';
  const secondaryColor =
    variant === 'inverse'
      ? '#E8B36C'
      : variant === 'tech'
        ? '#397D76'
        : '#E8B36C';

  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer soft growth shield */}
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="13"
          fill={variant === 'inverse' ? 'rgba(255,255,255,0.12)' : 'var(--sw-surface-soft)'}
          stroke={primaryColor}
          strokeWidth="1.75"
        />
        {/* Stage 2: Abstract primary wing + organic leaf arc */}
        <motion.path
          d="M11 33C13 21 21 13 36 12C33 21 26 27 17 29"
          stroke={primaryColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={shouldAnimate && !settled ? { pathLength: 0, opacity: 0.2 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: shouldAnimate ? 0.55 : 0, delay: shouldAnimate ? 0.18 : 0, ease: MOTION_EASING }}
        />
        {/* Stage 2b: Secondary wing trajectory */}
        <motion.path
          d="M14 36C21 34 29 29 35 22"
          stroke={secondaryColor}
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={shouldAnimate && !settled ? { pathLength: 0, opacity: 0.2 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: shouldAnimate ? 0.5 : 0, delay: shouldAnimate ? 0.28 : 0, ease: MOTION_EASING }}
        />
        {/* Stage 1: Center node appears first, followed by wing tip nodes */}
        <motion.circle
          cx="17"
          cy="29"
          r="3"
          fill={primaryColor}
          initial={shouldAnimate && !settled ? { opacity: 0, scale: 0.7 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: shouldAnimate ? 0.24 : 0, ease: 'easeOut' }}
        />
        <motion.circle
          cx="26"
          cy="19"
          r="2.6"
          fill={secondaryColor}
          initial={shouldAnimate && !settled ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldAnimate ? 0.25 : 0, delay: shouldAnimate ? 0.48 : 0 }}
        />
        <motion.circle
          cx="36"
          cy="12"
          r="2.8"
          fill={primaryColor}
          initial={shouldAnimate && !settled ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldAnimate ? 0.25 : 0, delay: shouldAnimate ? 0.62 : 0 }}
        />
      </svg>
      {showWordmark && (
        <motion.div
          className="flex flex-col leading-tight whitespace-nowrap shrink-0"
          initial={shouldAnimate && !settled ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldAnimate ? 0.35 : 0, delay: shouldAnimate ? 0.68 : 0, ease: 'easeOut' }}
        >
          <span
            className="text-base font-bold tracking-tight"
            style={{ color: variant === 'inverse' ? '#FFFFFF' : 'var(--sw-text)' }}
          >
            春和有翼
          </span>
          <span
            className="text-xs font-medium tracking-wide"
            style={{ color: variant === 'inverse' ? 'rgba(255,255,255,0.78)' : 'var(--sw-text-secondary)' }}
          >
            SpringWing AI
          </span>
          {slogan && (
            <motion.span
              className="text-[11px] font-medium mt-0.5"
              style={{ color: variant === 'inverse' ? 'rgba(255,255,255,0.9)' : 'var(--sw-primary)' }}
              initial={shouldAnimate && !settled ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: shouldAnimate ? 0.32 : 0, delay: shouldAnimate ? 0.95 : 0 }}
            >
              {slogan}
            </motion.span>
          )}
        </motion.div>
      )}
    </div>
  );
};
