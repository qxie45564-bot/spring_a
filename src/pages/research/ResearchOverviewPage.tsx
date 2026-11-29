import React from 'react';
import { ArrowRight, Cpu, Layers, Mic, Sigma, Sliders, Users } from 'lucide-react';
import { RouteId } from '../../types/platform';
import { DEMO_EXPERIMENTS, DEMO_MODELS } from '../../services/mockData';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { DemoNoticeBar } from '../../components/common/DesignSystemPrimitives';

const ARCHITECTURE_LAYERS: Array<{ title: string; detail: string; target: RouteId; icon: React.ReactNode }> = [
  { title: '1. 多模态感知层', detail: '触控轨迹 · 声学波形 · 开关动作', target: 'research-multimodal-fusion', icon: <Layers className="w-4 h-4" /> },
  { title: '2. 时空特征提取层', detail: '偏移向量 · 按压分布 · Mel频谱', target: 'research-touch-lab', icon: <Cpu className="w-4 h-4" /> },
  { title: '3. 个体能力建模层', detail: '防抖窗口 · 补偿半径 · 推荐尺寸', target: 'research-profiles', icon: <Users className="w-4 h-4" /> },
  { title: '4. AI 意图识别层', detail: '触控分类 · 非标准语音适配', target: 'research-speech-models', icon: <Mic className="w-4 h-4" /> },
  { title: '5. 自适应决策层', detail: '置信度门控 · 候选确认策略', target: 'research-comparison', icon: <Sliders className="w-4 h-4" /> },
  { title: '6. 学科表达应用层', detail: '语义词元 · 公式抽象语法树', target: 'research-semantic-engine', icon: <Sigma className="w-4 h-4" /> },
];

export const ResearchOverviewPage: React.FC = () => {
  const { navigate } = useAppStore();

  const kpis = [
    { label: '已完成校准演示档案数', value: '36', unit: '份 (DEMO)' },
    { label: '模拟触控意图准确率', value: '93.8', unit: '%' },
    { label: '模拟误触率 (AI方案)', value: '6.2', unit: '%' },
    { label: '模拟有效输入率', value: '94.1', unit: '%' },
    { label: '模拟语音字错误率 CER', value: '9.4', unit: '%' },
    { label: '平均端侧推理延迟', value: '8.4', unit: 'ms' },
    { label: '公式结构转换准确率', value: '95.2', unit: '%' },
    { label: '答题任务模拟完成率', value: '97.5', unit: '%' },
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

        {/* Top 8 Technical KPIs */}
        <section aria-label="核心技术指标" className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {kpis.map((k) => (
            <div key={k.label} className="sw-tech-card p-4 space-y-1">
              <p className="text-xs font-medium" style={{ color: 'var(--sw-text-secondary)' }}>
                {k.label}
              </p>
              <p className="text-2xl sm:text-3xl font-bold font-mono" style={{ color: 'var(--sw-tech-nav)' }}>
                {k.value}
                <span className="text-xs font-normal ml-1.5" style={{ color: 'var(--sw-text-secondary)' }}>
                  {k.unit}
                </span>
              </p>
            </div>
          ))}
        </section>

        {/* Interactive 6-Layer + Feedback AI Architecture Pipeline */}
        <section aria-label="AI技术架构流程图" className="sw-tech-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">春和有翼 · 人工智能技术闭环架构（点击模块进入实验室）</h2>
              <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                多模态感知 → 特征提取 → 个体交互能力建模 → AI意图识别 → 自适应交互决策 → 学科表达应用 → 用户反馈闭环优化
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {ARCHITECTURE_LAYERS.map((layer) => (
              <button
                key={layer.title}
                type="button"
                onClick={() => navigate(layer.target)}
                className="p-3.5 rounded-[12px] border text-left hover:border-[#397D76] cursor-pointer space-y-1.5 transition-colors"
                style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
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
            ))}
          </div>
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
              <polyline
                fill="none"
                stroke="#839BB0"
                strokeWidth="2.5"
                points={baselineTrend.map((v, i) => `${75 + i * 85},${170 - (v / 35) * 140}`).join(' ')}
              />
              {/* AI Line */}
              <polyline
                fill="none"
                stroke="#397D76"
                strokeWidth="3"
                points={aiTrend.map((v, i) => `${75 + i * 85},${170 - (v / 35) * 140}`).join(' ')}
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
                <div key={row.label} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium">
                    <span>{row.label}</span>
                    <span className="font-mono font-bold">{row.pct}%</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--sw-bg)' }}>
                    <div className="h-full rounded-full" style={{ width: `${row.pct}%`, backgroundColor: row.color }} />
                  </div>
                </div>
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
