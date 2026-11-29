import React, { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';

export interface TouchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'soft' | 'outline' | 'danger' | 'tech';
  size?: 'standard' | 'large' | 'compact';
  loading?: boolean;
  selected?: boolean;
  icon?: React.ReactNode;
}

export const TouchButton: React.FC<TouchButtonProps> = ({
  variant = 'primary',
  size = 'standard',
  loading = false,
  selected = false,
  icon,
  children,
  className = '',
  disabled,
  style,
  ...rest
}) => {
  const isDisabled = disabled || loading;

  const sizeClass =
    size === 'large'
      ? 'min-h-[68px] px-6 py-3.5 text-lg font-semibold rounded-[14px]'
      : size === 'compact'
        ? 'min-h-[42px] px-4 py-2 text-sm font-medium rounded-[10px]'
        : 'min-h-[var(--sw-btn-size)] px-5 py-3 text-base font-semibold rounded-[12px]';

  const variantStyle: React.CSSProperties = (() => {
    if (isDisabled) {
      return {
        backgroundColor: 'var(--sw-surface-muted)',
        color: 'var(--sw-disabled)',
        border: '1px solid var(--sw-border)',
        cursor: 'not-allowed',
      };
    }
    if (selected) {
      return {
        backgroundColor: 'var(--sw-primary)',
        color: 'var(--sw-primary-text)',
        border: '2px solid var(--sw-accent)',
        boxShadow: '0 0 0 3px rgba(232, 179, 108, 0.25)',
      };
    }
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: 'var(--sw-primary)',
          color: 'var(--sw-primary-text)',
          border: '1px solid var(--sw-primary)',
        };
      case 'tech':
        return {
          backgroundColor: 'var(--sw-tech-nav)',
          color: '#FFFFFF',
          border: '1px solid var(--sw-tech-nav)',
        };
      case 'soft':
        return {
          backgroundColor: 'var(--sw-surface-soft)',
          color: 'var(--sw-text)',
          border: '1px solid var(--sw-border)',
        };
      case 'secondary':
        return {
          backgroundColor: 'var(--sw-surface)',
          color: 'var(--sw-text)',
          border: '1.5px solid var(--sw-border)',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: 'var(--sw-primary)',
          border: '1.5px solid var(--sw-primary)',
        };
      case 'danger':
        return {
          backgroundColor: 'var(--sw-error)',
          color: '#FFFFFF',
          border: '1px solid var(--sw-error)',
        };
    }
  })();

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-pressed={selected || undefined}
      aria-busy={loading || undefined}
      style={{ ...variantStyle, ...style }}
      className={`inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.98] hover:opacity-95 cursor-pointer select-none ${sizeClass} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
};

interface LongPressButtonProps {
  label: string;
  holdMs: number;
  onConfirm: () => void;
  icon?: React.ReactNode;
  variant?: 'primary' | 'danger';
  className?: string;
}

/**
 * Supports hold-to-confirm for tremor protection while also permitting
 * standard keyboard Enter/Space or accessible quick-confirm click fallback.
 */
export const LongPressButton: React.FC<LongPressButtonProps> = ({
  label,
  holdMs,
  onConfirm,
  icon,
  variant = 'primary',
  className = '',
}) => {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stopHold = () => {
    setHolding(false);
    setProgress(0);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };

  const startHold = () => {
    setHolding(true);
    startRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / holdMs) * 100);
      setProgress(pct);
      if (pct >= 100) {
        stopHold();
        onConfirm();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onConfirm();
        }
      }}
      style={{
        backgroundColor: variant === 'danger' ? 'var(--sw-error)' : 'var(--sw-primary)',
        color: '#FFFFFF',
      }}
      className={`relative overflow-hidden min-h-[64px] px-6 py-3 rounded-[14px] font-semibold text-base inline-flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer select-none ${className}`}
      aria-label={`${label}（长按 ${(holdMs / 1000).toFixed(1)} 秒或按回车确认）`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-black/20 transition-none"
        style={{ width: `${progress}%` }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {icon}
        <span>
          {holding
            ? `持续按住确认中 ${Math.round(progress)}%`
            : `${label}（长按 ${(holdMs / 1000).toFixed(1)}s）`}
        </span>
      </span>
    </button>
  );
};

interface StatusNoticeProps {
  tone: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const StatusNotice: React.FC<StatusNoticeProps> = ({
  tone,
  title,
  message,
  actionLabel,
  onAction,
}) => {
  const toneConfig = {
    success: { color: 'var(--sw-success)', icon: <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />, prefix: '正常 / 已完成' },
    warning: { color: 'var(--sw-warning)', icon: <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />, prefix: '注意' },
    error: { color: 'var(--sw-error)', icon: <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />, prefix: '提示异常' },
    info: { color: 'var(--sw-info)', icon: <Info className="w-5 h-5 shrink-0" aria-hidden="true" />, prefix: '系统提示' },
  }[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="sw-card p-4 flex flex-wrap items-center justify-between gap-3"
      style={{ borderColor: toneConfig.color }}
    >
      <div className="flex items-start gap-3">
        <span style={{ color: toneConfig.color }} className="mt-0.5">
          {toneConfig.icon}
        </span>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--sw-text)' }}>
            {toneConfig.prefix} · {title}
          </p>
          <p className="text-sm mt-0.5" style={{ color: 'var(--sw-text-secondary)' }}>
            {message}
          </p>
        </div>
      </div>
      {actionLabel && onAction && (
        <TouchButton variant="secondary" size="compact" onClick={onAction} icon={<RefreshCw className="w-4 h-4" />}>
          {actionLabel}
        </TouchButton>
      )}
    </div>
  );
};

interface KaTeXFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const KaTeXFormula: React.FC<KaTeXFormulaProps> = ({
  latex,
  displayMode = false,
  className = '',
}) => {
  const renderedHtml = useMemo(() => {
    try {
      return katex.renderToString(latex || 'x', {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!renderedHtml) {
    return (
      <code className={`font-mono text-base ${className}`} aria-label={`公式 ${latex}`}>
        {latex}
      </code>
    );
  }

  return (
    <span
      className={`inline-block align-middle ${className}`}
      aria-label={`数学公式 ${latex}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};

export const DemoNoticeBar: React.FC<{
  sourceLabel?: string;
  formulaNote?: string;
}> = ({
  sourceLabel = '当前展示数据为结构化 DEMO 模拟样本，仅用于功能验证与科研可视化展示，不代表真实临床统计结论。',
  formulaNote,
}) => (
  <div
    className="rounded-[12px] px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 border"
    style={{
      backgroundColor: 'var(--sw-surface-soft)',
      borderColor: 'var(--sw-border)',
      color: 'var(--sw-text-secondary)',
    }}
  >
    <span className="inline-flex items-center gap-2 font-medium">
      <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--sw-info)' }} aria-hidden="true" />
      <span>[DEMO 模拟模式] {sourceLabel}</span>
    </span>
    {formulaNote && <span className="font-mono">{formulaNote}</span>}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="sw-card p-8 text-center flex flex-col items-center justify-center gap-3">
    <p className="text-lg font-semibold" style={{ color: 'var(--sw-text)' }}>
      {title}
    </p>
    <p className="text-sm max-w-md" style={{ color: 'var(--sw-text-secondary)' }}>
      {description}
    </p>
    {actionLabel && onAction && (
      <TouchButton variant="primary" size="compact" onClick={onAction}>
        {actionLabel}
      </TouchButton>
    )}
  </div>
);
