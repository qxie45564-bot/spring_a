import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  FlaskConical,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { DEMO_MODELS } from '../../services/mockData';
import { AuditLogEntry, DatasetEntry, ExperimentRecord } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { DemoNoticeBar, TouchButton } from '../../components/common/DesignSystemPrimitives';
import { AnimatedMetric, MOTION_EASING, useEffectiveMotion } from '../../components/motion/MotionPrimitives';

/* ============================================================
   1. Algorithm Control Experiments Center
   ============================================================ */
export const ExperimentsCenterPage: React.FC = () => {
  const { experiments, addExperiment } = useAppStore();
  const [selectedId, setSelectedId] = useState(experiments[0].id);
  const [newExpName, setNewExpName] = useState('');
  const [newExpCat, setNewExpCat] = useState('传统公式编辑器与结构化公式编辑器对比');
  const [selectedCmIdx, setSelectedCmIdx] = useState<number | null>(null);
  const { isStatic, durationChart } = useEffectiveMotion();

  const activeExp = experiments.find((e) => e.id === selectedId) ?? experiments[0];

  const handleCreateExperiment = () => {
    const title = newExpName.trim() || `${newExpCat}（新建模拟批次）`;
    const created: ExperimentRecord = {
      ...activeExp,
      id: `exp-${Date.now()}`,
      code: `EXP-2026-00${experiments.length + 1}`,
      name: title,
      category: newExpCat,
      timestamp: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16),
      notes: '【模拟实验记录】由科研人员在前端对照实验中心创建。',
    };
    addExperiment(created);
    setSelectedId(created.id);
    setNewExpName('');
  };

  const handleExportCsv = () => {
    const headers = 'Code,Name,ControlMisTouch%,AIMisTouch%,ControlValid%,AIValid%,F1,LatencyMs,Source\n';
    const rows = experiments
      .map(
        (e) =>
          `${e.code},"${e.name}",${e.metrics.misTouchRateControl},${e.metrics.misTouchRateAi},${e.metrics.validInputRateControl},${e.metrics.validInputRateAi},${e.metrics.f1Score},${e.metrics.inferenceLatencyMs},${e.dataSource}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'springwing-experiments-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Sample 3x3 Confusion Matrix (DEMO)
  const cm = [
    [94, 4, 2],
    [3, 92, 5],
    [2, 3, 95],
  ];

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-5">
        <DemoNoticeBar
          sourceLabel="算法对照实验中心 · 所有实验组指标、混淆矩阵与 ROC 曲线均明确标注为 DEMO_SIMULATED 模拟验证数据，不作为真实临床实验结论。"
          formulaNote="F1 = 2·P·R / (P+R) · 有效输入率 = 准确目标字符 / 期望输入总量"
        />

        {/* Create New Experiment Bar */}
        <section className="sw-tech-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <select
              aria-label="选择实验类别"
              value={newExpCat}
              onChange={(e) => setNewExpCat(e.target.value)}
              className="min-h-[42px] px-3 rounded-lg border text-sm"
              style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
            >
              <option>普通键盘与AI自适应键盘对比</option>
              <option>固定防抖与个体化防抖对比</option>
              <option>基线触控模型与个体化模型对比</option>
              <option>原始语音模型与个体适配模型对比</option>
              <option>单模态输入与多模态输入对比</option>
              <option>传统公式编辑器与结构化公式编辑器对比</option>
              <option>原始系统与AI升级系统综合任务对比</option>
            </select>
            <input
              type="text"
              value={newExpName}
              onChange={(e) => setNewExpName(e.target.value)}
              placeholder="输入新实验名称（可选）..."
              className="min-h-[42px] px-3 rounded-lg border text-sm min-w-[220px]"
              style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
            />
            <TouchButton size="compact" variant="tech" onClick={handleCreateExperiment} icon={<Plus className="w-4 h-4" />}>
              新建对照实验
            </TouchButton>
          </div>
          <TouchButton size="compact" variant="secondary" onClick={handleExportCsv} icon={<Download className="w-4 h-4" />}>
            导出实验 CSV
          </TouchButton>
        </section>

        {/* Experiment Tabs */}
        <div className="flex flex-wrap gap-2">
          {experiments.map((ex) => (
            <TouchButton
              key={ex.id}
              size="compact"
              variant={selectedId === ex.id ? 'primary' : 'secondary'}
              onClick={() => setSelectedId(ex.id)}
              icon={<FlaskConical className="w-4 h-4" />}
            >
              {ex.code} · {ex.name.slice(0, 16)}
            </TouchButton>
          ))}
        </div>

        {/* Config + Metrics */}
        <section className="sw-tech-card p-5 space-y-4">
          <div className="flex flex-wrap justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--sw-tech-border)' }}>
            <div>
              <h2 className="text-xl font-bold">{activeExp.name}</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                对照组：{activeExp.controlGroup} vs 实验组：{activeExp.treatmentGroup} · 样本：{activeExp.sampleCode} (n={activeExp.sampleCount})
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded border self-start" style={{ borderColor: 'var(--sw-tech-border)' }}>
              {activeExp.dataSource} · {activeExp.modelVersion}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>误触率 (对照→AI)</span>
              <p className="text-base font-bold mt-1">
                {activeExp.metrics.misTouchRateControl}% → <AnimatedMetric value={activeExp.metrics.misTouchRateAi} decimals={1} suffix="%" />
              </p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>有效输入率</span>
              <p className="text-base font-bold mt-1">
                {activeExp.metrics.validInputRateControl}% → <AnimatedMetric value={activeExp.metrics.validInputRateAi} decimals={1} suffix="%" />
              </p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>意图准确率 / F1</span>
              <p className="text-base font-bold mt-1">
                <AnimatedMetric value={activeExp.metrics.intentAccuracy} decimals={1} suffix="%" /> / {activeExp.metrics.f1Score}
              </p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>平均输入耗时</span>
              <p className="text-base font-bold mt-1">
                {activeExp.metrics.avgInputSecondsControl}s → <AnimatedMetric value={activeExp.metrics.avgInputSecondsAi} decimals={1} suffix="s" />
              </p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>任务完成率</span>
              <p className="text-base font-bold mt-1"><AnimatedMetric value={activeExp.metrics.completionRate} decimals={1} suffix="%" /></p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span className="font-sans" style={{ color: 'var(--sw-text-secondary)' }}>推理延迟</span>
              <p className="text-base font-bold mt-1"><AnimatedMetric value={activeExp.metrics.inferenceLatencyMs} decimals={1} suffix=" ms" /></p>
            </div>
          </div>

          {/* Visualizations: Grouped Bar + Confusion Matrix + ROC + Boxplot */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 pt-2">
            {/* Animated Grouped Bar Chart */}
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <h3 className="text-sm font-bold">分组柱状对比 (%)</h3>
              <svg viewBox="0 0 300 170" className="w-full h-40">
                {[
                  { label: '有效输入率', c: activeExp.metrics.validInputRateControl, a: activeExp.metrics.validInputRateAi },
                  { label: '误触率', c: activeExp.metrics.misTouchRateControl, a: activeExp.metrics.misTouchRateAi },
                  { label: '语音CER', c: activeExp.metrics.cerControl, a: activeExp.metrics.cerAi },
                ].map((bar, idx) => {
                  const xBase = 32 + idx * 92;
                  const hC = (bar.c / 100) * 115;
                  const hA = (bar.a / 100) * 115;
                  return (
                    <g key={bar.label}>
                      <motion.rect
                        x={xBase}
                        width="24"
                        rx="4"
                        fill="#839BB0"
                        initial={isStatic ? false : { y: 135, height: 0 }}
                        animate={{ y: 135 - hC, height: hC }}
                        transition={{ duration: durationChart, ease: MOTION_EASING }}
                      />
                      <motion.rect
                        x={xBase + 28}
                        width="24"
                        rx="4"
                        fill="#397D76"
                        initial={isStatic ? false : { y: 135, height: 0 }}
                        animate={{ y: 135 - hA, height: hA }}
                        transition={{ duration: durationChart, ease: MOTION_EASING }}
                      />
                      <text x={xBase + 26} y="155" textAnchor="middle" fontSize="10" fill="var(--sw-text)">
                        {bar.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Interactive Confusion Matrix */}
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <h3 className="text-sm font-bold">三类意图混淆矩阵 (DEMO %)</h3>
              <p className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                点击单元格查看明细（有效点击 / 偏移补偿 / 震颤回弹）
              </p>
              <div className="grid grid-cols-3 gap-1.5 pt-1 font-mono text-center">
                {cm.flat().map((val, i) => {
                  const active = selectedCmIdx === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedCmIdx(i)}
                      className="py-2.5 rounded-lg font-bold text-sm cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--sw-tech-nav)'
                          : val > 50
                            ? 'rgba(57, 125, 118, 0.25)'
                            : 'var(--sw-surface)',
                        color: active ? '#FFFFFF' : 'var(--sw-text)',
                        border: active ? '2px solid #397D76' : '1px solid var(--sw-tech-border)',
                      }}
                    >
                      {val}%
                    </button>
                  );
                })}
              </div>
              {selectedCmIdx !== null && (
                <p className="text-[11px] pt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                  样本明细：{['有效点击', '偏移补偿', '震颤回弹'][Math.floor(selectedCmIdx / 3)]} → 预测 {['有效点击', '偏移补偿', '震颤回弹'][selectedCmIdx % 3]} ({cm.flat()[selectedCmIdx]}%，DEMO_SIMULATED)
                </p>
              )}
            </div>

            {/* Animated ROC Curve */}
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <h3 className="text-sm font-bold">意图分类 ROC 曲线 (AUC 0.96)</h3>
              <svg viewBox="0 0 240 160" className="w-full h-40">
                <rect x="30" y="15" width="180" height="120" fill="none" stroke="var(--sw-tech-border)" />
                <line x1="30" y1="135" x2="210" y2="15" stroke="#839BB0" strokeDasharray="4 4" />
                <motion.path
                  key={activeExp.id}
                  d="M30 135 Q 42 26 210 15"
                  fill="none"
                  stroke="#397D76"
                  strokeWidth="3"
                  initial={isStatic ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: durationChart, ease: MOTION_EASING }}
                />
                <text x="120" y="152" textAnchor="middle" fontSize="10" fill="var(--sw-text-secondary)">
                  False Positive Rate (FPR)
                </text>
              </svg>
            </div>

            {/* SVG Boxplot Distribution (Offset / Error px) */}
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <h3 className="text-sm font-bold">触控偏移残差箱线图 (px · DEMO)</h3>
              <svg viewBox="0 0 240 160" className="w-full h-40" role="img" aria-label="触控偏移分布箱线图">
                <line x1="36" y1="20" x2="36" y2="132" stroke="var(--sw-tech-border)" />
                <line x1="36" y1="132" x2="220" y2="132" stroke="var(--sw-tech-border)" />
                {/* Baseline Boxplot */}
                <line x1="85" y1="30" x2="85" y2="115" stroke="#839BB0" strokeWidth="2" />
                <rect x="65" y="48" width="40" height="46" rx="3" fill="rgba(131,155,176,0.3)" stroke="#839BB0" strokeWidth="2" />
                <line x1="65" y1="68" x2="105" y2="68" stroke="#839BB0" strokeWidth="2.5" />
                <circle cx="85" cy="24" r="3.5" fill="#B83D3D" />
                <text x="85" y="148" textAnchor="middle" fontSize="10" fill="var(--sw-text)">传统基线</text>
                {/* AI Compensated Boxplot */}
                <line x1="165" y1="78" x2="165" y2="122" stroke="#397D76" strokeWidth="2" />
                <rect x="145" y="90" width="40" height="24" rx="3" fill="rgba(57,125,118,0.28)" stroke="#397D76" strokeWidth="2" />
                <line x1="145" y1="103" x2="185" y2="103" stroke="#397D76" strokeWidth="2.5" />
                <circle cx="165" cy="68" r="3" fill="#E8B36C" />
                <text x="165" y="148" textAnchor="middle" fontSize="10" fill="var(--sw-text)">AI个体适配</text>
              </svg>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};

/* ============================================================
   2. User Interaction Datasets Management
   ============================================================ */
export const DatasetsManagementPage: React.FC = () => {
  const { datasets, updateDatasetSplit, deleteDatasetEntry } = useAppStore();
  const [consentFilter, setConsentFilter] = useState<'all' | DatasetEntry['consentStatus']>('all');

  const filtered = datasets.filter((d) =>
    consentFilter === 'all' ? true : d.consentStatus === consentFilter
  );

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar sourceLabel="用户交互数据管理 · 严格隐藏真实姓名、联系方式与健康信息，仅支持对已授权匿名样本进行训练/验证/测试集划分与合规清理。" />

        <div className="sw-tech-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', '全部匿名数据集'],
                ['authorized', '已完全授权'],
                ['partial', '部分授权'],
                ['revoked', '已撤回（待删除）'],
              ] as const
            ).map(([f, label]) => (
              <TouchButton
                key={f}
                size="compact"
                variant={consentFilter === f ? 'tech' : 'secondary'}
                onClick={() => setConsentFilter(f)}
              >
                {label}
              </TouchButton>
            ))}
          </div>
        </div>

        <section className="sw-tech-card p-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                <th className="py-2.5 px-3">匿名编号</th>
                <th className="py-2.5 px-3">授权状态</th>
                <th className="py-2.5 px-3">触控/语音样本数</th>
                <th className="py-2.5 px-3">质量与标注</th>
                <th className="py-2.5 px-3">数据集划分</th>
                <th className="py-2.5 px-3">用途说明</th>
                <th className="py-2.5 px-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--sw-tech-border)' }}>
              {filtered.map((ds) => (
                <tr key={ds.id}>
                  <td className="py-3 px-3 font-mono font-bold">{ds.anonymousUser}</td>
                  <td className="py-3 px-3">
                    {ds.consentStatus === 'authorized'
                      ? '✓ 已授权'
                      : ds.consentStatus === 'partial'
                        ? '部分授权'
                        : '✕ 已撤回'}
                  </td>
                  <td className="py-3 px-3 font-mono">
                    {ds.touchSamples} / {ds.voiceSamples}
                  </td>
                  <td className="py-3 px-3">
                    {ds.qualityStatus} · {ds.annotationStatus}
                  </td>
                  <td className="py-3 px-3">
                    <select
                      aria-label={`${ds.anonymousUser} 数据集划分`}
                      value={ds.split}
                      onChange={(e) => updateDatasetSplit(ds.id, e.target.value as DatasetEntry['split'])}
                      className="px-2 py-1 rounded border font-mono text-xs"
                      style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
                    >
                      <option value="train">训练集 (train)</option>
                      <option value="val">验证集 (val)</option>
                      <option value="test">测试集 (test)</option>
                      <option value="unassigned">未分配</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 max-w-xs">{ds.purpose}</td>
                  <td className="py-3 px-3">
                    <TouchButton
                      size="compact"
                      variant="danger"
                      onClick={() => deleteDatasetEntry(ds.id)}
                      icon={<Trash2 className="w-3.5 h-3.5" />}
                    >
                      清理
                    </TouchButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </AppShell>
  );
};

/* ============================================================
   3. Teacher Management Portal
   ============================================================ */
export const TeacherManagementPage: React.FC = () => {
  const [students, setStudents] = useState([
    { id: 'SW-U014', name: '林同学（已授权可见）', mode: '智能触控 + 语音', examExtraMins: 15, taskStatus: '已完成二次函数练习', feedback: '公式结构表达清晰，建议继续保持' },
    { id: 'SW-U027', name: '周同学（已授权可见）', mode: '开关扫描 + 语音', examExtraMins: 20, taskStatus: '进行中（2/3题）', feedback: '已协助配置 1300ms 扫描步频' },
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [publishedTasks, setPublishedTasks] = useState(['九年级二次方程独立表达测验', '牛顿第二定律概念梳理']);

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-5">
        <DemoNoticeBar sourceLabel="特教与融合教育教师管理端 · 仅展示经学生授权的必要学习支持信息，禁止疾病程度排名或能力歧视性比较。" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-8 sw-tech-card p-5 space-y-4">
            <h2 className="text-lg font-bold">学生无障碍配置协助与合理便利设置</h2>
            <div className="space-y-3">
              {students.map((st, idx) => (
                <div key={st.id} className="p-4 rounded-[12px] border space-y-2.5" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-base">
                      {st.name} <span className="font-mono text-xs opacity-70">({st.id})</span>
                    </span>
                    <span className="text-xs font-semibold" style={{ color: 'var(--sw-primary)' }}>
                      常用交互：{st.mode}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span>学习进度：{st.taskStatus}</span>
                    <label className="inline-flex items-center gap-2">
                      <span>按规则延长答题时间：</span>
                      <input
                        type="number"
                        min={0}
                        max={45}
                        step={5}
                        value={st.examExtraMins}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setStudents((list) =>
                            list.map((item, i) => (i === idx ? { ...item, examExtraMins: val } : item))
                          );
                        }}
                        className="w-16 px-2 py-1 rounded border font-mono"
                        style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-surface)' }}
                      />
                      <span>分钟</span>
                    </label>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                    教师反馈：{st.feedback}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-4 sw-tech-card p-5 space-y-4">
            <h2 className="text-lg font-bold">发布无障碍学习与测验任务</h2>
            <div className="space-y-2.5">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="输入新任务标题..."
                className="w-full min-h-[44px] px-3 rounded-[10px] border text-sm"
                style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
              />
              <TouchButton
                size="compact"
                variant="tech"
                className="w-full"
                onClick={() => {
                  if (!newTaskTitle.trim()) return;
                  setPublishedTasks((t) => [newTaskTitle.trim(), ...t]);
                  setNewTaskTitle('');
                }}
              >
                发布给已授权班级学生
              </TouchButton>
            </div>
            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--sw-tech-border)' }}>
              <p className="text-xs font-bold">已发布任务列表</p>
              {publishedTasks.map((t) => (
                <div key={t} className="p-2.5 rounded-lg text-xs" style={{ backgroundColor: 'var(--sw-bg)' }}>
                  • {t}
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
   4. Exam Security Audit Center
   ============================================================ */
export const AuditCenterPage: React.FC = () => {
  const { auditLogs, reviewAuditLog } = useAppStore();
  const [catFilter, setCatFilter] = useState<'all' | AuditLogEntry['eventCategory']>('all');
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  const catLabels: Record<AuditLogEntry['eventCategory'], string> = {
    normal: '普通操作事件',
    system_fault: '系统故障/降级',
    repeat_tap: '重复触碰过滤',
    involuntary_pending: '非自主动作待确认',
    manual_check: '需人工核查事件',
  };

  const visibleLogs = auditLogs.filter((l) => (catFilter === 'all' ? true : l.eventCategory === catFilter));

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar sourceLabel="答题安全审计中心 · 严禁仅依据运动障碍学生的非自主动作、震颤连击或语音特征自动判定作弊，所有异常均需人工结合上下文复核。" />

        <div className="sw-tech-card p-4 flex flex-wrap gap-2">
          <TouchButton
            size="compact"
            variant={catFilter === 'all' ? 'tech' : 'secondary'}
            onClick={() => setCatFilter('all')}
          >
            全部日志 ({auditLogs.length})
          </TouchButton>
          {(Object.keys(catLabels) as AuditLogEntry['eventCategory'][]).map((k) => (
            <TouchButton
              key={k}
              size="compact"
              variant={catFilter === k ? 'tech' : 'secondary'}
              onClick={() => setCatFilter(k)}
            >
              {catLabels[k]}
            </TouchButton>
          ))}
        </div>

        <div className="space-y-3">
          {visibleLogs.map((log) => (
            <div key={log.id} className="sw-tech-card p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold">
                  {log.timestamp} · {log.anonymousStudent} · {log.examTitle}
                </span>
                <span
                  className="font-semibold inline-flex items-center gap-1"
                  style={{
                    color: log.needsManualReview ? 'var(--sw-warning)' : 'var(--sw-success)',
                  }}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {catLabels[log.eventCategory]} · {log.needsManualReview ? '待人工复核' : '已核验'}
                </span>
              </div>
              <p className="text-sm">
                <strong>输入方式：</strong>{log.inputMode} · <strong>对象：</strong>{log.targetObject}
              </p>
              <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                系统处理：{log.systemResult}
              </p>
              {log.reviewerNote && (
                <p className="text-xs p-2.5 rounded-lg" style={{ backgroundColor: 'var(--sw-surface-soft)' }}>
                  复核备注：{log.reviewerNote}
                </p>
              )}
              {log.needsManualReview && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <input
                    type="text"
                    value={noteDraft[log.id] ?? ''}
                    onChange={(e) => setNoteDraft((d) => ({ ...d, [log.id]: e.target.value }))}
                    placeholder="填写人工复核说明..."
                    className="flex-1 min-w-[220px] min-h-[40px] px-3 rounded-lg border text-xs"
                    style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
                  />
                  <TouchButton
                    size="compact"
                    variant="primary"
                    onClick={() =>
                      reviewAuditLog(log.id, noteDraft[log.id]?.trim() || '经人工核实属于辅助输入正常现象，非违规行为。')
                    }
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    完成人工复核
                  </TouchButton>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

/* ============================================================
   5. AI Model Management & System Settings
   ============================================================ */
export const ModelManagementPage: React.FC = () => {
  const [selectedModelId, setSelectedModelId] = useState(DEMO_MODELS[0].id);
  const [activeVersions, setActiveVersions] = useState<Record<string, string>>({});
  const selected = DEMO_MODELS.find((m) => m.id === selectedModelId) ?? DEMO_MODELS[0];

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto space-y-4">
        <DemoNoticeBar sourceLabel="AI 模型管理中心 · 明确区分浏览器端实时模拟引擎与待接入后端的接口模型，不虚构未执行的训练过程。" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-3">
            {DEMO_MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModelId(m.id)}
                className="w-full sw-tech-card p-4 text-left cursor-pointer space-y-1.5"
                style={{
                  borderColor: selectedModelId === m.id ? 'var(--sw-primary)' : 'var(--sw-tech-border)',
                  borderWidth: selectedModelId === m.id ? '2px' : '1px',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-base">{m.name}</span>
                  <span className="font-mono text-xs">{activeVersions[m.id] ?? m.version}</span>
                </div>
                <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                  来源：{m.source}
                </p>
                <p className="text-xs font-mono">
                  环境：{m.deployEnv} · {m.validationState}
                </p>
              </button>
            ))}
          </div>

          <section className="lg:col-span-5 sw-tech-card p-5 space-y-4">
            <h2 className="text-lg font-bold">模型详情与版本控制（模拟）</h2>
            <dl className="space-y-2 text-xs">
              <div className="py-1.5 border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>模型体积</dt>
                <dd className="font-mono font-bold">{selected.sizeLabel}</dd>
              </div>
              <div className="py-1.5 border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>输入特征格式</dt>
                <dd>{selected.inputFeatures}</dd>
              </div>
              <div className="py-1.5 border-b" style={{ borderColor: 'var(--sw-tech-border)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>输出格式</dt>
                <dd>{selected.outputClasses}</dd>
              </div>
            </dl>
            <div className="grid grid-cols-2 gap-2.5">
              {selected.metrics.map((mt) => (
                <div key={mt.label} className="p-3 rounded-lg" style={{ backgroundColor: 'var(--sw-bg)' }}>
                  <span className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>{mt.label}</span>
                  <p className="font-mono font-bold text-base mt-0.5">{mt.value}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <TouchButton
                size="compact"
                variant="tech"
                onClick={() =>
                  setActiveVersions((v) => ({
                    ...v,
                    [selected.id]: `${selected.version} (已模拟切换)`,
                  }))
                }
              >
                切换模拟版本
              </TouchButton>
              <TouchButton
                size="compact"
                variant="secondary"
                onClick={() =>
                  setActiveVersions((v) => ({
                    ...v,
                    [selected.id]: `${selected.version} (已回滚基线)`,
                  }))
                }
              >
                回滚至基线版本（模拟）
              </TouchButton>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};

export const SystemSettingsPage: React.FC = () => {
  const { networkStatus, setNetworkStatus, aiEngineStatus, setAiEngineStatus } = useAppStore();
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="sw-tech-card p-6 space-y-4">
          <h2 className="text-xl font-bold">系统运行环境与降级演练设置</h2>
          <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
            用于验证平台在弱网/离线、或 AI 推理服务不可用时的优雅降级能力（确保学生基础输入永不中断）。
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)' }}>
              <p className="font-bold text-sm">网络连接模拟</p>
              <TouchButton
                size="compact"
                variant={networkStatus === 'online' ? 'primary' : 'danger'}
                onClick={() => setNetworkStatus(networkStatus === 'online' ? 'offline_demo' : 'online')}
              >
                {networkStatus === 'online' ? '当前：在线模式（点击模拟断网）' : '当前：离线缓存模式（点击恢复）'}
              </TouchButton>
            </div>
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)' }}>
              <p className="font-bold text-sm">AI 模型服务可用性模拟</p>
              <TouchButton
                size="compact"
                variant={aiEngineStatus === 'ready' ? 'primary' : 'danger'}
                onClick={() => setAiEngineStatus(aiEngineStatus === 'ready' ? 'degraded_fallback' : 'ready')}
              >
                {aiEngineStatus === 'ready' ? '当前：AI服务正常（点击模拟降级）' : '当前：降级基础输入（点击恢复）'}
              </TouchButton>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
