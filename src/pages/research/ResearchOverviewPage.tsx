import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Cpu, Layers, Mic, Pause, Play, RefreshCw, Sigma, Sliders, Users } from 'lucide-react';
import { RouteId } from '../../types/platform';
import { DEMO_EXPERIMENTS, DEMO_MODELS } from '../../services/mockData';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { DemoNoticeBar, TouchButton } from '../../components/common/DesignSystemPrimitives';
import {
  AmbientArchitecturalField,
  AnimatePresence,
  AnimatedMetric,
  DataFlowPath,
  MOTION_EASING,
  ProbabilityBar,
  SpotlightCard,
  useEffectiveMotion,
} from '../../components/motion/MotionPrimitives';

const ARCHITECTURE_LAYERS: Array<{
  title: string;
  detail: string;
  target: RouteId;
  icon: React.ReactNode;
  inputs: string;
  outputs: string;
  modelRole: string;
}> = [
  {
    title: '1. 多模态感知层',
    detail: '触控轨迹 · 声学波形 · 开关动作',
    target: 'research-multimodal-fusion',
    icon: <Layers className="w-4 h-4" />,
    inputs: 'PointerEvent (X,Y,dwell) · AudioContext 频域帧 · 单开关触发',
    outputs: '标准多通道时间序列事件流',
    modelRole: '多通道同步采集与用户隐私开关拦截',
  },
  {
    title: '2. 时空特征提取层',
    detail: '偏移向量 · 按压分布 · Mel频谱',
    target: 'research-touch-lab',
    icon: <Cpu className="w-4 h-4" />,
    inputs: '原始时空坐标点序列 · 语音 PCM 采样',
    outputs: '6维时空触控特征向量 · 80维 Mel 声学特征',
    modelRole: '提取偏移距离 Δd、连击间隔 Δt 与按压稳定性',
  },
  {
    title: '3. 个体能力建模层',
    detail: '防抖窗口 · 补偿半径 · 推荐尺寸',
    target: 'research-profiles',
    icon: <Users className="w-4 h-4" />,
    inputs: '5步校准测试样本与历史确认统计',
    outputs: '个体键宽/间距、防抖窗口与偏移补偿半径配置',
    modelRole: '分位数阈值拟合与个体能力向量构建',
  },
  {
    title: '4. AI 意图识别层',
    detail: '触控分类 · 非标准语音适配',
    target: 'research-speech-models',
    icon: <Mic className="w-4 h-4" />,
    inputs: '6维时空特征向量 · 个人声学适配词典',
    outputs: 'Top-3 按键后验概率 · 构音习惯校正候选文本',
    modelRole: '高斯空间先验 + 时空规则 / ASR 个体适配器',
  },
  {
    title: '5. 自适应决策层',
    detail: '置信度门控 · 候选确认策略',
    target: 'research-comparison',
    icon: <Sliders className="w-4 h-4" />,
    inputs: '多模态通道置信度与个体门控阈值',
    outputs: '直接补偿输出或“你想输入的是哪一个？”大尺寸候选框',
    modelRole: '低置信边界绝对禁止猜测，交由用户自主确认',
  },
  {
    title: '6. 学科表达应用层',
    detail: '语义词元 · 公式抽象语法树',
    target: 'research-semantic-engine',
    icon: <Sigma className="w-4 h-4" />,
    inputs: '确认后的口述文本或结构化节点指令',
    outputs: '公式 AST、标准 LaTeX / MathML 与 KaTeX 排版',
    modelRole: '规则词法切分与递归下降语法树生成（不擅自解题）',
  },
  {
    title: '7. 用户反馈闭环',
    detail: '确认/撤销样本回流与参数调优',
    target: 'research-experiments',
    icon: <RefreshCw className="w-4 h-4" />,
    inputs: '用户候选选择、撤销补偿记录与复核标记',
    outputs: '更新离线推荐参数与实验对照评估指标',
    modelRole: '以人为中心的透明可撤销闭环，拒绝黑箱强制干预',
  },
];

export const ResearchOverviewPage: React.FC = () => {
  const { navigate } = useAppStore();
  const { isStatic, durationFast, durationChart } = useEffectiveMotion();
  const [flowDemoActive, setFlowDemoActive] = useState(false);
  const [selectedLayerIdx, setSelectedLayerIdx] = useState(0);

  const kpis: Array<{ label: string; value: number; decimals: number; unit: string }> = [
    { label: '已完成校准演示档案数', value: 36, decimals: 0, unit: '份 (DEMO)' },
    { label: '模拟触控意图准确率', value: 93.8, decimals: 1, unit: '%' },
    { label: '模拟误触率 (AI方案)', value: 6.2, decimals: 1, unit: '%' },
    { label: '模拟有效输入率', value: 94.1, decimals: 1, unit: '%' },
    { label: '模拟语音字错误率 CER', value: 9.4, decimals: 1, unit: '%' },
    { label: '平均端侧推理延迟', value: 8.4, decimals: 1, unit: 'ms' },
    { label: '公式结构转换准确率', value: 95.2, decimals: 1, unit: '%' },
    { label: '答题任务模拟完成率', value: 97.5, decimals: 1, unit: '%' },
  ];

  // SVG Trend data (Baseline vs AI across 6 test batches, DEMO)
  const baselineTrend = [29.5, 28.4, 27.9, 28.8, 27.2, 28.1];
  const aiTrend = [11.8, 9.4, 8.1, 7.2, 6.5, 6.2];

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-5">
        <DemoNoticeBar
          sourceLabel="AI科研与教师管理总览 · 所有量化指标与图表均基于结构化 DEMO 模拟数据及前端仿真日志，明确区分模拟验证与真实临床成绩。"
          formulaNote="模型基线：TouchIntent-Sim v0.9.2 / SpeechAdapter-Stub v0.4"
        />

        {/* Top 8 Technical KPIs with SpotlightCard Depth */}
        <section aria-label="核心技术指标" className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {kpis.map((k) => (
            <SpotlightCard key={k.label} techTone className="p-4 space-y-1">
              <p className="text-xs font-medium" style={{ color: 'var(--sw-text-secondary)' }}>
                {k.label}
              </p>
              <p className="text-2xl sm:text-3xl font-bold font-mono" style={{ color: 'var(--sw-tech-nav)' }}>
                <AnimatedMetric value={k.value} decimals={k.decimals} />
                <span className="text-xs font-normal ml-1.5" style={{ color: 'var(--sw-text-secondary)' }}>
                  {k.unit}
                </span>
              </p>
            </SpotlightCard>
          ))}
        </section>

        {/* Interactive 7-Layer Closed-Loop AI Architecture Pipeline */}
        <section aria-label="AI技术架构流程图" className="sw-tech-card relative overflow-hidden p-5 space-y-4">
          <AmbientArchitecturalField variant="tech" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">春和有翼 · 七层闭环人工智能技术架构</h2>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                点击任意节点查看输入/输出接口详情或进入对应实验室；默认静态稳定呈现，可手动开启数据流向演示。
              </p>
            </div>
            <TouchButton
              size="compact"
              variant={flowDemoActive ? 'primary' : 'tech'}
              onClick={() => setFlowDemoActive((v) => !v)}
              icon={flowDemoActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            >
              {flowDemoActive ? '暂停数据流演示' : '开启数据流演示'}
            </TouchButton>
          </div>

          {/* Architecture SVG DataFlow Connector Strip */}
          <div className="p-2.5 rounded-[12px] border overflow-x-auto" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
            <svg viewBox="0 0 980 76" className="w-full min-w-[700px] h-[72px]" aria-label="七层闭环数据流向示意">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <DataFlowPath
                  key={i}
                  d={`M ${80 + i * 136} 34 L ${156 + i * 136} 34`}
                  active={flowDemoActive}
                  strokeWidth={2.5}
                />
              ))}
              {/* Feedback return arc */}
              <DataFlowPath
                d="M 900 50 C 900 72, 70 72, 70 50"
                active={flowDemoActive}
                strokeWidth={2}
                color="#4F7FA8"
                label="用户反馈闭环回流（确认 / 撤销 / 校准调参）"
                labelPos={{ x: 490, y: 66 }}
              />
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const x = 14 + idx * 136;
                const active = selectedLayerIdx === idx;
                return (
                  <g key={layer.title} className="cursor-pointer" onClick={() => setSelectedLayerIdx(idx)}>
                    <rect
                      x={x}
                      y={14}
                      width="122"
                      height="36"
                      rx="8"
                      fill={active ? 'var(--sw-tech-nav)' : 'var(--sw-surface)'}
                      stroke={active ? '#397D76' : 'var(--sw-tech-border)'}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <text
                      x={x + 61}
                      y={36}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={active ? '#FFFFFF' : 'var(--sw-text)'}
                    >
                      {layer.title.replace(/^\d+\.\s*/, '')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
            {ARCHITECTURE_LAYERS.map((layer, idx) => {
              const selected = selectedLayerIdx === idx;
              return (
                <button
                  key={layer.title}
                  type="button"
                  onClick={() => setSelectedLayerIdx(idx)}
                  className="p-3 rounded-[12px] border text-left hover:border-[#397D76] cursor-pointer space-y-1.5 transition-colors"
                  style={{
                    borderColor: selected ? 'var(--sw-primary)' : 'var(--sw-tech-border)',
                    borderWidth: selected ? '2px' : '1px',
                    backgroundColor: selected ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                  }}
                >
                  <div className="flex items-center justify-between" style={{ color: 'var(--sw-primary)' }}>
                    {layer.icon}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-xs font-bold">{layer.title}</p>
                  <p className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    {layer.detail}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Clickable Layer Inspector */}
          <AnimatePresence mode="wait">
            {ARCHITECTURE_LAYERS[selectedLayerIdx] && (
              <motion.div
                key={selectedLayerIdx}
                initial={isStatic ? false : { opacity: 0.45 }}
                animate={{ opacity: 1 }}
                exit={isStatic ? undefined : { opacity: 0.45 }}
                transition={{ duration: durationFast, ease: MOTION_EASING }}
                className="relative z-10 p-4 rounded-[12px] border flex flex-wrap items-center justify-between gap-4 text-xs"
                style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}
              >
                <div className="space-y-1 flex-1 min-w-[260px]">
                  <p className="font-bold text-sm">
                    当前节点详情：{ARCHITECTURE_LAYERS[selectedLayerIdx].title}
                  </p>
                  <p><strong>输入字段：</strong>{ARCHITECTURE_LAYERS[selectedLayerIdx].inputs}</p>
                  <p><strong>输出字段：</strong>{ARCHITECTURE_LAYERS[selectedLayerIdx].outputs}</p>
                  <p style={{ color: 'var(--sw-text-secondary)' }}>
                    <strong>核心职责：</strong>{ARCHITECTURE_LAYERS[selectedLayerIdx].modelRole}
                  </p>
                </div>
                <TouchButton
                  size="compact"
                  variant="tech"
                  onClick={() => navigate(ARCHITECTURE_LAYERS[selectedLayerIdx].target)}
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  进入对应实验模块
                </TouchButton>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Charts Row: Mis-touch Trend + Multimodal Usage Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Mis-Touch Rate Trend Chart */}
          <section className="lg:col-span-7 sw-tech-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">触控误触率对比趋势（基线方案 vs 个体化AI适配）</h3>
                <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                  纵轴：误触率 (%) · 横轴：仿真批次 Batch 1–6 · 来源：DEMO_SIMULATED
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-[#839BB0] inline-block" /> 传统固定网格
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-[#397D76] inline-block" /> AI 个体化适配
                </span>
              </div>
            </div>

            <svg viewBox="0 0 560 200" className="w-full h-48" role="img" aria-label="触控误触率变化趋势折线图">
              {[0, 10, 20, 30].map((val) => {
                const y = 170 - (val / 35) * 140;
                return (
                  <g key={val}>
                    <line x1="45" y1={y} x2="540" y2={y} stroke="var(--sw-tech-border)" strokeDasharray="3 3" />
                    <text x="36" y={y + 4} textAnchor="end" fontSize="10" fill="var(--sw-text-secondary)" className="font-mono">
                      {val}%
                    </text>
                  </g>
                );
              })}
              {/* Baseline Line */}
              <motion.polyline
                fill="none"
                stroke="#839BB0"
                strokeWidth="2.5"
                points={baselineTrend.map((v, i) => `${75 + i * 85},${170 - (v / 35) * 140}`).join(' ')}
                initial={isStatic ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: durationChart, ease: MOTION_EASING }}
              />
              {/* AI Line */}
              <motion.polyline
                fill="none"
                stroke="#397D76"
                strokeWidth="3"
                points={aiTrend.map((v, i) => `${75 + i * 85},${170 - (v / 35) * 140}`).join(' ')}
                initial={isStatic ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: durationChart, ease: MOTION_EASING }}
              />
              {aiTrend.map((v, i) => (
                <g key={i}>
                  <circle cx={75 + i * 85} cy={170 - (v / 35) * 140} r="4.5" fill="#397D76" />
                  <circle cx={75 + i * 85} cy={170 - (baselineTrend[i] / 35) * 140} r="4" fill="#839BB0" />
                  <text x={75 + i * 85} y="190" textAnchor="middle" fontSize="10" fill="var(--sw-text-secondary)" className="font-mono">
                    B{i + 1}
                  </text>
                </g>
              ))}
            </svg>
          </section>

          {/* Multimodal & Latency Summary */}
          <section className="lg:col-span-5 sw-tech-card p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold">多模态输入通道参与分布（DEMO样本）</h3>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                单位：占总有效表达事件比例 (%) · 来源：DEMO_SIMULATED
              </p>
            </div>
            <div className="space-y-3 pt-1">
              {[
                { label: '自适应触控主导', pct: 54, color: '#397D76' },
                { label: '触控 + 语音多模态协同', pct: 26, color: '#4F7FA8' },
                { label: '辅助开关分组扫描', pct: 12, color: '#E8B36C' },
                { label: '纯语音学科口述转写', pct: 8, color: '#263D52' },
              ].map((row) => (
                <ProbabilityBar
                  key={row.label}
                  label={row.label}
                  valuePct={row.pct}
                  color={row.color}
                />
              ))}
            </div>
          </section>
        </div>

        {/* Bottom Tables: Active Models + Recent Experiments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="sw-tech-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">当前运行模型与接口状态</h3>
              <button
                type="button"
                onClick={() => navigate('research-models')}
                className="text-xs font-semibold underline cursor-pointer"
                style={{ color: 'var(--sw-tech-blue)' }}
              >
                进入模型管理中心
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                    <th className="py-2 pr-2">模型名称</th>
                    <th className="py-2 pr-2">版本</th>
                    <th className="py-2">运行定位</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--sw-tech-border)' }}>
                  {DEMO_MODELS.slice(0, 4).map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 pr-2 font-semibold">{m.name}</td>
                      <td className="py-2.5 pr-2 font-mono">{m.version}</td>
                      <td className="py-2.5" style={{ color: 'var(--sw-text-secondary)' }}>{m.validationState}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="sw-tech-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">最近算法对照实验任务</h3>
              <button
                type="button"
                onClick={() => navigate('research-experiments')}
                className="text-xs font-semibold underline cursor-pointer"
                style={{ color: 'var(--sw-tech-blue)' }}
              >
                查看全部实验
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                    <th className="py-2 pr-2">实验名称</th>
                    <th className="py-2 pr-2">误触率变化</th>
                    <th className="py-2">F1</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--sw-tech-border)' }}>
                  {DEMO_EXPERIMENTS.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2.5 pr-2 font-semibold">{ex.name}</td>
                      <td className="py-2.5 pr-2 font-mono">
                        {ex.metrics.misTouchRateControl}% → <strong style={{ color: 'var(--sw-success)' }}>{ex.metrics.misTouchRateAi}%</strong>
                      </td>
                      <td className="py-2.5 font-mono">{ex.metrics.f1Score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};
