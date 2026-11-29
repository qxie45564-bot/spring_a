import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MOTION_EASING, useEffectiveMotion } from './MotionPrimitives';

/* 1. Red Circle #1: AI Touch Intent Trajectory + Target Lock Halo (Meez beacon path style) */
export const TouchIntentMiniVisual: React.FC<{ skipAnimation?: boolean }> = ({
  skipAnimation = false,
}) => {
  const { isStatic, isStandard } = useEffectiveMotion();
  const animateLive = !isStatic && !skipAnimation;

  return (
    <div className="h-9 w-full flex items-center" aria-hidden="true">
      <svg viewBox="0 0 156 36" className="w-full h-9 overflow-visible">
        {/* Tactile Keys D -> F -> G */}
        <rect
          x="2"
          y="5"
          width="26"
          height="26"
          rx="5.5"
          fill="var(--sw-surface)"
          stroke="var(--sw-border)"
        />
        <text x="15" y="15" textAnchor="middle" fontSize="8" fill="var(--sw-text-secondary)" className="font-mono">
          D
        </text>

        <motion.rect
          x="33"
          y="5"
          width="26"
          height="26"
          rx="5.5"
          fill="var(--sw-surface-soft)"
          stroke="var(--sw-primary)"
          strokeWidth="1.5"
          animate={
            animateLive
              ? { strokeOpacity: [0.55, 1, 0.55], fillOpacity: [0.72, 1, 0.72] }
              : { strokeOpacity: 1, fillOpacity: 1 }
          }
          transition={
            animateLive
              ? { duration: isStandard ? 2.4 : 3.0, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        />
        <text x="46" y="14.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--sw-primary-hover)" className="font-mono">
          F
        </text>

        <rect
          x="64"
          y="5"
          width="26"
          height="26"
          rx="5.5"
          fill="var(--sw-surface)"
          stroke="var(--sw-border)"
        />
        <text x="77" y="15" textAnchor="middle" fontSize="8" fill="var(--sw-text-secondary)" className="font-mono">
          G
        </text>

        {/* Trajectory Arc from drifted raw touch (22, 25) to F center (46, 21) */}
        <path
          d="M 22 25 Q 34 10 46 21"
          fill="none"
          stroke="var(--sw-accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        {animateLive && (
          <motion.path
            d="M 22 25 Q 34 10 46 21"
            fill="none"
            stroke="var(--sw-accent)"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={{ pathLength: 0.15, opacity: 0.5 }}
            animate={{ pathLength: [0.1, 1, 1], opacity: [0.4, 1, 0.25] }}
            transition={{
              duration: isStandard ? 2.4 : 3.0,
              repeat: Infinity,
              ease: MOTION_EASING,
              times: [0, 0.55, 1],
            }}
          />
        )}

        {/* Raw tap origin */}
        <circle cx="22" cy="25" r="2.6" fill="#4F7FA8" />

        {/* Pulsing Target Lock Ring on F */}
        {animateLive && (
          <motion.circle
            cx="46"
            cy="21"
            r="3.5"
            fill="none"
            stroke="var(--sw-primary)"
            strokeWidth="1.4"
            initial={{ r: 3.5, opacity: 0.7 }}
            animate={{ r: [3.5, 9], opacity: [0.75, 0] }}
            transition={{
              duration: isStandard ? 2.4 : 3.0,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        )}
        <circle cx="46" cy="21" r="3.2" fill="var(--sw-primary)" />

        {/* Traveling luminous packet from D(22,25) to F(46,21) */}
        {animateLive && (
          <motion.circle
            r="2.3"
            fill="#E8B36C"
            animate={{
              cx: [22, 34, 46, 46],
              cy: [25, 15, 21, 21],
              opacity: [0.2, 1, 1, 0],
            }}
            transition={{
              duration: isStandard ? 2.4 : 3.0,
              repeat: Infinity,
              ease: 'easeInOut',
              times: [0, 0.3, 0.6, 1],
            }}
          />
        )}

        <motion.text
          x="97"
          y="21.5"
          fontSize="10"
          fontWeight="700"
          fill="var(--sw-primary-hover)"
          className="font-mono"
          animate={animateLive ? { opacity: [0.7, 1, 0.7] } : { opacity: 1 }}
          transition={
            animateLive
              ? { duration: isStandard ? 2.4 : 3.0, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        >
          D→F 候选
        </motion.text>
      </svg>
    </div>
  );
};

/* 2. Red Circle #2: Non-Standard Speech Acoustic Wave (Meez harmonic equalizer wave) */
const SPEECH_BARS = [30, 56, 84, 48, 94, 68, 40, 76, 88, 52, 36, 66];

export const SpeechWaveMiniVisual: React.FC<{ skipAnimation?: boolean }> = ({
  skipAnimation = false,
}) => {
  const { isStatic, isStandard } = useEffectiveMotion();
  const animateLive = !isStatic && !skipAnimation;

  return (
    <div className="h-9 flex items-center justify-between gap-1 px-1" aria-hidden="true">
      {SPEECH_BARS.map((h, i) => {
        const baseHeight = Math.round((h / 100) * 26);
        const lowAmp = isStandard ? 0.42 : 0.62;
        const highAmp = isStandard ? 1.08 : 1.0;

        return (
          <motion.span
            key={i}
            className="w-1.5 sm:w-2 rounded-full origin-center"
            style={{
              height: `${baseHeight}px`,
              backgroundColor: i % 3 === 0 ? 'var(--sw-accent)' : 'var(--sw-primary)',
            }}
            animate={
              animateLive
                ? {
                    scaleY: [lowAmp, highAmp, 0.58, 0.92, lowAmp],
                    opacity: [0.55, 0.98, 0.7, 0.95, 0.55],
                  }
                : { scaleY: 1, opacity: 0.85 }
            }
            transition={
              animateLive
                ? {
                    duration: isStandard ? 2.1 : 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.11,
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
};

/* 3. Blue Circle: Mathematical Numbers & Symbols Natural Pop-Out (Meez kinetic token emerge) */
interface FormulaToken {
  text: string;
  kind: 'var' | 'num' | 'sup' | 'op';
}

const FORMULA_TOKENS: FormulaToken[] = [
  { text: 'x', kind: 'var' },
  { text: '²', kind: 'sup' },
  { text: '+', kind: 'op' },
  { text: '2', kind: 'num' },
  { text: 'x', kind: 'var' },
  { text: '−', kind: 'op' },
  { text: '3', kind: 'num' },
  { text: '=', kind: 'op' },
  { text: '0', kind: 'num' },
];

export const FormulaEmergeMiniVisual: React.FC<{ skipAnimation?: boolean }> = ({
  skipAnimation = false,
}) => {
  const { isStatic, isStandard } = useEffectiveMotion();
  const animateLive = !isStatic && !skipAnimation;
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!animateLive) return;
    const interval = window.setInterval(() => {
      setCycle((c) => c + 1);
    }, isStandard ? 3400 : 4000);
    return () => window.clearInterval(interval);
  }, [animateLive, isStandard]);

  return (
    <div
      className="h-9 flex flex-col justify-between py-0.5 px-0.5 font-mono"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between text-[9px] leading-none whitespace-nowrap">
        <motion.span
          style={{ color: 'var(--sw-text-secondary)' }}
          animate={animateLive ? { opacity: [0.65, 1, 0.72] } : { opacity: 1 }}
          transition={
            animateLive
              ? { duration: isStandard ? 3.4 : 4.0, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        >
          口语: x平方加2x
        </motion.span>
        <motion.span
          className="font-bold"
          style={{ color: 'var(--sw-accent)' }}
          animate={animateLive ? { x: [0, 2, 0], opacity: [0.65, 1, 0.65] } : { x: 0, opacity: 1 }}
          transition={
            animateLive
              ? { duration: isStandard ? 1.8 : 2.4, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        >
          → AST
        </motion.span>
      </div>

      <div className="flex items-baseline justify-center gap-[2px] text-[12px] leading-none font-bold tracking-tight whitespace-nowrap">
        {FORMULA_TOKENS.map((tok, idx) => {
          const isNumericOrSup = tok.kind === 'num' || tok.kind === 'sup';
          const initialAccent = isNumericOrSup ? '#C97B24' : 'var(--sw-primary-hover)';
          const finalColor = tok.kind === 'sup' ? '#C97B24' : 'var(--sw-primary-hover)';

          return (
            <motion.span
              key={`${cycle}-${idx}`}
              className={tok.kind === 'sup' ? 'text-[10px] -translate-y-[3px] inline-block' : 'inline-block'}
              initial={
                animateLive
                  ? { y: 8, opacity: 0, scale: 0.72, color: initialAccent }
                  : false
              }
              animate={{
                y: 0,
                opacity: 1,
                scale: 1,
                color: finalColor,
              }}
              transition={
                animateLive
                  ? {
                      duration: 0.42,
                      delay: idx * 0.065,
                      ease: MOTION_EASING,
                    }
                  : { duration: 0 }
              }
            >
              {tok.text}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
};

/* 4. Red Circle #3: 3-Channel Dynamic Weight Gating (Meez luminous telemetry sheen bars) */
const GATE_CHANNELS = [
  { label: '触', color: 'var(--sw-primary)', widths: ['58%', '70%', '62%', '58%'], staticWidth: '64%' },
  { label: '语', color: '#4F7FA8', widths: ['34%', '22%', '38%', '34%'], staticWidth: '36%' },
  { label: '义', color: 'var(--sw-accent)', widths: ['22%', '30%', '18%', '22%'], staticWidth: '24%' },
];

export const MultimodalGateMiniVisual: React.FC<{ skipAnimation?: boolean }> = ({
  skipAnimation = false,
}) => {
  const { isStatic, isStandard } = useEffectiveMotion();
  const animateLive = !isStatic && !skipAnimation;

  return (
    <div className="h-9 flex flex-col justify-center gap-1 px-0.5" aria-hidden="true">
      {GATE_CHANNELS.map((ch, idx) => (
        <div key={ch.label} className="flex items-center gap-1.5">
          <span
            className="text-[9px] font-bold leading-none w-3 shrink-0"
            style={{ color: 'var(--sw-text-secondary)' }}
          >
            {ch.label}
          </span>
          <div
            className="relative flex-1 h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--sw-surface)' }}
          >
            <motion.div
              className="relative h-full rounded-full overflow-hidden"
              style={{ backgroundColor: ch.color }}
              initial={false}
              animate={
                animateLive
                  ? { width: ch.widths }
                  : { width: ch.staticWidth }
              }
              transition={
                animateLive
                  ? {
                      duration: isStandard ? 3.8 : 4.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: idx * 0.25,
                    }
                  : undefined
              }
            >
              {animateLive && (
                <motion.span
                  className="absolute inset-y-0 w-6 rounded-full"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.65), rgba(255,255,255,0))',
                  }}
                  animate={{ x: ['-120%', '260%'] }}
                  transition={{
                    duration: isStandard ? 2.2 : 3.0,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: idx * 0.4,
                  }}
                />
              )}
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );
};
