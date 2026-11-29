import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Eye, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  KEYBOARD_CANVAS_HEIGHT,
  KEYBOARD_CANVAS_WIDTH,
  STANDARD_KEY_LAYOUT,
  runBatchComparison,
} from '../../engine/touchIntent';
import { DEMO_TOUCH_SCENARIOS } from '../../services/mockData';
import { RawTouchEvent } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { DemoNoticeBar, TouchButton } from '../../components/common/DesignSystemPrimitives';
import { AnimatedMetric } from '../../components/motion/MotionPrimitives';

export const ComparisonExperimentPage: React.FC = () => {
  const { settings } = useAppStore();
  const [scenarioId, setScenarioId] = useState(DEMO_TOUCH_SCENARIOS[0].id);
  const [customEvents, setCustomEvents] = useState<RawTouchEvent[]>([]);
  const [visibleCount, setVisibleCount] = useState(DEMO_TOUCH_SCENARIOS[0].events.length);
  const [playing, setPlaying] = useState(false);
  const [showInspector, setShowInspector] = useState(false);

  const scenario = DEMO_TOUCH_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_TOUCH_SCENARIOS[0];
  const allEvents = useMemo(() => [...scenario.events, ...customEvents], [scenario, customEvents]);
  const activeSlice = useMemo(() => allEvents.slice(0, visibleCount), [allEvents, visibleCount]);

  const { steps, summary } = useMemo(
    () => runBatchComparison(activeSlice, settings),
    [activeSlice, settings]
  );

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setVisibleCount((c) => {
        if (c < allEvents.length) return c + 1;
        setPlaying(false);
        return c;
      });
    }, 650);
    return () => window.clearInterval(id);
  }, [playing, allEvents.length]);

  const handleInjectClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * KEYBOARD_CANVAS_WIDTH);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * KEYBOARD_CANVAS_HEIGHT);
    const prev = allEvents[allEvents.length - 1];
    const newEv: RawTouchEvent = {
      id: `cmp-${Date.now()}`,
      timestampMs: (prev?.timestampMs ?? 1000) + 450,
      x,
      y,
      dwellMs: 180,
      deltaFromPrevMs: 450,
      source: 'pointer',
    };
    setCustomEvents((list) => [...list, newEv]);
    setVisibleCount((c) => c + 1);
  };

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar
          sourceLabel="实时对照实验：左右两侧接收完全相同的原始输入事件流，分别通过传统固定网格判断与 SpringWing AI 规则/高斯意图引擎处理（DEMO 模拟样本，支持点击左侧键盘实时注入测试）。"
          formulaNote="有效输入率 = 准确匹配期望字符数 / 期望输入字符总数"
        />

        {/* Experiment Controls */}
        <section className="sw-tech-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {DEMO_TOUCH_SCENARIOS.map((sc) => (
              <TouchButton
                key={sc.id}
                size="compact"
                variant={scenarioId === sc.id ? 'tech' : 'secondary'}
                onClick={() => {
                  setScenarioId(sc.id);
                  setCustomEvents([]);
                  setVisibleCount(sc.events.length);
                  setPlaying(false);
                }}
              >
                {sc.name.split('（')[0]}
              </TouchButton>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TouchButton
              size="compact"
              variant="primary"
              onClick={() => {
                setVisibleCount(1);
                setPlaying(true);
              }}
              icon={playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            >
              {playing ? '回放中' : '从头逐步回放'}
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={() => setVisibleCount((c) => Math.min(allEvents.length, c + 1))}
              icon={<SkipForward className="w-4 h-4" />}
            >
              单步执行
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={() => {
                setPlaying(false);
                setCustomEvents([]);
                setVisibleCount(scenario.events.length);
              }}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              重置样本
            </TouchButton>
            <TouchButton
              size="compact"
              variant={showInspector ? 'tech' : 'secondary'}
              onClick={() => setShowInspector((v) => !v)}
              icon={<Eye className="w-4 h-4" />}
            >
              {showInspector ? '收起处理过程' : '查看处理过程'}
            </TouchButton>
          </div>
        </section>

        {/* Split-Screen Real-Time Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
          {/* Left: Traditional Fixed Input Scheme (5 cols) */}
          <section className="lg:col-span-5 sw-tech-card p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">传统固定输入方案</h2>
                <span className="text-xs font-semibold" style={{ color: 'var(--sw-error)' }}>
                  无偏移补偿 · 无震颤防抖
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                仅当原始坐标严格落入物理按键框内才识别，未命中直接丢弃，重复回弹全部直接上屏。
              </p>
            </div>

            <div className="rounded-[12px] border p-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <svg
                viewBox={`0 0 ${KEYBOARD_CANVAS_WIDTH} ${KEYBOARD_CANVAS_HEIGHT}`}
                onClick={handleInjectClick}
                className="w-full h-auto cursor-crosshair"
              >
                {STANDARD_KEY_LAYOUT.map((k) => {
                  const hit = steps.some((s) => s.traditionalKey === k.key);
                  return (
                    <g key={k.key}>
                      <rect
                        x={k.cx - k.width / 2}
                        y={k.cy - k.height / 2}
                        width={k.width}
                        height={k.height}
                        rx={7}
                        fill={hit ? 'rgba(184, 61, 61, 0.14)' : 'var(--sw-surface)'}
                        stroke="var(--sw-tech-border)"
                      />
                      <text x={k.cx} y={k.cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--sw-text)">
                        {k.label}
                      </text>
                    </g>
                  );
                })}
                {steps.map((s) => (
                  <circle
                    key={s.event.id}
                    cx={s.event.x}
                    cy={s.event.y}
                    r={6}
                    fill={s.traditionalKey ? '#4F7FA8' : '#B83D3D'}
                  />
                ))}
              </svg>
            </div>

            <div className="p-4 rounded-[12px] border space-y-1.5" style={{ borderColor: 'var(--sw-error)', backgroundColor: 'var(--sw-bg)' }}>
              <span className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                传统方案实际输出文本：
              </span>
              <p className="text-2xl font-mono font-bold tracking-wider">
                {summary.traditionalOutput}
              </p>
            </div>
          </section>

          {/* Center Processing Pipeline (1 col) */}
          <div className="lg:col-span-1 flex flex-row lg:flex-col items-center justify-center gap-2 py-2">
            <ArrowRight className="w-6 h-6 rotate-90 lg:rotate-0" style={{ color: 'var(--sw-primary)' }} />
            <div className="text-center text-xs font-bold px-2 py-2 rounded-lg border" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}>
              同源事件流
              <div className="font-mono text-[11px] font-normal mt-1">
                防抖 {settings.debounceMs}ms
                <br />
                补偿 +{settings.compensationRadiusPx}px
              </div>
            </div>
            <ArrowRight className="w-6 h-6 rotate-90 lg:rotate-0" style={{ color: 'var(--sw-primary)' }} />
          </div>

          {/* Right: AI Personalized Adaptive Input Scheme (5 cols) */}
          <section className="lg:col-span-5 sw-tech-card p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold" style={{ color: 'var(--sw-primary)' }}>
                  AI 个体化自适应输入方案
                </h2>
                <span className="text-xs font-semibold" style={{ color: 'var(--sw-success)' }}>
                  意图识别 + 防抖 + 候选确认
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                结合时空特征过滤震颤回弹与短暂擦碰，对边界偏移计算高斯置信度，必要时弹出候选确认。
              </p>
            </div>

            <div className="rounded-[12px] border p-2" style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-bg)' }}>
              <svg viewBox={`0 0 ${KEYBOARD_CANVAS_WIDTH} ${KEYBOARD_CANVAS_HEIGHT}`} className="w-full h-auto">
                {STANDARD_KEY_LAYOUT.map((k) => {
                  const matched = steps.some((s) => s.aiResult.compensatedKey === k.key);
                  return (
                    <g key={k.key}>
                      <rect
                        x={k.cx - k.width / 2}
                        y={k.cy - k.height / 2}
                        width={k.width}
                        height={k.height}
                        rx={7}
                        fill={matched ? 'rgba(57, 125, 118, 0.22)' : 'var(--sw-surface)'}
                        stroke={matched ? '#397D76' : 'var(--sw-tech-border)'}
                      />
                      <text x={k.cx} y={k.cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--sw-text)">
                        {k.label}
                      </text>
                    </g>
                  );
                })}
                {steps.map((s) => (
                  <g key={s.event.id}>
                    {s.aiResult.compensatedPos && (
                      <line
                        x1={s.event.x}
                        y1={s.event.y}
                        x2={s.aiResult.compensatedPos.x}
                        y2={s.aiResult.compensatedPos.y}
                        stroke="#397D76"
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      cx={s.event.x}
                      cy={s.event.y}
                      r={6}
                      fill={s.aiResult.compensatedKey ? '#27845E' : '#E8B36C'}
                    />
                  </g>
                ))}
              </svg>
            </div>

            <div className="p-4 rounded-[12px] border space-y-1.5" style={{ borderColor: 'var(--sw-success)', backgroundColor: 'var(--sw-surface-soft)' }}>
              <span className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                AI 方案实际输出文本：
              </span>
              <p className="text-2xl font-mono font-bold tracking-wider" style={{ color: 'var(--sw-primary-hover)' }}>
                {summary.aiOutput}
              </p>
            </div>
          </section>
        </div>

        {/* Bottom Real-Time Metric Comparison Strip */}
        <section aria-label="实时指标对比" className="sw-tech-card p-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>原始事件数</span>
            <p className="text-lg font-bold mt-1"><AnimatedMetric value={summary.rawEventCount} /></p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>传统误触/漏击</span>
            <p className="text-lg font-bold mt-1" style={{ color: 'var(--sw-error)' }}>
              <AnimatedMetric value={summary.traditionalMisTouchCount} />
            </p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>AI过滤回弹/擦碰</span>
            <p className="text-lg font-bold mt-1" style={{ color: 'var(--sw-primary)' }}>
              <AnimatedMetric value={summary.aiFilteredCount} />
            </p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>AI位置偏移补偿</span>
            <p className="text-lg font-bold mt-1" style={{ color: 'var(--sw-primary)' }}>
              <AnimatedMetric value={summary.aiCompensatedCount} />
            </p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>传统有效输入率</span>
            <p className="text-lg font-bold mt-1"><AnimatedMetric value={summary.traditionalValidRate} suffix="%" /></p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>AI有效输入率</span>
            <p className="text-lg font-bold mt-1" style={{ color: 'var(--sw-success)' }}>
              <AnimatedMetric value={summary.aiValidRate} suffix="%" />
            </p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
            <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>平均推理耗时</span>
            <p className="text-lg font-bold mt-1"><AnimatedMetric value={summary.avgLatencyMs} decimals={1} suffix=" ms" /></p>
          </div>
        </section>

        {/* Optional Frame-by-Frame Inspector (honest inclusion of uncertain / filtered steps) */}
        {showInspector && (
          <section className="sw-tech-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">逐帧处理过程明细（含边界不确定与待确认样本）</h3>
              <span className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                当前已回放 {steps.length} / {allEvents.length} 帧
              </span>
            </div>
            <div className="overflow-x-auto max-h-[260px]">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                    <th className="py-2 px-2">帧#</th>
                    <th className="py-2 px-2">物理坐标</th>
                    <th className="py-2 px-2">传统判定</th>
                    <th className="py-2 px-2">AI 判定与状态</th>
                    <th className="py-2 px-2 font-sans">决策依据</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--sw-tech-border)' }}>
                  {steps.map((st, idx) => (
                    <tr key={st.event.id}>
                      <td className="py-2 px-2">#{idx + 1}</td>
                      <td className="py-2 px-2">({st.event.x}, {st.event.y}) · {st.event.dwellMs}ms</td>
                      <td className="py-2 px-2" style={{ color: st.traditionalKey ? 'inherit' : 'var(--sw-error)' }}>
                        {st.traditionalKey ?? '漏击丢弃'}
                      </td>
                      <td className="py-2 px-2" style={{ color: st.aiResult.requiresUserConfirm ? 'var(--sw-warning)' : 'var(--sw-primary)' }}>
                        {st.aiResult.compensatedKey ?? (st.aiResult.requiresUserConfirm ? '边界待确认' : '防抖/误触过滤')}
                      </td>
                      <td className="py-2 px-2 font-sans" style={{ color: 'var(--sw-text-secondary)' }}>
                        {st.aiResult.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
};
