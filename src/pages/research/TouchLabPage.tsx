import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import {
  KEYBOARD_CANVAS_HEIGHT,
  KEYBOARD_CANVAS_WIDTH,
  STANDARD_KEY_LAYOUT,
  predictTouchIntent,
} from '../../engine/touchIntent';
import { DEMO_TOUCH_SCENARIOS } from '../../services/mockData';
import { RawTouchEvent, TouchIntentResult } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { DemoNoticeBar, TouchButton } from '../../components/common/DesignSystemPrimitives';
import {
  AlgorithmNode,
  AnimatedMetric,
  DataFlowPath,
  ProbabilityBar,
  TouchTrajectory,
} from '../../components/motion/MotionPrimitives';

const PIPELINE_STAGES = [
  { id: 1, title: '1. 原始触控事件采集', desc: '获取屏幕物理坐标 (X,Y)、按压持续时长 dwellMs 与前次间隔 Δt' },
  { id: 2, title: '2. 时空特征提取', desc: '构造位移向量 Δd、速度特征、相邻按键距离矩阵与高频连击特征' },
  { id: 3, title: '3. 个体运动特征匹配', desc: '载入匿名用户校准画像：有效按压阈值、防抖窗口、补偿半径' },
  { id: 4, title: '4. 输入意图分类', desc: '识别轻擦误碰、震颤重复触碰、边界偏移意图或稳定按压' },
  { id: 5, title: '5. 候选概率计算', desc: '基于高斯空间核与按压稳定加权计算 Top-3 按键后验概率' },
  { id: 6, title: '6. 动态补偿阈值判断', desc: '评估最高概率与次高概率差值，决定直接补偿或弹出候选确认' },
  { id: 7, title: '7. 用户确认机制', desc: '边界歧义时交由学生点击大尺寸候选键，避免系统擅自替用户猜字' },
  { id: 8, title: '8. 有效输入输出', desc: '向编辑器或答题框提交最终确认字符，记录事件溯源' },
  { id: 9, title: '9. 反馈参数闭环更新', desc: '结合用户确认或撤销反馈，微调个体半径与置信度阈值' },
];

type VizMode = 'scatter' | 'heatmap' | 'trajectory';
type ModelVariant = 'personalized_mlp_sim' | 'random_forest_sim' | 'bayesian_spatial_sim';

export const TouchLabPage: React.FC = () => {
  const { settings } = useAppStore();
  const [scenarioId, setScenarioId] = useState(DEMO_TOUCH_SCENARIOS[0].id);
  const [customEvents, setCustomEvents] = useState<RawTouchEvent[]>([]);
  const [vizMode, setVizMode] = useState<VizMode>('trajectory');
  const [modelVariant, setModelVariant] = useState<ModelVariant>('personalized_mlp_sim');
  const [stepIdx, setStepIdx] = useState(0);
  const [activeStage, setActiveStage] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [reduceAnim, setReduceAnim] = useState(settings.reduceMotion);
  const [confirmHistory, setConfirmHistory] = useState<Record<string, 'confirmed' | 'rejected'>>({});

  const baseEvents = useMemo(() => {
    const found = DEMO_TOUCH_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_TOUCH_SCENARIOS[0];
    return [...found.events, ...customEvents];
  }, [scenarioId, customEvents]);

  // Run engine over events sequentially
  const processed = useMemo(() => {
    let lastKey: string | null = null;
    return baseEvents.map((ev) => {
      const res = predictTouchIntent(ev, settings, lastKey, modelVariant);
      if (res.compensatedKey && res.classification !== 'debounced_repeat' && res.classification !== 'short_accidental_tap') {
        lastKey = res.compensatedKey;
      }
      return { event: ev, result: res };
    });
  }, [baseEvents, settings, modelVariant]);

  const currentIdx = Math.min(stepIdx, Math.max(0, processed.length - 1));
  const currentPair = processed[currentIdx];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveStage((st) => {
        if (st < 9) return st + 1;
        setStepIdx((idx) => (idx + 1 < processed.length ? idx + 1 : 0));
        return 1;
      });
    }, reduceAnim ? 900 : 480);
    return () => window.clearInterval(timer);
  }, [playing, processed.length, reduceAnim]);

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * KEYBOARD_CANVAS_WIDTH);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * KEYBOARD_CANVAS_HEIGHT);
    const prev = baseEvents[baseEvents.length - 1];
    const nextEv: RawTouchEvent = {
      id: `lab-${Date.now()}`,
      timestampMs: (prev?.timestampMs ?? 1000) + 520,
      x,
      y,
      dwellMs: 185,
      deltaFromPrevMs: 520,
      source: 'pointer',
    };
    setCustomEvents((prevList) => [...prevList, nextEv]);
    setStepIdx(baseEvents.length);
  };

  const handleExportEvents = () => {
    const payload = processed.map((p) => ({
      eventId: p.event.id,
      rawX: p.event.x,
      rawY: p.event.y,
      dwellMs: p.event.dwellMs,
      classification: p.result.classification,
      compensatedKey: p.result.compensatedKey,
      confidence: p.result.confidence,
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `touch-intent-lab-${scenarioId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const valid = processed.filter((p) => p.result.compensatedKey !== null).length;
    const filtered = processed.filter(
      (p) => p.result.classification === 'debounced_repeat' || p.result.classification === 'short_accidental_tap'
    ).length;
    const avgMs =
      processed.reduce((acc, p) => acc + p.result.inferenceLatencyMs, 0) / Math.max(1, processed.length);
    const confirmCnt = Object.values(confirmHistory).filter((v) => v === 'confirmed').length;
    return {
      rawCount: processed.length,
      validCount: valid,
      filteredCount: filtered,
      avgMs: avgMs.toFixed(1),
      confirmCnt,
    };
  }, [processed, confirmHistory]);

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar
          sourceLabel="AI触控意图识别实验室 · 展示原始触控坐标到个体化意图补偿的完整可解释推理链路（内置DEMO样本，支持点击键盘画布实时注入坐标）。"
          formulaNote="模型版本：TouchIntent-Sim v0.9.2"
        />

        {/* Top Algorithm Playback & Scenario Controls */}
        <section className="sw-tech-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="lab-scenario-select" className="text-sm font-bold">
              实验样本：
            </label>
            <select
              id="lab-scenario-select"
              value={scenarioId}
              onChange={(e) => {
                setScenarioId(e.target.value);
                setCustomEvents([]);
                setStepIdx(0);
              }}
              className="min-h-[42px] px-3 rounded-[10px] border text-sm font-medium"
              style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}
            >
              {DEMO_TOUCH_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>

            <label htmlFor="lab-model-select" className="text-sm font-bold ml-2">
              推理模型：
            </label>
            <select
              id="lab-model-select"
              value={modelVariant}
              onChange={(e) => setModelVariant(e.target.value as ModelVariant)}
              className="min-h-[42px] px-3 rounded-[10px] border text-sm font-medium"
              style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}
            >
              <option value="personalized_mlp_sim">个体化时空MLP（前端高斯模拟 v0.9）</option>
              <option value="random_forest_sim">随机森林基线（对照模拟 v0.7）</option>
              <option value="bayesian_spatial_sim">贝叶斯空间先验模型（预留实验）</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TouchButton
              size="compact"
              variant={playing ? 'danger' : 'tech'}
              onClick={() => setPlaying((p) => !p)}
              icon={playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            >
              {playing ? '暂停运行' : '自动运行'}
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={() => {
                setPlaying(false);
                if (activeStage < 9) {
                  setActiveStage((s) => s + 1);
                } else {
                  setActiveStage(1);
                  setStepIdx((i) => (i + 1) % Math.max(1, processed.length));
                }
              }}
              icon={<SkipForward className="w-4 h-4" />}
            >
              单步执行
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
                setActiveStage(1);
                setCustomEvents([]);
              }}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              重置
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={() => setReduceAnim((r) => !r)}
            >
              {reduceAnim ? '已关闭动态高亮' : '减少动态'}
            </TouchButton>
            <TouchButton
              size="compact"
              variant="soft"
              onClick={handleExportEvents}
              icon={<Download className="w-4 h-4" />}
            >
              导出事件记录
            </TouchButton>
          </div>
        </section>

        {/* Three-Column Lab Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Column 1: Raw Touch Behavior Visualization & Event Table (5 cols) */}
          <section className="xl:col-span-5 sw-tech-card p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">左栏：原始触控行为（可点击画布测试）</h2>
              <div className="flex gap-1.5">
                {(
                  [
                    ['trajectory', '轨迹图'],
                    ['scatter', '散点图'],
                    ['heatmap', '热力图'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setVizMode(m)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                    style={{
                      backgroundColor: vizMode === m ? 'var(--sw-tech-nav)' : 'var(--sw-surface)',
                      color: vizMode === m ? '#FFFFFF' : 'var(--sw-text)',
                      borderColor: 'var(--sw-tech-border)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Virtual Keyboard SVG with Scatter / Heatmap / Trajectory */}
            <div className="rounded-[12px] border overflow-hidden" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <svg
                viewBox={`0 0 ${KEYBOARD_CANVAS_WIDTH} ${KEYBOARD_CANVAS_HEIGHT}`}
                onClick={handleCanvasClick}
                className="w-full h-auto cursor-crosshair select-none"
                role="img"
                aria-label="触控坐标与补偿轨迹可视化虚拟键盘"
              >
                {/* Keys */}
                {STANDARD_KEY_LAYOUT.map((k) => {
                  const isCompTarget = currentPair?.result.compensatedKey === k.key;
                  return (
                    <g key={k.key}>
                      <rect
                        x={k.cx - k.width / 2}
                        y={k.cy - k.height / 2}
                        width={k.width}
                        height={k.height}
                        rx={8}
                        fill={isCompTarget ? 'rgba(57, 125, 118, 0.22)' : 'var(--sw-surface)'}
                        stroke={isCompTarget ? '#397D76' : 'var(--sw-tech-border)'}
                        strokeWidth={isCompTarget ? 2.5 : 1.2}
                      />
                      <text
                        x={k.cx}
                        y={k.cy + 5}
                        textAnchor="middle"
                        fontSize="16"
                        fontWeight="700"
                        fill="var(--sw-text)"
                      >
                        {k.label}
                      </text>
                    </g>
                  );
                })}

                {/* Heatmap blobs */}
                {vizMode === 'heatmap' &&
                  processed.map((p, idx) => (
                    <circle
                      key={`hm-${idx}`}
                      cx={p.event.x}
                      cy={p.event.y}
                      r={26}
                      fill="#E8B36C"
                      fillOpacity={idx === currentIdx ? 0.45 : 0.22}
                    />
                  ))}

                {/* Trajectory line + compensated vector via TouchTrajectory */}
                {vizMode === 'trajectory' && (
                  <TouchTrajectory
                    points={processed.slice(0, currentIdx + 1).map((p) => ({ x: p.event.x, y: p.event.y }))}
                    compensatedLine={
                      currentPair?.result.compensatedPos
                        ? {
                            fromX: currentPair.event.x,
                            fromY: currentPair.event.y,
                            toX: currentPair.result.compensatedPos.x,
                            toY: currentPair.result.compensatedPos.y,
                          }
                        : null
                    }
                  />
                )}

                {/* Scatter points + non-trajectory compensation vector */}
                {processed.map((p, idx) => {
                  const active = idx === currentIdx;
                  const isFiltered =
                    p.result.classification === 'debounced_repeat' ||
                    p.result.classification === 'short_accidental_tap';
                  return (
                    <g key={p.event.id}>
                      {vizMode !== 'trajectory' && active && p.result.compensatedPos && (
                        <line
                          x1={p.event.x}
                          y1={p.event.y}
                          x2={p.result.compensatedPos.x}
                          y2={p.result.compensatedPos.y}
                          stroke="#397D76"
                          strokeWidth="2.5"
                        />
                      )}
                      <circle
                        cx={p.event.x}
                        cy={p.event.y}
                        r={active ? 8 : 5}
                        fill={isFiltered ? '#B83D3D' : active ? '#E8B36C' : '#4F7FA8'}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Raw Touch Event Table */}
            <div className="overflow-x-auto max-h-[240px]">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                    <th className="py-2 px-2">t(ms)</th>
                    <th className="py-2 px-2">X,Y</th>
                    <th className="py-2 px-2">按压</th>
                    <th className="py-2 px-2">间隔</th>
                    <th className="py-2 px-2">分类结果</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--sw-tech-border)' }}>
                  {processed.map((p, idx) => (
                    <tr
                      key={p.event.id}
                      onClick={() => setStepIdx(idx)}
                      className="cursor-pointer"
                      style={{
                        backgroundColor: idx === currentIdx ? 'var(--sw-surface-soft)' : 'transparent',
                      }}
                    >
                      <td className="py-2 px-2">{p.event.timestampMs}</td>
                      <td className="py-2 px-2">
                        {p.event.x},{p.event.y}
                      </td>
                      <td className="py-2 px-2">{p.event.dwellMs}ms</td>
                      <td className="py-2 px-2">{p.event.deltaFromPrevMs}ms</td>
                      <td className="py-2 px-2 font-sans font-semibold">
                        {p.result.compensatedKey
                          ? `输出 ${p.result.compensatedKey}`
                          : p.result.classification === 'debounced_repeat'
                            ? '防抖过滤'
                            : p.result.requiresUserConfirm
                              ? '待候选确认'
                              : '误擦过滤'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Column 2: 9-Stage Interactive AI Intent Pipeline + 6D Features (4 cols) */}
          <section className="xl:col-span-4 sw-tech-card p-4 space-y-3">
            <h2 className="text-base font-bold">中栏：AI 意图识别九阶段流水线</h2>

            <div className="space-y-1.5">
              {PIPELINE_STAGES.map((stage) => (
                <AlgorithmNode
                  key={stage.id}
                  title={stage.title}
                  desc={stage.desc}
                  status={
                    stage.id < activeStage ? 'done' : stage.id === activeStage ? 'active' : 'idle'
                  }
                  onClick={() => setActiveStage(stage.id)}
                />
              ))}
            </div>

            {currentPair && (
              <div className="p-3.5 rounded-[12px] border text-xs space-y-2 font-mono" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
                <p className="font-sans font-bold text-xs">6 维时空特征向量（当前事件）</p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <div>X/Y: ({currentPair.event.x}, {currentPair.event.y})</div>
                  <div>dwell: <AnimatedMetric value={currentPair.event.dwellMs} suffix="ms" /></div>
                  <div>Δt: <AnimatedMetric value={currentPair.event.deltaFromPrevMs} suffix="ms" /></div>
                  <div>防抖窗: {settings.debounceMs}ms</div>
                  <div>补偿半径: +{settings.compensationRadiusPx}px</div>
                  <div>模型: {modelVariant.replace('_sim', '')}</div>
                </div>
                <div className="flex justify-between pt-1 border-t" style={{ borderColor: 'var(--sw-tech-border)' }}>
                  <span>最高候选置信度</span>
                  <AnimatedMetric value={currentPair.result.confidence * 100} decimals={1} suffix="%" />
                </div>
                <div className="flex justify-between">
                  <span>推理耗时</span>
                  <AnimatedMetric value={currentPair.result.inferenceLatencyMs} decimals={1} suffix=" ms" />
                </div>
                <div className="pt-1 font-sans text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                  策略说明：{currentPair.result.reason}
                </div>
              </div>
            )}
          </section>

          {/* Column 3: AI Compensation Result & Candidate Distribution (3 cols) */}
          <section className="xl:col-span-3 sw-tech-card p-4 space-y-4">
            <h2 className="text-base font-bold">右栏：AI 补偿结果与候选分布</h2>

            {currentPair ? (
              <>
                <div className="p-3.5 rounded-[12px] border space-y-2 text-xs" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--sw-text-secondary)' }}>原始物理命中</span>
                    <strong className="font-mono">{currentPair.result.nearestRawKey ?? '空白间隙（漏击）'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--sw-text-secondary)' }}>AI 补偿建议</span>
                    <strong className="font-mono text-sm" style={{ color: 'var(--sw-primary)' }}>
                      {currentPair.result.compensatedKey ?? (currentPair.result.requiresUserConfirm ? '等待候选确认' : '已安全过滤')}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--sw-text-secondary)' }}>用户复核状态</span>
                    <strong>{confirmHistory[currentPair.event.id] ?? '待确认'}</strong>
                  </div>
                </div>

                {/* Candidate Probability Distribution */}
                <div className="space-y-2">
                  <p className="text-xs font-bold">按键候选概率分布（Softmax）</p>
                  {currentPair.result.candidates.length === 0 ? (
                    <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>当前事件无按键候选</p>
                  ) : (
                    currentPair.result.candidates.map((cand) => (
                      <ProbabilityBar
                        key={cand.key}
                        label={`按键 ${cand.key}`}
                        subtitle={`Δ${cand.distancePx}px`}
                        valuePct={cand.probability * 100}
                      />
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <TouchButton
                    size="compact"
                    variant="primary"
                    onClick={() =>
                      setConfirmHistory((h) => ({ ...h, [currentPair.event.id]: 'confirmed' }))
                    }
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    确认输入
                  </TouchButton>
                  <TouchButton
                    size="compact"
                    variant="danger"
                    onClick={() =>
                      setConfirmHistory((h) => ({ ...h, [currentPair.event.id]: 'rejected' }))
                    }
                    icon={<XCircle className="w-4 h-4" />}
                  >
                    拒绝建议
                  </TouchButton>
                </div>

                {/* Closed-loop Feedback Connector */}
                <div className="p-2.5 rounded-[10px] border space-y-1.5 text-[11px]" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
                  <svg viewBox="0 0 240 34" className="w-full h-8" aria-label="用户确认闭环至个体化参数管理">
                    <DataFlowPath
                      d="M 18 17 L 222 17"
                      active={Boolean(confirmHistory[currentPair.event.id]) || playing}
                      strokeWidth={2}
                      label="记录样本至个体参数档案"
                      labelPos={{ x: 120, y: 12 }}
                    />
                  </svg>
                  <p style={{ color: 'var(--sw-text-secondary)' }}>
                    复核仅记录样本用于离线调参建议，不在浏览器端伪造在线梯度重训练。
                  </p>
                </div>
              </>
            ) : null}

            {/* Summary KPIs */}
            <div className="pt-3 border-t grid grid-cols-2 gap-2 text-xs font-mono" style={{ borderColor: 'var(--sw-tech-border)' }}>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>原始触控</span>
                <p className="text-base font-bold"><AnimatedMetric value={stats.rawCount} suffix=" 次" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>有效输出</span>
                <p className="text-base font-bold"><AnimatedMetric value={stats.validCount} suffix=" 次" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>拦截误触</span>
                <p className="text-base font-bold"><AnimatedMetric value={stats.filteredCount} suffix=" 次" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>平均耗时</span>
                <p className="text-base font-bold"><AnimatedMetric value={Number(stats.avgMs)} decimals={1} suffix=" ms" /></p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};
