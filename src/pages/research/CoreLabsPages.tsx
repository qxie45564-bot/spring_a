import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  Layers,
  Mic,
  Play,
  Sigma,
  Upload,
} from 'lucide-react';
import {
  DEMO_INTERACTION_PROFILES,
  DEMO_MULTIMODAL_SCENARIOS,
} from '../../services/mockData';
import { getPresetFormulaSamples, parseSubjectFormula } from '../../engine/formulaSemantic';
import { FormulaAstNode } from '../../types/platform';
import { AppShell } from '../../components/common/AppShell';
import {
  DemoNoticeBar,
  KaTeXFormula,
  TouchButton,
} from '../../components/common/DesignSystemPrimitives';
import {
  AnimatedMetric,
  AstRenderNode,
  AudioWaveform,
  DataFlowPath,
  ExperimentTimeline,
  FormulaTree,
  MOTION_EASING,
  ProbabilityBar,
  useEffectiveMotion,
} from '../../components/motion/MotionPrimitives';

/* ============================================================
   1. Individual Interaction Ability Profile Center
   ============================================================ */
export const InteractionProfilesPage: React.FC = () => {
  const [filterCalib, setFilterCalib] = useState<'all' | 'calibrated' | 'uncalibrated'>('all');
  const [selectedCode, setSelectedCode] = useState(DEMO_INTERACTION_PROFILES[0].code);

  const visibleProfiles = DEMO_INTERACTION_PROFILES.filter((p) =>
    filterCalib === 'all' ? true : filterCalib === 'calibrated' ? p.calibrated : !p.calibrated
  );
  const profile =
    DEMO_INTERACTION_PROFILES.find((p) => p.code === selectedCode) ?? DEMO_INTERACTION_PROFILES[0];

  // Radar vertices (5 dimensions normalized 0..1)
  const radarMetrics = [
    { label: '轨迹稳定性', val: profile.trajectoryStability / 100 },
    { label: '有效点击率', val: profile.validClickRate / 100 },
    { label: '防抖保护需求', val: Math.min(1, profile.repeatTapRate / 30) },
    { label: '语音辅助匹配', val: Math.max(0.2, 1 - profile.speechCer / 30) },
    { label: '按压时长稳健度', val: Math.min(1, profile.meanDwellMs / 350) },
  ];

  const cx = 130;
  const cy = 120;
  const radius = 84;
  const radarPoints = radarMetrics
    .map((m, i) => {
      const angle = (Math.PI * 2 * i) / radarMetrics.length - Math.PI / 2;
      const r = radius * m.val;
      return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
    })
    .join(' ');

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar sourceLabel="个体交互能力画像中心 · 仅基于匿名编号（如 SW-U014）展示交互特征与适配方案，严禁用于推断智力水平、疾病严重程度或学习潜力。" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Anonymous User List (3 cols) */}
          <aside className="lg:col-span-3 sw-tech-card p-4 space-y-3">
            <h2 className="text-base font-bold">匿名交互档案列表</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', '全部'],
                  ['calibrated', '已校准'],
                  ['uncalibrated', '待校准'],
                ] as const
              ).map(([f, label]) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilterCalib(f)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: filterCalib === f ? 'var(--sw-tech-nav)' : 'var(--sw-bg)',
                    color: filterCalib === f ? '#FFFFFF' : 'var(--sw-text)',
                    borderColor: 'var(--sw-tech-border)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {visibleProfiles.map((p) => {
                const active = p.code === profile.code;
                return (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => setSelectedCode(p.code)}
                    className="w-full p-3 rounded-[10px] border text-left cursor-pointer space-y-1"
                    style={{
                      backgroundColor: active ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                      borderColor: active ? 'var(--sw-primary)' : 'var(--sw-tech-border)',
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-mono font-bold">
                      <span>{p.code}</span>
                      <span>{p.calibrated ? '已校准' : '基线'}</span>
                    </div>
                    <p className="text-xs font-semibold">{p.primaryMode}</p>
                    <p className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                      {p.consent}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Center Feature Radar + Distribution Charts (5 cols) */}
          <section className="lg:col-span-5 sw-tech-card p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold">个体交互特征向量与分布 ({profile.code})</h3>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                来源：DEMO_SIMULATED · 用于生成触控尺寸、防抖与多模态权重配置
              </p>
            </div>

            <div className="flex justify-center">
              <svg viewBox="0 0 260 245" className="w-64 h-60" role="img" aria-label="个体交互特征五维雷达图">
                {[0.33, 0.66, 1].map((scale) => (
                  <polygon
                    key={scale}
                    fill="none"
                    stroke="var(--sw-tech-border)"
                    points={radarMetrics
                      .map((_, i) => {
                        const a = (Math.PI * 2 * i) / radarMetrics.length - Math.PI / 2;
                        return `${cx + radius * scale * Math.cos(a)},${cy + radius * scale * Math.sin(a)}`;
                      })
                      .join(' ')}
                  />
                ))}
                <motion.polygon
                  fill="rgba(57, 125, 118, 0.25)"
                  stroke="#397D76"
                  strokeWidth="2.5"
                  animate={{ points: radarPoints }}
                  transition={{ duration: 0.35, ease: MOTION_EASING }}
                />
                {radarMetrics.map((m, i) => {
                  const a = (Math.PI * 2 * i) / radarMetrics.length - Math.PI / 2;
                  const lx = cx + (radius + 24) * Math.cos(a);
                  const ly = cy + (radius + 18) * Math.sin(a);
                  return (
                    <text
                      key={m.label}
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="var(--sw-text)"
                    >
                      {m.label}
                    </text>
                  );
                })}
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>点击位置偏差</span>
                <p className="text-base font-bold"><AnimatedMetric value={profile.meanOffsetPx} decimals={1} suffix=" px" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>有效点击比例</span>
                <p className="text-base font-bold"><AnimatedMetric value={profile.validClickRate} decimals={1} suffix="%" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>重复触碰比例</span>
                <p className="text-base font-bold"><AnimatedMetric value={profile.repeatTapRate} decimals={1} suffix="%" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>平均按压时长</span>
                <p className="text-base font-bold"><AnimatedMetric value={profile.meanDwellMs} suffix=" ms" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>任务完成耗时</span>
                <p className="text-base font-bold"><AnimatedMetric value={profile.taskTimeSec} decimals={1} suffix=" s" /></p>
              </div>
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>模拟语音 CER</span>
                <p className="text-base font-bold"><AnimatedMetric value={profile.speechCer} decimals={1} suffix="%" /></p>
              </div>
            </div>
          </section>

          {/* Right Personalized Plan & History (4 cols) */}
          <section className="lg:col-span-4 sw-tech-card p-5 space-y-4">
            <h3 className="text-base font-bold">个体适配方案推荐</h3>
            <dl className="space-y-2 text-xs">
              {[
                ['推荐按键尺寸', profile.recommendation.keySize],
                ['推荐有效触控区', profile.recommendation.effectiveZone],
                ['防抖过滤阈值', profile.recommendation.debounceMs],
                ['长按确认时长', profile.recommendation.longPressMs],
                ['候选确认策略', profile.recommendation.confirmStrategy],
                ['输入方式推荐', profile.recommendation.modeAdvice],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 py-2 border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                  <dt style={{ color: 'var(--sw-text-secondary)' }}>{k}</dt>
                  <dd className="font-semibold text-right">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-bold">个体参数更新与用户确认记录</h4>
              {profile.history.map((h, i) => (
                <div key={i} className="p-2.5 rounded-lg text-xs space-y-0.5" style={{ backgroundColor: 'var(--sw-bg)' }}>
                  <div className="flex justify-between font-mono">
                    <span>{h.date}</span>
                    <span>{h.version} · {h.confirmed}</span>
                  </div>
                  <p>{h.change}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};

/* ============================================================
   2. Multimodal Fusion Decision Center
   ============================================================ */
export const MultimodalFusionPage: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [confirmedChoice, setConfirmedChoice] = useState('');
  const sc = DEMO_MULTIMODAL_SCENARIOS[scenarioIdx];

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar
          sourceLabel="多模态融合决策中心 · 展示触控、语音、辅助开关在不同可靠性条件下的动态权重分配与安全候选策略（DEMO 模拟场景）。"
          formulaNote="策略：冲突或低置信度时必须弹出用户确认"
        />

        {/* Scenario Switcher */}
        <section className="sw-tech-card p-4 flex flex-wrap gap-2">
          {DEMO_MULTIMODAL_SCENARIOS.map((item, idx) => (
            <TouchButton
              key={item.scenarioId}
              size="compact"
              variant={scenarioIdx === idx ? 'tech' : 'secondary'}
              onClick={() => {
                setScenarioIdx(idx);
                setConfirmedChoice('');
              }}
            >
              {item.scenarioTitle}
            </TouchButton>
          ))}
        </section>

        {/* Top 3 Modality Sources */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: '触控模态 (Touch)', data: sc.touch },
            { title: '语音模态 (Speech)', data: sc.voice },
            { title: '辅助动作模态 (Switch)', data: sc.switchAction },
          ].map((m) => (
            <div key={m.title} className="sw-tech-card p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">{m.title}</h3>
                <span
                  className="text-xs font-semibold"
                  style={{ color: m.data.available ? 'var(--sw-success)' : 'var(--sw-disabled)' }}
                >
                  {m.data.available ? '● 通道可用' : '○ 未激活'}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                原始信号：{m.data.rawSignal}
              </p>
              <div className="flex justify-between text-xs font-mono pt-1">
                <span>候选：{m.data.candidate}</span>
                <span>置信度 {(m.data.confidence * 100).toFixed(0)}%</span>
              </div>
              <ProbabilityBar
                label="融合权重"
                valuePct={m.data.weight * 100}
                color={m.data.available ? '#4F7FA8' : 'var(--sw-disabled)'}
              />
              <p className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                状态：{m.data.status}
              </p>
            </div>
          ))}
        </div>

        {/* Middle Fusion Flow SVG + Final Candidates */}
        <section className="sw-tech-card p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 font-bold text-base">
              <Layers className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
              <span>多模态融合推理链路与动态权重拓扑</span>
            </div>
            <span className="text-xs font-mono" style={{ color: 'var(--sw-text-secondary)' }}>
              线宽实时反映融合权重占比 · 停用通道自动标灰
            </span>
          </div>
          <div className="p-3 rounded-[12px] border overflow-x-auto" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
            <svg viewBox="0 0 820 156" className="w-full min-w-[600px] h-[150px]" role="img" aria-label="多模态动态权重融合链路图">
              <DataFlowPath
                d="M 140 28 C 225 28, 250 78, 330 78"
                active={sc.touch.available}
                available={sc.touch.available}
                strokeWidth={Math.max(1.5, sc.touch.weight * 7)}
                label={`触控 ${(sc.touch.weight * 100).toFixed(0)}%`}
                labelPos={{ x: 230, y: 22 }}
              />
              <DataFlowPath
                d="M 140 78 L 330 78"
                active={sc.voice.available}
                available={sc.voice.available}
                strokeWidth={Math.max(1.5, sc.voice.weight * 7)}
                label={`语音 ${(sc.voice.weight * 100).toFixed(0)}%`}
                labelPos={{ x: 230, y: 70 }}
              />
              <DataFlowPath
                d="M 140 128 C 225 128, 250 78, 330 78"
                active={sc.switchAction.available}
                available={sc.switchAction.available}
                strokeWidth={Math.max(1.5, sc.switchAction.weight * 7)}
                label={`开关 ${(sc.switchAction.weight * 100).toFixed(0)}%`}
                labelPos={{ x: 230, y: 142 }}
              />
              <DataFlowPath
                d="M 510 78 L 640 78"
                active
                strokeWidth={3}
                label={sc.requiresConfirmation ? '低置信确认' : '高置信建议'}
                labelPos={{ x: 575, y: 68 }}
              />
              <rect x="16" y="10" width="124" height="36" rx="8" fill="var(--sw-surface)" stroke={sc.touch.available ? '#397D76' : 'var(--sw-tech-border)'} strokeWidth="2" />
              <text x="78" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sw-text)">触控特征</text>
              <rect x="16" y="60" width="124" height="36" rx="8" fill="var(--sw-surface)" stroke={sc.voice.available ? '#397D76' : 'var(--sw-tech-border)'} strokeWidth="2" />
              <text x="78" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sw-text)">语音特征</text>
              <rect x="16" y="110" width="124" height="36" rx="8" fill="var(--sw-surface)" stroke={sc.switchAction.available ? '#397D76' : 'var(--sw-tech-border)'} strokeWidth="2" />
              <text x="78" y="132" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sw-text)">辅助动作</text>
              <rect x="330" y="46" width="180" height="64" rx="12" fill="var(--sw-surface-soft)" stroke="#397D76" strokeWidth="2.5" />
              <text x="420" y="74" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--sw-primary-hover)">个体融合决策引擎</text>
              <text x="420" y="94" textAnchor="middle" fontSize="11" fill="var(--sw-text-secondary)">可靠性评估 · 动态门控</text>
              <rect x="640" y="52" width="160" height="52" rx="10" fill="var(--sw-tech-nav)" />
              <text x="720" y="83" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">用户自主确认</text>
            </svg>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <p className="text-sm font-bold">当前决策策略（延迟 {sc.fusionLatencyMs} ms）</p>
              <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                {sc.decisionStrategy}
              </p>
              <p className="text-xs font-mono">
                是否需要用户二次确认：{sc.requiresConfirmation ? '是（安全拦截自动猜测）' : '否（高置信建议）'}
              </p>
            </div>

            <div className="p-4 rounded-[12px] border space-y-3" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <p className="text-sm font-bold">融合输出候选与用户确认</p>
              <div className="flex flex-wrap gap-2">
                {sc.fusedCandidates.map((c) => (
                  <TouchButton
                    key={c.label}
                    size="compact"
                    variant={confirmedChoice === c.label ? 'primary' : 'secondary'}
                    onClick={() => setConfirmedChoice(c.label)}
                  >
                    {c.label} · {(c.score * 100).toFixed(0)}%
                  </TouchButton>
                ))}
              </div>
              {confirmedChoice && (
                <p className="text-xs font-semibold" style={{ color: 'var(--sw-success)' }}>
                  ✓ 已确认最终输出：{confirmedChoice}（反馈已记录至个体门控先验）
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};

/* ============================================================
   3. Personalized Speech Model Center
   ============================================================ */
const SPEECH_SAMPLES = [
  {
    id: 'sp-1',
    label: '样本 1：二次方程口述',
    reference: 'x平方加二x减三等于零',
    baseline: 'x平房加而x减散等语零',
    personalized: 'x平方加二x减三等于零',
    cerBase: 27.3,
    cerAdapt: 0.0,
    werBase: 40.0,
    werAdapt: 0.0,
  },
  {
    id: 'sp-2',
    label: '样本 2：牛顿第二定律',
    reference: '物体加速度与合外力成正比',
    baseline: '无题家速度与和外立成正比',
    personalized: '物体加速度与合外力成正比',
    cerBase: 33.3,
    cerAdapt: 0.0,
    werBase: 50.0,
    werAdapt: 0.0,
  },
  {
    id: 'sp-3',
    label: '样本 3：课堂操作请求',
    reference: '请帮我放大按键间距',
    baseline: '清帮我放打安件间聚',
    personalized: '请帮我放大按键间距',
    cerBase: 44.4,
    cerAdapt: 0.0,
    werBase: 60.0,
    werAdapt: 0.0,
  },
];

export const SpeechModelPage: React.FC = () => {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [recognizing, setRecognizing] = useState(false);
  const [micTesting, setMicTesting] = useState(false);
  const [useRealMic, setUseRealMic] = useState(false);
  const [micMsg, setMicMsg] = useState('');
  const [streamLen, setStreamLen] = useState(999);
  const [confirmed, setConfirmed] = useState(false);
  const melCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sample = SPEECH_SAMPLES[sampleIdx];
  const { isStatic } = useEffectiveMotion();

  useEffect(() => {
    if (!recognizing) return;
    setStreamLen(isStatic ? 999 : 1);
    const id = window.setInterval(() => {
      setStreamLen((len) => {
        if (len >= sample.personalized.length) {
          window.clearInterval(id);
          setRecognizing(false);
          return len;
        }
        return len + 2;
      });
    }, 95);
    return () => window.clearInterval(id);
  }, [recognizing, sample.personalized.length, isStatic]);

  useEffect(() => {
    const canvas = melCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const cols = 48;
    const rows = 20;
    const cw = w / cols;
    const rh = h / rows;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        // Deterministic pseudo-Mel spectrogram energy distribution
        const energy =
          Math.exp(-Math.pow((r - (rows - 6 - Math.sin(c * 0.35 + sampleIdx) * 4)) / 4.5, 2)) *
          (0.45 + 0.55 * Math.abs(Math.sin(c * 0.6 + r * 0.25 + sampleIdx)));
        const teal = Math.round(60 + energy * 170);
        ctx.fillStyle = `rgb(${Math.round(28 + energy * 45)}, ${teal}, ${Math.round(90 + energy * 110)})`;
        ctx.fillRect(c * cw, r * rh, cw - 0.5, rh - 0.5);
      }
    }
  }, [sampleIdx]);

  const renderCharDiff = (text: string, refText: string) => {
    return text.split('').map((ch, idx) => {
      const refCh = refText[idx];
      const isDiff = ch !== refCh;
      return (
        <span
          key={idx}
          className={isDiff ? 'px-0.5 rounded font-bold underline' : ''}
          style={isDiff ? { backgroundColor: 'rgba(184, 61, 61, 0.16)', color: 'var(--sw-error)' } : undefined}
          title={isDiff ? `替换错误：期望“${refCh ?? ''}”` : '准确匹配'}
        >
          {ch}
        </span>
      );
    });
  };

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar
          sourceLabel="个性化语音模型中心 · 展示非标准语音从基线模型到个体化适配模型的识别差异与声学可视化（前端模拟流程，后端 GPU 适配接口已预留）。"
          formulaNote="基线参照：Whisper-Small / Conformer 结构映射（待接入真实训练服务）"
        />

        {/* Top Model Metadata Strip */}
        <section className="sw-tech-card p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <span style={{ color: 'var(--sw-text-secondary)' }}>当前语音模型</span>
            <p className="font-bold mt-0.5">Dysarthria-Adapter (Sim)</p>
          </div>
          <div>
            <span style={{ color: 'var(--sw-text-secondary)' }}>基线模型版本</span>
            <p className="font-mono font-bold mt-0.5">Baseline-ASR-v1.0</p>
          </div>
          <div>
            <span style={{ color: 'var(--sw-text-secondary)' }}>个体适配版本</span>
            <p className="font-mono font-bold mt-0.5">LoRA-SW-U014-Sim</p>
          </div>
          <div>
            <span style={{ color: 'var(--sw-text-secondary)' }}>已授权样本数</span>
            <p className="font-mono font-bold mt-0.5">68 条 (DEMO)</p>
          </div>
          <div>
            <span style={{ color: 'var(--sw-text-secondary)' }}>当前推理状态</span>
            <p className="font-bold mt-0.5" style={{ color: 'var(--sw-success)' }}>
              {recognizing ? '流式解码对照中...' : micTesting ? '采集音频波形中...' : '前端模拟就绪'}
            </p>
          </div>
          <div>
            <span style={{ color: 'var(--sw-text-secondary)' }}>运行环境</span>
            <p className="font-bold mt-0.5">Web 模拟（预留 FastAPI）</p>
          </div>
        </section>

        {/* Controls */}
        <section className="sw-tech-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {SPEECH_SAMPLES.map((s, idx) => (
              <TouchButton
                key={s.id}
                size="compact"
                variant={sampleIdx === idx ? 'tech' : 'secondary'}
                onClick={() => {
                  setSampleIdx(idx);
                  setConfirmed(false);
                  setStreamLen(999);
                }}
              >
                {s.label}
              </TouchButton>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <TouchButton
              size="compact"
              variant="primary"
              onClick={() => {
                setRecognizing(true);
              }}
              icon={<Play className="w-4 h-4" />}
            >
              流式识别对比
            </TouchButton>
            <TouchButton
              size="compact"
              variant={micTesting ? 'danger' : 'secondary'}
              onClick={() => {
                setMicMsg('');
                setUseRealMic(true);
                setMicTesting((v) => !v);
              }}
              icon={<Mic className="w-4 h-4" />}
            >
              {micTesting ? '停止声学采集' : '尝试麦克风波形'}
            </TouchButton>
            <TouchButton size="compact" variant="secondary" icon={<Upload className="w-4 h-4" />}>
              上传授权样本（预留）
            </TouchButton>
          </div>
        </section>

        {micMsg && (
          <p className="text-xs px-3 py-2 rounded-lg border" style={{ borderColor: 'var(--sw-warning)', backgroundColor: 'rgba(232,179,108,0.12)' }}>
            {micMsg}
          </p>
        )}

        {/* Waveform + Mel Spectrogram */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="sw-tech-card p-4 space-y-2">
            <h3 className="text-sm font-bold">语音时域振幅波形（支持 Web Audio API / DEMO）</h3>
            <AudioWaveform
              active={recognizing || micTesting}
              useRealMic={micTesting && useRealMic}
              seedOffset={sampleIdx * 1.3}
              heightPx={120}
              onMicError={(msg) => setMicMsg(msg)}
            />
          </section>

          <section className="sw-tech-card p-4 space-y-2">
            <h3 className="text-sm font-bold">80 维 Mel 频谱热力图（纵轴：频率通道 / 横轴：帧序列）</h3>
            <canvas
              ref={melCanvasRef}
              width={500}
              height={128}
              className="w-full h-32 rounded-lg border"
              style={{ borderColor: 'var(--sw-tech-border)' }}
            />
          </section>
        </div>

        {/* 3-Column Comparison: Baseline vs Personalized vs Reference */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="sw-tech-card p-4 space-y-2">
            <p className="text-xs font-bold" style={{ color: 'var(--sw-error)' }}>
              第一列：基线模型识别结果（差异高亮）
            </p>
            <p className="text-lg font-medium leading-relaxed">
              {renderCharDiff(sample.baseline.slice(0, streamLen), sample.reference)}
            </p>
            <p className="text-xs font-mono" style={{ color: 'var(--sw-text-secondary)' }}>
              CER: <AnimatedMetric value={sample.cerBase} decimals={1} suffix="%" /> · WER: <AnimatedMetric value={sample.werBase} decimals={1} suffix="%" />
            </p>
          </div>

          <div className="sw-tech-card p-4 space-y-2" style={{ borderColor: 'var(--sw-primary)' }}>
            <p className="text-xs font-bold" style={{ color: 'var(--sw-primary)' }}>
              第二列：个性化适配模型结果（模拟输出）
            </p>
            <p className="text-lg font-bold leading-relaxed">
              {renderCharDiff(sample.personalized.slice(0, streamLen), sample.reference)}
            </p>
            <p className="text-xs font-mono" style={{ color: 'var(--sw-success)' }}>
              CER: <AnimatedMetric value={sample.cerAdapt} decimals={1} suffix="%" /> · WER: <AnimatedMetric value={sample.werAdapt} decimals={1} suffix="%" /> · 延迟 26ms
            </p>
          </div>

          <div className="sw-tech-card p-4 space-y-3">
            <p className="text-xs font-bold">第三列：用户确认参考文本</p>
            <p className="text-lg font-bold">{sample.reference}</p>
            <TouchButton
              size="compact"
              variant={confirmed ? 'soft' : 'primary'}
              onClick={() => setConfirmed(true)}
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              {confirmed ? '已确认参考文本' : '确认并记录反馈'}
            </TouchButton>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

/* ============================================================
   4. Subject Semantic Conversion Engine (4-Stage AST Viewer)
   ============================================================ */
export const SemanticEnginePage: React.FC = () => {
  const [rawText, setRawText] = useState('x平方加二x减三等于零');
  const [parsed, setParsed] = useState(() => parseSubjectFormula('x平方加二x减三等于零'));
  const [selectedAstNode, setSelectedAstNode] = useState<FormulaAstNode | null>(null);
  const [stageIdx, setStageIdx] = useState(3);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (stageIdx >= 3) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStageIdx((s) => Math.min(3, s + 1)), 680);
    return () => window.clearTimeout(timer);
  }, [playing, stageIdx]);

  const toRenderNode = (n: FormulaAstNode): AstRenderNode => ({
    id: n.id,
    type: n.type,
    label: n.label,
    latex: n.latex,
    children: n.children?.map(toRenderNode),
  });

  const handleParseAndPlay = (input: string, subj?: 'math' | 'physics' | 'chemistry') => {
    const res = parseSubjectFormula(input, subj);
    setParsed(res);
    setSelectedAstNode(res.ast);
    setStageIdx(0);
    setPlaying(true);
  };

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar
          sourceLabel="学科语义转换引擎 · 真实运行前端规则与递归语法树解析，完整呈现口语表达到抽象语法树及 LaTeX/MathML 的四阶段转换。"
          formulaNote={`解析耗时：${parsed.parseTimeMs} ms`}
        />

        <div className="sw-tech-card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold">四阶段语义解析动画回放：</span>
          <ExperimentTimeline
            total={4}
            current={stageIdx}
            playing={playing}
            onTogglePlay={() => {
              if (stageIdx >= 3) setStageIdx(0);
              setPlaying((p) => !p);
            }}
            onStep={() => {
              setPlaying(false);
              setStageIdx((s) => (s + 1) % 4);
            }}
            onReset={() => {
              setPlaying(false);
              setStageIdx(0);
            }}
            onSelectIndex={(idx) => {
              setPlaying(false);
              setStageIdx(idx);
            }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
          {/* Stage 1: Raw Input */}
          <section
            className="sw-tech-card p-4 space-y-3 transition-colors"
            style={{ borderColor: stageIdx === 0 ? 'var(--sw-primary)' : undefined }}
          >
            <h2 className="text-sm font-bold">第一阶段：原始用户输入</h2>
            <textarea
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full p-3 rounded-[10px] border text-sm"
              style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
            />
            <TouchButton
              size="compact"
              variant="tech"
              className="w-full"
              onClick={() => handleParseAndPlay(rawText)}
              icon={<Sigma className="w-4 h-4" />}
            >
              运行四阶段语义解析
            </TouchButton>
            <div className="space-y-1.5 pt-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>测试样例：</p>
              {getPresetFormulaSamples().map((s) => (
                <button
                  key={s.input}
                  type="button"
                  onClick={() => {
                    setRawText(s.input);
                    handleParseAndPlay(s.input, s.subject);
                  }}
                  className="w-full text-left text-xs p-2 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          {/* Stage 2: Lexical Tokens */}
          <section
            className="sw-tech-card p-4 space-y-3 transition-opacity"
            style={{
              opacity: stageIdx >= 1 ? 1 : 0.45,
              borderColor: stageIdx === 1 ? 'var(--sw-primary)' : undefined,
            }}
          >
            <h2 className="text-sm font-bold">第二阶段：学科词元识别 ({parsed.tokens.length})</h2>
            <div className="space-y-2 max-h-[380px] overflow-y-auto">
              {parsed.tokens.map((tok, i) => (
                <div
                  key={tok.id}
                  className="p-2.5 rounded-lg border text-xs flex items-center justify-between transition-opacity"
                  style={{
                    borderColor: stageIdx === 1 && i === parsed.tokens.length - 1 ? 'var(--sw-primary)' : 'var(--sw-tech-border)',
                    backgroundColor: 'var(--sw-bg)',
                  }}
                >
                  <span>
                    “{tok.raw}” → <strong>{tok.symbol}</strong>
                  </span>
                  <span className="font-mono opacity-75">{tok.tokenType}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Stage 3: Formula AST */}
          <section
            className="sw-tech-card p-4 space-y-3 transition-opacity"
            style={{
              opacity: stageIdx >= 2 ? 1 : 0.45,
              borderColor: stageIdx === 2 ? 'var(--sw-primary)' : undefined,
            }}
          >
            <h2 className="text-sm font-bold">第三阶段：公式抽象语法树 (AST)</h2>
            <div className="max-h-[300px] overflow-auto p-2 rounded-lg" style={{ backgroundColor: 'var(--sw-surface-soft)' }}>
              <FormulaTree
                root={toRenderNode(parsed.ast)}
                selectedId={selectedAstNode?.id ?? null}
                visibleLimit={stageIdx >= 2 ? 999 : 0}
                onSelectNode={(n) =>
                  setSelectedAstNode({
                    id: n.id,
                    type: n.type as FormulaAstNode['type'],
                    label: n.label,
                    latex: n.latex,
                  })
                }
              />
            </div>
            {selectedAstNode && (
              <div className="p-3 rounded-lg border text-xs font-mono space-y-1" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
                <div>节点类型：{selectedAstNode.type}</div>
                <div>节点标签：{selectedAstNode.label}</div>
                <div>子公式 LaTeX：{selectedAstNode.latex}</div>
              </div>
            )}
          </section>

          {/* Stage 4: Standardized Formula Output */}
          <section
            className="sw-tech-card p-4 space-y-3 transition-opacity"
            style={{
              opacity: stageIdx >= 3 ? 1 : 0.45,
              borderColor: stageIdx === 3 ? 'var(--sw-primary)' : undefined,
            }}
          >
            <h2 className="text-sm font-bold">第四阶段：标准化公式输出</h2>
            <div className="p-4 rounded-xl border text-center text-xl overflow-x-auto" style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-bg)' }}>
              <KaTeXFormula latex={parsed.latex} displayMode />
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold">LaTeX 源码：</p>
              <pre className="p-2.5 rounded-lg font-mono overflow-x-auto" style={{ backgroundColor: 'var(--sw-bg)' }}>
                {parsed.latex}
              </pre>
              <p className="font-semibold">MathML 结构：</p>
              <pre className="p-2.5 rounded-lg font-mono overflow-x-auto text-[11px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                {parsed.mathml}
              </pre>
            </div>
            <TouchButton
              size="compact"
              variant="secondary"
              className="w-full"
              onClick={() => {
                const blob = new Blob([JSON.stringify(parsed, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'formula-ast.json';
                a.click();
                URL.revokeObjectURL(url);
              }}
              icon={<Download className="w-4 h-4" />}
            >
              导出 AST 与结构 JSON
            </TouchButton>
          </section>
        </div>
      </div>
    </AppShell>
  );
};
