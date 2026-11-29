import React, { useEffect, useRef, useState } from 'react';
import { useEffectiveMotion } from './MotionPrimitives';

type WingStageId = 'perceive' | 'model' | 'recognize' | 'express';

interface WingStage {
  id: WingStageId;
  label: string;
  desc: string;
  focusNorm: { x: number; y: number };
}

const WING_STAGES: WingStage[] = [
  { id: 'perceive', label: '感知', desc: '多通道时空坐标与声学采集', focusNorm: { x: 0.2, y: 0.68 } },
  { id: 'model', label: '建模', desc: '个体运动分布与防抖阈值拟合', focusNorm: { x: 0.42, y: 0.46 } },
  { id: 'recognize', label: '识别', desc: '高斯空间先验与意图候选推理', focusNorm: { x: 0.64, y: 0.36 } },
  { id: 'express', label: '表达', desc: '用户自主确认与无障碍输出', focusNorm: { x: 0.82, y: 0.24 } },
];

interface NetworkNode {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  group: 'wing' | 'arc' | 'ambient';
  stageIdx: number;
}

const WING_BACKBONE: Array<{ x: number; y: number; r: number; group: NetworkNode['group']; stageIdx: number }> = [
  // Primary sweeping upper wing curve
  { x: 0.14, y: 0.76, r: 3.4, group: 'wing', stageIdx: 0 },
  { x: 0.20, y: 0.64, r: 4.5, group: 'wing', stageIdx: 0 },
  { x: 0.28, y: 0.50, r: 3.8, group: 'wing', stageIdx: 0 },
  { x: 0.38, y: 0.38, r: 4.2, group: 'wing', stageIdx: 1 },
  { x: 0.51, y: 0.30, r: 4.6, group: 'wing', stageIdx: 1 },
  { x: 0.66, y: 0.25, r: 4.2, group: 'wing', stageIdx: 2 },
  { x: 0.82, y: 0.22, r: 5.8, group: 'wing', stageIdx: 3 },
  // Inner wing fold returning toward core
  { x: 0.72, y: 0.38, r: 4.0, group: 'wing', stageIdx: 2 },
  { x: 0.59, y: 0.49, r: 4.4, group: 'wing', stageIdx: 2 },
  { x: 0.46, y: 0.57, r: 4.8, group: 'wing', stageIdx: 1 },
  { x: 0.33, y: 0.64, r: 5.0, group: 'wing', stageIdx: 0 },
  // Lower warm growth trajectory arc
  { x: 0.21, y: 0.80, r: 3.0, group: 'arc', stageIdx: 0 },
  { x: 0.36, y: 0.74, r: 3.4, group: 'arc', stageIdx: 1 },
  { x: 0.52, y: 0.64, r: 3.8, group: 'arc', stageIdx: 2 },
  { x: 0.67, y: 0.52, r: 3.8, group: 'arc', stageIdx: 2 },
  { x: 0.78, y: 0.41, r: 4.4, group: 'arc', stageIdx: 3 },
  // Subtle neural satellite nodes framing the wing
  { x: 0.16, y: 0.48, r: 2.3, group: 'ambient', stageIdx: 0 },
  { x: 0.27, y: 0.34, r: 2.5, group: 'ambient', stageIdx: 1 },
  { x: 0.43, y: 0.22, r: 2.4, group: 'ambient', stageIdx: 1 },
  { x: 0.60, y: 0.16, r: 2.5, group: 'ambient', stageIdx: 2 },
  { x: 0.76, y: 0.14, r: 2.4, group: 'ambient', stageIdx: 3 },
  { x: 0.88, y: 0.31, r: 2.6, group: 'ambient', stageIdx: 3 },
  { x: 0.84, y: 0.50, r: 2.3, group: 'ambient', stageIdx: 3 },
  { x: 0.65, y: 0.66, r: 2.4, group: 'ambient', stageIdx: 2 },
  { x: 0.48, y: 0.77, r: 2.3, group: 'ambient', stageIdx: 1 },
  { x: 0.30, y: 0.84, r: 2.2, group: 'ambient', stageIdx: 0 },
  { x: 0.52, y: 0.43, r: 3.2, group: 'wing', stageIdx: 1 },
  { x: 0.40, y: 0.49, r: 2.9, group: 'arc', stageIdx: 1 },
];

const BACKBONE_EDGES: Array<[number, number]> = [
  // Outer wing contour
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
  // Inner wing return
  [6, 7], [7, 8], [8, 9], [9, 10], [10, 0],
  // Warm growth arc
  [11, 12], [12, 13], [13, 14], [14, 15], [15, 6],
  // Cross neural bridges
  [1, 10], [2, 9], [3, 26], [26, 8], [4, 26], [5, 7],
  [9, 27], [27, 26], [27, 13], [8, 14], [7, 15],
  [10, 12], [0, 11],
  // Outer constellation spokes
  [16, 1], [16, 2], [17, 2], [17, 3], [18, 3], [18, 4],
  [19, 4], [19, 5], [20, 5], [20, 6], [21, 6], [21, 15],
  [22, 15], [22, 14], [23, 14], [23, 13], [24, 13], [24, 12],
  [25, 11], [25, 12],
];

export const InteractiveWingNetwork: React.FC<{
  skipAnimation?: boolean;
}> = ({ skipAnimation = false }) => {
  const { isStandard, isStatic } = useEffectiveMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const pulseRef = useRef<{ x: number; y: number; radius: number; alpha: number } | null>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(2);
  const activeStageRef = useRef<number>(2);
  activeStageRef.current = activeStageIdx;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes: NetworkNode[] = WING_BACKBONE.map((n, idx) => ({
      bx: n.x,
      by: n.y,
      x: n.x,
      y: n.y,
      vx: 0,
      vy: 0,
      r: n.r,
      phase: idx * 0.73,
      group: n.group,
      stageIdx: n.stageIdx,
    }));

    let rafId = 0;
    let width = 320;
    let height = 228;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, rect.width || 320);
      height = Math.max(180, rect.height || 228);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].x = nodes[i].bx * width;
        nodes[i].y = nodes[i].by * height;
      }
    };

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      const stageFocus = WING_STAGES[activeStageRef.current]?.focusNorm ?? { x: 0.64, y: 0.36 };
      const animateLive = !skipAnimation && !isStatic;
      const motionScale = isStandard ? 1 : 0.65;

      ctx.clearRect(0, 0, width, height);

      // Soft warm sunrise radial bloom behind apex
      const sunX = width * 0.72;
      const sunY = height * 0.28;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 72);
      sunGrad.addColorStop(0, 'rgba(232, 179, 108, 0.28)');
      sunGrad.addColorStop(0.65, 'rgba(57, 125, 118, 0.07)');
      sunGrad.addColorStop(1, 'rgba(57, 125, 118, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
      ctx.fill();

      // Update node positions with gentle breathing + magnetic pointer pull
      const ptr = pointerRef.current;
      const px = ptr.x;
      const py = ptr.y;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const amp = (node.group === 'ambient' ? 4.8 : 2.8) * motionScale;
        const driftX = animateLive ? Math.cos(t * 0.85 + node.phase) * amp : 0;
        const driftY = animateLive ? Math.sin(t * 0.95 + node.phase * 1.1) * amp : 0;
        const targetX = node.bx * width + driftX;
        const targetY = node.by * height + driftY;

        let pullX = 0;
        let pullY = 0;
        if (ptr.active && animateLive) {
          const dx = px - targetX;
          const dy = py - targetY;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            const force = ((110 - dist) / 110) * 12;
            pullX = (dx / dist) * force;
            pullY = (dy / dist) * force;
          }
        }

        node.x = node.x + (targetX + pullX - node.x) * (animateLive ? 0.16 : 1);
        node.y = node.y + (targetY + pullY - node.y) * (animateLive ? 0.16 : 1);
      }

      // Draw structural wing & neural network edges
      for (let e = 0; e < BACKBONE_EDGES.length; e++) {
        const [ia, ib] = BACKBONE_EDGES[e];
        const a = nodes[ia];
        const b = nodes[ib];
        const isWingEdge = a.group === 'wing' && b.group === 'wing';
        const isArcEdge = a.group === 'arc' || b.group === 'arc';
        const isHighlightedStage =
          a.stageIdx === activeStageRef.current || b.stageIdx === activeStageRef.current;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        if (isWingEdge) {
          ctx.strokeStyle = isHighlightedStage ? 'rgba(40, 100, 94, 0.9)' : 'rgba(57, 125, 118, 0.58)';
          ctx.lineWidth = isHighlightedStage ? 2.4 : 1.85;
        } else if (isArcEdge) {
          ctx.strokeStyle = isHighlightedStage ? 'rgba(216, 152, 68, 0.9)' : 'rgba(232, 179, 108, 0.64)';
          ctx.lineWidth = isHighlightedStage ? 2.1 : 1.5;
        } else {
          ctx.strokeStyle = 'rgba(79, 127, 168, 0.26)';
          ctx.lineWidth = 1;
        }
        ctx.stroke();

        // Traveling signal packet along key wing & arc connections
        if (animateLive && (isWingEdge || (isArcEdge && e % 2 === 0))) {
          const speed = isWingEdge ? 0.42 : 0.34;
          const prog = (t * speed + e * 0.19) % 1;
          const sx = a.x + (b.x - a.x) * prog;
          const sy = a.y + (b.y - a.y) * prog;
          ctx.fillStyle = isWingEdge ? 'rgba(232, 179, 108, 0.95)' : 'rgba(57, 125, 118, 0.92)';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw dynamic pointer proximity web lines (Meez-style node-pointer linkage)
      if (ptr.active) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const d = Math.hypot(px - n.x, py - n.y);
          if (d < 104) {
            const alpha = (1 - d / 104) * 0.72;
            ctx.strokeStyle = `rgba(57, 125, 118, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
        // Subtle pointer probe ring
        ctx.strokeStyle = 'rgba(232, 179, 108, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(57, 125, 118, 0.95)';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (animateLive) {
        // Gentle focus ring on currently highlighted stage node
        const fx = stageFocus.x * width;
        const fy = stageFocus.y * height;
        const ringR = 11 + Math.sin(t * 2.1) * 2.5;
        ctx.strokeStyle = 'rgba(57, 125, 118, 0.32)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(fx, fy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Click-triggered calm signal ripple wave
      if (pulseRef.current && animateLive) {
        const p = pulseRef.current;
        p.radius += 2.6;
        p.alpha *= 0.94;
        if (p.alpha > 0.03) {
          ctx.strokeStyle = `rgba(232, 179, 108, ${p.alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          pulseRef.current = null;
        }
      }

      // Draw all nodes on top with crisp halos
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const isStageHit = n.stageIdx === activeStageRef.current;
        const distPtr = ptr.active ? Math.hypot(px - n.x, py - n.y) : 999;
        const nearPtr = distPtr < 85;

        if (isStageHit || nearPtr) {
          ctx.fillStyle = nearPtr ? 'rgba(232, 179, 108, 0.34)' : 'rgba(57, 125, 118, 0.18)';
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle =
          n.group === 'arc'
            ? '#D9943B'
            : n.group === 'ambient'
              ? isStageHit
                ? '#397D76'
                : '#648AA8'
              : isStageHit
                ? '#28645E'
                : '#397D76';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + (nearPtr ? 1.1 : 0), 0, Math.PI * 2);
        ctx.fill();

        if (n.group !== 'ambient') {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(n.x, n.y, Math.max(1.1, n.r * 0.36), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (animateLive) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    syncCanvasSize();
    drawFrame(performance.now());

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          syncCanvasSize();
          if (skipAnimation || isStatic) {
            drawFrame(performance.now());
          }
        })
      : null;
    ro?.observe(canvas);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [isStandard, isStatic, skipAnimation]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = { x, y, active: true };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pulseRef.current = { x, y, radius: 6, alpha: 0.78 };
    const nx = x / Math.max(1, rect.width);
    let nearest = 0;
    let best = 999;
    WING_STAGES.forEach((st, idx) => {
      const d = Math.abs(nx - st.focusNorm.x);
      if (d < best) {
        best = d;
        nearest = idx;
      }
    });
    setActiveStageIdx(nearest);
  };

  const activeStage = WING_STAGES[activeStageIdx];

  return (
    <div
      className="w-full max-w-[330px] rounded-[24px] border p-3.5 shadow-sm flex flex-col gap-2.5"
      style={{
        backgroundColor: 'var(--sw-surface)',
        borderColor: 'var(--sw-border)',
      }}
    >
      <div className="flex items-center justify-between text-[11px] font-medium px-1" style={{ color: 'var(--sw-text-secondary)' }}>
        <span className="font-semibold" style={{ color: 'var(--sw-primary-hover)' }}>
          动态意图轨迹网络
        </span>
        <span className="font-mono">
          {!isStatic && !skipAnimation ? '移动指针或点击连线' : '静态视图'}
        </span>
      </div>

      <div
        className="relative rounded-[16px] border overflow-hidden"
        style={{
          backgroundColor: 'var(--sw-bg)',
          borderColor: 'var(--sw-border)',
        }}
      >
        <canvas
          ref={canvasRef}
          data-testid="wing-network-canvas"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          onClick={handleCanvasClick}
          aria-label="春和有翼动态神经轨迹与交互节点画布，支持指针悬停连接与点击切换阶段"
          className="w-full h-[204px] block cursor-crosshair"
        />
      </div>

      {/* Interactive Stage Selector Bar */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-[12px] border" style={{ backgroundColor: 'var(--sw-bg)', borderColor: 'var(--sw-border)' }}>
          {WING_STAGES.map((st, idx) => {
            const active = idx === activeStageIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setActiveStageIdx(idx);
                  const c = canvasRef.current;
                  if (c) {
                    pulseRef.current = {
                      x: st.focusNorm.x * c.clientWidth,
                      y: st.focusNorm.y * c.clientHeight,
                      radius: 6,
                      alpha: 0.72,
                    };
                  }
                }}
                aria-pressed={active}
                className="min-h-[34px] rounded-[8px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--sw-primary)' : 'transparent',
                  color: active ? '#FFFFFF' : 'var(--sw-text-secondary)',
                }}
              >
                {st.label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] px-1 truncate" style={{ color: 'var(--sw-text-secondary)' }}>
          <span className="font-bold" style={{ color: 'var(--sw-primary-hover)' }}>{activeStage.label}：</span>
          {activeStage.desc}
        </p>
      </div>
    </div>
  );
};
