import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { MotionLevel } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';

export const MOTION_EASING = [0.22, 1, 0.36, 1] as const;

export function useEffectiveMotion() {
  const { settings } = useAppStore();
  const level: MotionLevel = settings.reduceMotion ? 'static' : settings.motionLevel;
  return {
    level,
    isStatic: level === 'static',
    isLow: level === 'low',
    isStandard: level === 'standard',
    durationFast: level === 'static' ? 0 : level === 'low' ? 0.12 : 0.15,
    durationNormal: level === 'static' ? 0 : level === 'low' ? 0.18 : 0.24,
    durationSlow: level === 'static' ? 0 : level === 'low' ? 0.22 : 0.3,
    durationChart: level === 'static' ? 0 : level === 'low' ? 0.25 : 0.55,
    canFlow: level === 'standard',
  };
}

/* 1. AnimatedPage: Pure opacity crossfade (no horizontal slide-out on student end) */
export const AnimatedPage: React.FC<{
  routeKey: string;
  children: React.ReactNode;
  className?: string;
}> = ({ routeKey, children, className = '' }) => {
  const { isStatic, durationNormal } = useEffectiveMotion();
  if (isStatic) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: durationNormal, ease: MOTION_EASING }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* 2. AccessibleMotionButton: Stable-position tactile button with border/bg feedback */
export const AccessibleMotionButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    active?: boolean;
    children: React.ReactNode;
  }
> = ({ active = false, children, className = '', style, ...rest }) => {
  return (
    <button
      type="button"
      className={`transition-colors duration-150 cursor-pointer select-none ${className}`}
      style={{
        transitionTimingFunction: 'var(--sw-easing-out)',
        borderColor: active ? 'var(--sw-primary)' : undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
};

/* 3. TouchFeedback: Calm inline status ring/chip confirming touch perception */
export const TouchFeedback: React.FC<{
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'info';
}> = ({ label, tone = 'neutral' }) => {
  const { isStatic, durationFast } = useEffectiveMotion();
  const colorMap = {
    neutral: { bg: 'var(--sw-surface-soft)', border: 'var(--sw-border)', text: 'var(--sw-primary-hover)' },
    success: { bg: 'var(--sw-surface-soft)', border: 'var(--sw-success)', text: 'var(--sw-success)' },
    warning: { bg: 'rgba(232, 179, 108, 0.16)', border: 'var(--sw-warning)', text: 'var(--sw-warning)' },
    info: { bg: 'rgba(79, 127, 168, 0.14)', border: 'var(--sw-info)', text: 'var(--sw-info)' },
  }[tone];

  return (
    <motion.span
      key={label}
      initial={isStatic ? false : { opacity: 0.55 }}
      animate={{ opacity: 1 }}
      transition={{ duration: durationFast, ease: 'easeOut' }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-[8px] border"
      style={{
        backgroundColor: colorMap.bg,
        borderColor: colorMap.border,
        color: colorMap.text,
      }}
    >
      {label}
    </motion.span>
  );
};

/* 4. HoldProgress: Edge progress bar/ring for long-press tremor protection */
export const HoldProgress: React.FC<{
  progressPct: number;
  active: boolean;
  variant?: 'bar' | 'ring';
}> = ({ progressPct, active, variant = 'bar' }) => {
  const clamped = Math.max(0, Math.min(100, progressPct));
  if (variant === 'ring') {
    const r = 16;
    const c = 2 * Math.PI * r;
    const offset = c - (clamped / 100) * c;
    return (
      <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" className="shrink-0">
        <circle cx="19" cy="19" r={r} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="3" />
        <circle
          cx="19"
          cy="19"
          r={r}
          fill="none"
          stroke="#E8B36C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 19 19)"
        />
      </svg>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden rounded-b-[10px]"
      style={{ opacity: active ? 1 : 0 }}
    >
      <span
        className="block h-full"
        style={{
          width: `${clamped}%`,
          backgroundColor: 'var(--sw-accent)',
        }}
      />
    </span>
  );
};

/* 5. SignalPulse: Gentle SVG attention ripple (one-shot for calibration, active-only for mic) */
export const SignalPulse: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  triggerKey?: string | number;
  continuous?: boolean;
  color?: string;
}> = ({ cx, cy, r = 34, triggerKey = 0, continuous = false, color = 'var(--sw-primary)' }) => {
  const { isStandard } = useEffectiveMotion();
  if (!isStandard) return null;
  return (
    <circle
      key={triggerKey}
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      className={continuous ? 'sw-anim-pulse' : 'sw-anim-ripple'}
    />
  );
};

/* 6. TouchTrajectory: Animated SVG path for raw -> compensated touch trajectory */
export const TouchTrajectory: React.FC<{
  points: Array<{ x: number; y: number }>;
  compensatedLine?: { fromX: number; fromY: number; toX: number; toY: number } | null;
}> = ({ points, compensatedLine }) => {
  const { isStatic, isStandard, durationNormal } = useEffectiveMotion();
  const polyPoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <g>
      {points.length > 1 && (
        <motion.polyline
          key={points.length}
          fill="none"
          stroke="#4F7FA8"
          strokeWidth="2"
          strokeDasharray="5 4"
          points={polyPoints}
          initial={isStatic ? false : { opacity: 0.35 }}
          animate={{ opacity: 0.9 }}
          transition={{ duration: durationNormal }}
        />
      )}
      {compensatedLine && (
        <motion.line
          key={`${compensatedLine.fromX}-${compensatedLine.toX}`}
          x1={compensatedLine.fromX}
          y1={compensatedLine.fromY}
          x2={compensatedLine.toX}
          y2={compensatedLine.toY}
          stroke="#397D76"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={isStandard ? { pathLength: 0, opacity: 0.4 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: isStandard ? 0.32 : 0.14, ease: MOTION_EASING }}
        />
      )}
    </g>
  );
};

/* 7. AlgorithmNode: Pipeline step card with active teal outline & completed check */
export const AlgorithmNode: React.FC<{
  title: string;
  desc?: string;
  status: 'idle' | 'active' | 'done';
  onClick?: () => void;
  techTone?: boolean;
}> = ({ title, desc, status, onClick, techTone = true }) => {
  const { isStatic, durationFast } = useEffectiveMotion();
  const bg =
    status === 'active'
      ? techTone
        ? 'var(--sw-tech-nav)'
        : 'var(--sw-primary)'
      : status === 'done'
        ? 'var(--sw-surface-soft)'
        : 'var(--sw-bg)';
  const fg = status === 'active' ? '#FFFFFF' : 'var(--sw-text)';
  const border =
    status === 'active'
      ? '#397D76'
      : status === 'done'
        ? 'var(--sw-primary)'
        : 'var(--sw-tech-border)';

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-3 py-2.5 rounded-[10px] border text-left cursor-pointer"
      style={{
        backgroundColor: bg,
        color: fg,
        borderColor: border,
        borderWidth: status === 'active' ? '2px' : '1px',
        transition: isStatic ? 'none' : `background-color ${durationFast}s ease, border-color ${durationFast}s ease`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold">{title}</p>
        {status === 'done' && (
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--sw-success)' }} aria-label="已完成" />
        )}
        {status === 'active' && (
          <span className="text-[11px] font-mono opacity-90 shrink-0">运行中</span>
        )}
      </div>
      {desc && status === 'active' && <p className="text-xs opacity-90 mt-1">{desc}</p>}
    </button>
  );
};

/* 8. DataFlowPath: SVG connector showing real/demo active signal flow */
export const DataFlowPath: React.FC<{
  d: string;
  active: boolean;
  available?: boolean;
  strokeWidth?: number;
  color?: string;
  label?: string;
  labelPos?: { x: number; y: number };
}> = ({
  d,
  active,
  available = true,
  strokeWidth = 2.5,
  color = '#397D76',
  label,
  labelPos,
}) => {
  const { canFlow } = useEffectiveMotion();
  const effectiveOpacity = !available ? 0.25 : active ? 0.95 : 0.45;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={available ? color : 'var(--sw-disabled)'}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        opacity={effectiveOpacity}
      />
      {available && active && canFlow && (
        <path
          d={d}
          fill="none"
          stroke="#E8B36C"
          strokeWidth={Math.max(2, strokeWidth - 0.5)}
          strokeLinecap="round"
          strokeDasharray="6 8"
          className="sw-anim-flow"
          opacity={0.9}
        />
      )}
      {label && labelPos && (
        <text
          x={labelPos.x}
          y={labelPos.y}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill={available ? 'var(--sw-text-secondary)' : 'var(--sw-disabled)'}
          className="font-mono"
        >
          {available ? label : '不可用'}
        </text>
      )}
    </g>
  );
};

/* 9. ProbabilityBar: Smooth horizontal progress bar from 0 -> target width */
export const ProbabilityBar: React.FC<{
  label: string;
  valuePct: number;
  subtitle?: string;
  color?: string;
}> = ({ label, valuePct, subtitle, color = 'var(--sw-primary)' }) => {
  const { isStatic, durationChart } = useEffectiveMotion();
  const clamped = Math.max(0, Math.min(100, valuePct));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-mono">
        <span className="font-sans font-medium">{label}{subtitle ? ` (${subtitle})` : ''}</span>
        <span className="font-bold">{clamped.toFixed(1).replace(/\.0$/, '')}%</span>
      </div>
      <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--sw-bg)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={isStatic ? { width: `${clamped}%` } : { width: '0%' }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: durationChart, ease: MOTION_EASING }}
        />
      </div>
    </div>
  );
};

/* 10. AudioWaveform: Real Web Audio API AnalyserNode + explicit DEMO fallback */
export const AudioWaveform: React.FC<{
  active: boolean;
  useRealMic: boolean;
  seedOffset?: number;
  heightPx?: number;
  onMicError?: (msg: string) => void;
}> = ({ active, useRealMic, seedOffset = 0, heightPx = 68, onMicError }) => {
  const { isStatic } = useEffectiveMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [liveMode, setLiveMode] = useState<'idle' | 'real_mic' | 'demo_sim'>('idle');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    let stream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let phase = seedOffset;

    const drawBars = (amplitudes: number[], barColor: string) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const count = amplitudes.length;
      const step = w / count;
      const barW = Math.max(3, step * 0.56);
      amplitudes.forEach((amp, i) => {
        const barH = Math.max(4, amp * (h - 10));
        const x = i * step + (step - barW) / 2;
        const y = (h - barH) / 2;
        ctx.fillStyle = barColor;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 3);
        ctx.fill();
      });
    };

    const drawStaticIdle = () => {
      const idleBars = Array.from({ length: 28 }, (_, i) =>
        0.16 + 0.1 * Math.abs(Math.sin(i * 0.45 + seedOffset))
      );
      drawBars(idleBars, '#AAB5BC');
    };

    if (!active) {
      setLiveMode('idle');
      drawStaticIdle();
      return;
    }

    let cancelled = false;

    const startDemoLoop = () => {
      if (cancelled) return;
      setLiveMode('demo_sim');
      if (isStatic) {
        const staticSim = Array.from({ length: 28 }, (_, i) =>
          0.24 + 0.56 * Math.abs(Math.sin(i * 0.42 + seedOffset) * Math.cos(i * 0.18))
        );
        drawBars(staticSim, '#397D76');
        return;
      }
      const tick = () => {
        if (cancelled) return;
        phase += 0.11;
        const bars = Array.from({ length: 28 }, (_, i) =>
          0.18 + 0.68 * Math.abs(Math.sin(i * 0.42 + phase) * Math.cos(i * 0.19 - phase * 0.5))
        );
        drawBars(bars, '#397D76');
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    if (useRealMic && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((s) => {
          if (cancelled) {
            s.getTracks().forEach((t) => t.stop());
            return;
          }
          stream = s;
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioCtx = new AudioCtx();
          const source = audioCtx.createMediaStreamSource(s);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          setLiveMode('real_mic');
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const renderLive = () => {
            if (cancelled || !analyser) return;
            analyser.getByteFrequencyData(dataArray);
            const bars = Array.from({ length: 28 }, (_, i) => {
              const v = dataArray[i % dataArray.length] ?? 0;
              return Math.max(0.12, v / 255);
            });
            drawBars(bars, '#397D76');
            rafId = requestAnimationFrame(renderLive);
          };
          rafId = requestAnimationFrame(renderLive);
        })
        .catch(() => {
          onMicError?.('未获取到真实麦克风权限，已安全切换至明确标注的 DEMO 预设声学波形。');
          startDemoLoop();
        });
    } else {
      startDemoLoop();
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
      audioCtx?.close().catch(() => {});
    };
  }, [active, useRealMic, seedOffset, isStatic, onMicError]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--sw-text-secondary)' }}>
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          {liveMode === 'real_mic'
            ? '真实麦克风音频振幅驱动'
            : liveMode === 'demo_sim'
              ? '[DEMO 模拟音频波形]（非真实录音）'
              : '音频波形待机中'}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        width={480}
        height={heightPx}
        aria-label="音频波形可视化画布"
        className="w-full rounded-[10px] border"
        style={{ height: `${heightPx}px`, borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface)' }}
      />
    </div>
  );
};

/* 11. AnimatedMetric: Smooth numeric interpolation ONLY on actual value change */
export const AnimatedMetric: React.FC<{
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}> = ({ value, decimals = 0, suffix = '', prefix = '', className = '' }) => {
  const { isStatic, durationChart } = useEffectiveMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = value;
    if (isStatic || startVal === value) {
      setDisplay(value);
      return;
    }
    const startTime = performance.now();
    const durationMs = Math.max(180, durationChart * 1000);
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (value - startVal) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, isStatic, durationChart]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
};

/* 12. FormulaTree: Progressive AST node rendering with highlighted node */
export interface AstRenderNode {
  id: string;
  type: string;
  label: string;
  latex: string;
  children?: AstRenderNode[];
}

export const FormulaTree: React.FC<{
  root: AstRenderNode;
  selectedId?: string | null;
  visibleLimit?: number;
  onSelectNode: (node: AstRenderNode) => void;
}> = ({ root, selectedId, visibleLimit = 999, onSelectNode }) => {
  const { isStatic, durationFast } = useEffectiveMotion();
  let counter = 0;

  const renderNode = (node: AstRenderNode, depth = 0): React.ReactNode => {
    const idx = counter++;
    if (idx >= visibleLimit) return null;
    const active = selectedId === node.id;
    const isLatest = idx === visibleLimit - 1;

    return (
      <motion.div
        key={node.id}
        initial={isStatic ? false : { opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: durationFast }}
        style={{ marginLeft: `${depth * 18}px` }}
        className="space-y-1.5 mt-1.5 relative"
      >
        {depth > 0 && (
          <span
            aria-hidden="true"
            className="absolute -left-3 top-3.5 w-3 h-px"
            style={{ backgroundColor: 'var(--sw-primary)' }}
          />
        )}
        <button
          type="button"
          onClick={() => onSelectNode(node)}
          className="px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer inline-flex items-center gap-2 transition-colors"
          style={{
            backgroundColor: active ? 'var(--sw-tech-nav)' : isLatest ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
            color: active ? '#FFFFFF' : 'var(--sw-text)',
            borderColor: active || isLatest ? '#397D76' : 'var(--sw-tech-border)',
            borderWidth: active || isLatest ? '2px' : '1px',
          }}
        >
          <span className="font-bold">{node.type}</span>
          <span>· {node.label}</span>
        </button>
        {node.children?.map((child) => renderNode(child, depth + 1))}
      </motion.div>
    );
  };

  return <div>{renderNode(root)}</div>;
};

/* 13. ExperimentTimeline: Play/Pause/Step/Reset timeline strip */
export const ExperimentTimeline: React.FC<{
  total: number;
  current: number;
  playing: boolean;
  onTogglePlay: () => void;
  onStep: () => void;
  onReset: () => void;
  onSelectIndex?: (idx: number) => void;
}> = ({ total, current, playing, onTogglePlay, onStep, onReset, onSelectIndex }) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onTogglePlay}
        className="min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer"
        style={{
          backgroundColor: playing ? 'var(--sw-error)' : 'var(--sw-tech-nav)',
          color: '#FFFFFF',
          borderColor: 'transparent',
        }}
      >
        {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        <span>{playing ? '暂停' : '播放'}</span>
      </button>
      <button
        type="button"
        onClick={onStep}
        className="min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer"
        style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}
      >
        <SkipForward className="w-3.5 h-3.5" />
        <span>单步</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer"
        style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>重置</span>
      </button>
      <div className="flex items-center gap-1 ml-1" aria-label="实验进度节点">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelectIndex?.(i)}
            aria-label={`跳转至第 ${i + 1} 步`}
            className="h-2.5 rounded-full cursor-pointer transition-all"
            style={{
              width: i === current ? '22px' : '10px',
              backgroundColor: i <= current ? '#397D76' : 'var(--sw-tech-border)',
            }}
          />
        ))}
      </div>
    </div>
  );
};

/* 14. MotionSettings: Three-mode accessible motion controller */
export const MotionSettings: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  const { settings, setMotionLevel } = useAppStore();
  const sysReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    []
  );

  const options: Array<{ id: MotionLevel; label: string; desc: string }> = [
    {
      id: 'standard',
      label: '标准模式',
      desc: '启用温和页面过渡、按键操作反馈与用户主动触发的技术演示动效。',
    },
    {
      id: 'low',
      label: '低动态模式（学生推荐）',
      desc: '减少波纹扩散、缩放与数据流动画，仅保留清晰的透明度与状态变化。',
    },
    {
      id: 'static',
      label: '静态模式',
      desc: '关闭所有非必要动画，AI 状态以文字、图标与静态流程稳定呈现。',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold inline-flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" style={{ color: 'var(--sw-primary)' }} />
          <span>动态效果等级</span>
        </span>
        <span className="text-xs font-mono" style={{ color: 'var(--sw-text-secondary)' }}>
          系统减弱动态偏好：{sysReduced ? '已开启 (reduce)' : '标准'}
        </span>
      </div>

      <div className={`grid ${compact ? 'grid-cols-3 gap-2' : 'grid-cols-1 sm:grid-cols-3 gap-3'}`}>
        {options.map((opt) => {
          const active = settings.motionLevel === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMotionLevel(opt.id, true)}
              className="p-3.5 rounded-[12px] border text-left cursor-pointer space-y-1 transition-colors"
              style={{
                backgroundColor: active ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                borderColor: active ? 'var(--sw-primary)' : 'var(--sw-border)',
                borderWidth: active ? '2px' : '1px',
              }}
            >
              <p className="text-sm font-bold flex items-center justify-between">
                <span>{opt.label}</span>
                {active && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--sw-success)' }} />}
              </p>
              {!compact && (
                <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                  {opt.desc}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* 15. SpotlightCard: Pointer-tracked radial sheen & crisp tactile border (motion-gated) */
export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  techTone?: boolean;
  liftOnHover?: boolean;
}> = ({ children, className = '', style, techTone = false, liftOnHover = true }) => {
  const { isStandard } = useEffectiveMotion();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isStandard) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--sw-spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--sw-spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`${techTone ? 'sw-tech-card' : 'sw-card'} sw-spotlight-card ${
        isStandard && liftOnHover ? 'transition-transform duration-200 hover:-translate-y-0.5' : ''
      } ${className}`}
      style={style}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/* 16. SegmentedGlideTabs: Frosted segmented switcher with silky layoutId sliding indicator */
export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

export function SegmentedGlideTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId,
  ariaLabel,
  roleType = 'tablist',
  techTone = false,
  className = '',
}: {
  items: Array<SegmentedTabItem<T>>;
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  ariaLabel: string;
  roleType?: 'tablist' | 'radiogroup';
  techTone?: boolean;
  className?: string;
}) {
  const { isStatic, durationFast } = useEffectiveMotion();
  const itemRole = roleType === 'radiogroup' ? 'radio' : 'tab';

  return (
    <div
      role={roleType}
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-[14px] border ${className}`}
      style={{
        backgroundColor: techTone ? 'var(--sw-bg)' : 'var(--sw-surface-muted)',
        borderColor: techTone ? 'var(--sw-tech-border)' : 'var(--sw-border)',
      }}
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role={itemRole}
            aria-checked={itemRole === 'radio' ? active : undefined}
            aria-selected={itemRole === 'tab' ? active : undefined}
            onClick={() => onChange(item.id)}
            className="relative min-h-[42px] px-3.5 py-2 rounded-[10px] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors duration-150"
            style={{
              color: active ? '#FFFFFF' : 'var(--sw-text-secondary)',
            }}
          >
            {active && (
              <motion.span
                layoutId={isStatic ? undefined : layoutId}
                transition={{ duration: durationFast, ease: MOTION_EASING }}
                aria-hidden="true"
                className="absolute inset-0 rounded-[10px] shadow-sm"
                style={{
                  backgroundColor: techTone ? 'var(--sw-tech-nav)' : 'var(--sw-primary)',
                }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon}
              <span>{item.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* 17. EditorialReveal: Masked vertical line/block entrance with MOTION_EASING */
export const EditorialReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
  revealKey?: string | number;
}> = ({ children, delay = 0, className = '', revealKey }) => {
  const { isStatic, isStandard, durationNormal } = useEffectiveMotion();

  if (isStatic) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        key={revealKey}
        initial={isStandard ? { opacity: 0, y: 14 } : { opacity: 0.35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: durationNormal, delay, ease: MOTION_EASING }}
      >
        {children}
      </motion.div>
    </div>
  );
};

/* 18. AmbientArchitecturalField: Calm architectural grid + organic contour lines (never neon/flashing) */
export const AmbientArchitecturalField: React.FC<{
  variant?: 'warm' | 'tech';
  className?: string;
}> = ({ variant = 'warm', className = '' }) => {
  const { isStandard } = useEffectiveMotion();
  const strokePrimary = variant === 'tech' ? '#4F7FA8' : '#397D76';
  const strokeWarm = '#E8B36C';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden sw-arch-grid ${className}`}
    >
      <svg
        viewBox="0 0 1200 420"
        preserveAspectRatio="none"
        className="w-full h-full opacity-55"
      >
        <defs>
          <radialGradient id={`sw-amb-${variant}`} cx="78%" cy="24%" r="55%">
            <stop offset="0%" stopColor={strokeWarm} stopOpacity="0.16" />
            <stop offset="55%" stopColor={strokePrimary} stopOpacity="0.06" />
            <stop offset="100%" stopColor={strokePrimary} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="420" fill={`url(#sw-amb-${variant})`} />
        <motion.path
          d="M -40 310 C 260 220, 580 350, 1240 160"
          fill="none"
          stroke={strokePrimary}
          strokeWidth="1.25"
          strokeOpacity="0.24"
          initial={false}
          animate={
            isStandard
              ? { strokeOpacity: [0.18, 0.32, 0.18] }
              : { strokeOpacity: 0.2 }
          }
          transition={
            isStandard
              ? { duration: 7, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        />
        <motion.path
          d="M -40 360 C 320 290, 740 390, 1240 230"
          fill="none"
          stroke={strokeWarm}
          strokeWidth="1"
          strokeOpacity="0.22"
          initial={false}
          animate={
            isStandard
              ? { strokeOpacity: [0.16, 0.28, 0.16] }
              : { strokeOpacity: 0.18 }
          }
          transition={
            isStandard
              ? { duration: 9, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        />
      </svg>
    </div>
  );
};

/* 19. KineticShowcaseStrip: Meez-inspired horizontal miniature preview reel (pauses on hover, static in low/static) */
export interface ShowcasePreviewCard {
  id: string;
  tag: string;
  title: string;
  metric: string;
  visual: React.ReactNode;
  onSelect?: () => void;
}

export const KineticShowcaseStrip: React.FC<{
  items: ShowcasePreviewCard[];
  ariaLabel?: string;
}> = ({ items, ariaLabel = '核心技术能力实时预览廊道' }) => {
  const { isStandard } = useEffectiveMotion();
  const renderItems = isStandard ? [...items, ...items] : items;

  return (
    <div
      aria-label={ariaLabel}
      className="sw-kinetic-viewport relative overflow-hidden py-1"
      style={{
        maskImage: isStandard
          ? 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)'
          : undefined,
        WebkitMaskImage: isStandard
          ? 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)'
          : undefined,
      }}
    >
      <div
        className={
          isStandard
            ? 'sw-kinetic-track gap-3.5'
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'
        }
      >
        {renderItems.map((item, idx) => {
          const isDuplicate = isStandard && idx >= items.length;
          return (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              aria-hidden={isDuplicate || undefined}
              tabIndex={isDuplicate ? -1 : 0}
              onClick={item.onSelect}
              className={`${isStandard ? 'w-[272px] shrink-0' : 'w-full'} text-left cursor-pointer group`}
            >
              <SpotlightCard className="p-3.5 h-full" liftOnHover={isStandard}>
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium whitespace-nowrap" style={{ color: 'var(--sw-text-secondary)' }}>
                  <span className="truncate">{item.tag}</span>
                  <span className="font-mono font-bold shrink-0" style={{ color: 'var(--sw-primary)' }}>
                    {item.metric}
                  </span>
                </div>
                <p className="text-sm font-bold mt-1 truncate" style={{ color: 'var(--sw-text)' }}>
                  {item.title}
                </p>
                <div
                  className="mt-2.5 rounded-[10px] border p-2 overflow-hidden"
                  style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
                >
                  {item.visual}
                </div>
              </SpotlightCard>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export { AnimatePresence };

