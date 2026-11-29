import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  Plus,
  RotateCcw,
  Sigma,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { getPresetFormulaSamples, parseSubjectFormula } from '../../engine/formulaSemantic';
import { FormulaParseResult } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { KaTeXFormula, TouchButton } from '../../components/common/DesignSystemPrimitives';

type SubjectTab = 'math' | 'physics' | 'chemistry';

interface FormulaNodeItem {
  id: string;
  label: string;
  latex: string;
}

const SYMBOL_PALETTE: Record<
  SubjectTab,
  Array<{ label: string; latex: string; hint: string }>
> = {
  math: [
    { label: '分数 a/b', latex: '\\frac{a}{b}', hint: '分式结构' },
    { label: '根号 √x', latex: '\\sqrt{x}', hint: '二次根式' },
    { label: '指数 x²', latex: 'x^{2}', hint: '上标幂次' },
    { label: '下标 x₁', latex: 'x_{1}', hint: '变量下标' },
    { label: '求和 ∑', latex: '\\sum_{i=1}^{n}', hint: '累加符号' },
    { label: '积分 ∫', latex: '\\int_{a}^{b}', hint: '定积分' },
    { label: '极限 lim', latex: '\\lim_{x \\to 0}', hint: '极限符号' },
    { label: '对数 log', latex: '\\log_{a}{x}', hint: '对数结构' },
    { label: '正弦 sin', latex: '\\sin{\\theta}', hint: '三角函数' },
    { label: '集合 ∈', latex: 'x \\in \\mathbb{R}', hint: '集合关系' },
    { label: '矩阵 [ ]', latex: '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}', hint: '2×2矩阵' },
    { label: '加减 ±', latex: '\\pm', hint: '正负号' },
  ],
  physics: [
    { label: '矢量 F⃗', latex: '\\vec{F}', hint: '力矢量' },
    { label: '合外力', latex: 'F = m \\cdot a', hint: '牛顿第二定律' },
    { label: '速度 v', latex: 'v = \\frac{\\Delta x}{\\Delta t}', hint: '平均速度' },
    { label: '加速度 a', latex: 'a = \\frac{\\Delta v}{\\Delta t}', hint: '加速度' },
    { label: '功 W', latex: 'W = F \\cdot s \\cdot \\cos{\\theta}', hint: '恒力做功' },
    { label: '欧姆定律', latex: 'I = \\frac{U}{R}', hint: '电学公式' },
    { label: '希腊字母 α', latex: '\\alpha', hint: 'Alpha' },
    { label: '希腊字母 θ', latex: '\\theta', hint: 'Theta' },
    { label: '增量 Δ', latex: '\\Delta', hint: '变化量' },
    { label: '单位 m/s²', latex: '\\mathrm{m/s^2}', hint: '加速度单位' },
  ],
  chemistry: [
    { label: '水 H₂O', latex: '\\mathrm{H_2O}', hint: '分子式' },
    { label: '二氧化碳', latex: '\\mathrm{CO_2}', hint: '分子式' },
    { label: '反应箭头 →', latex: '\\longrightarrow', hint: '反应生成' },
    { label: '加热条件', latex: '\\xrightarrow{\\Delta}', hint: '加热反应' },
    { label: '通电条件', latex: '\\xrightarrow{\\text{通电}}', hint: '通电分解' },
    { label: '气体符号 ↑', latex: '\\uparrow', hint: '气体放出' },
    { label: '沉淀符号 ↓', latex: '\\downarrow', hint: '沉淀生成' },
    { label: '氢离子 H⁺', latex: '\\mathrm{H^+}', hint: '阳离子' },
    { label: '硫酸根 SO₄²⁻', latex: '\\mathrm{SO_4^{2-}}', hint: '阴离子' },
    { label: '化学下标', latex: '_{2}', hint: '原子个数' },
  ],
};

const QUICK_KEYS = ['x', 'y', '0', '1', '2', '3', '+', '-', '=', '(', ')'];

export const FormulaEditorPage: React.FC = () => {
  const { settings, appendToDocument, navigate, addExpressionRecord } = useAppStore();
  const [subject, setSubject] = useState<SubjectTab>('math');
  const [nodes, setNodes] = useState<FormulaNodeItem[]>([
    { id: 'n1', label: '平方项 x²', latex: 'x^{2}' },
    { id: 'n2', label: '加号 +', latex: '+' },
    { id: 'n3', label: '一次项 2x', latex: '2x' },
    { id: 'n4', label: '减号 -', latex: '-' },
    { id: 'n5', label: '常数 3', latex: '3' },
    { id: 'n6', label: '等号 =', latex: '=' },
    { id: 'n7', label: '常数 0', latex: '0' },
  ]);
  const [nodeHistory, setNodeHistory] = useState<FormulaNodeItem[][]>([]);
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);

  // Voice-to-Formula Semantic State
  const [spokenInput, setSpokenInput] = useState('x平方加二x减三等于零');
  const [parseResult, setParseResult] = useState<FormulaParseResult>(() =>
    parseSubjectFormula('x平方加二x减三等于零', 'math')
  );
  const [insertedNotice, setInsertedNotice] = useState('');
  const [showParseSteps, setShowParseSteps] = useState(false);

  const fullLatex = nodes.map((n) => n.latex).join(' ');

  const pushNodes = (next: FormulaNodeItem[]) => {
    setNodeHistory((h) => [...h.slice(-15), nodes]);
    setNodes(next);
  };

  const insertNode = (label: string, latex: string) => {
    const newNode: FormulaNodeItem = {
      id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label,
      latex,
    };
    const next = [...nodes];
    const insertPos = Math.min(next.length, activeNodeIdx + 1);
    next.splice(insertPos, 0, newNode);
    pushNodes(next);
    setActiveNodeIdx(insertPos);
  };

  const updateCurrentNodeLatex = (nextLatex: string) => {
    const next = nodes.map((n, idx) =>
      idx === activeNodeIdx ? { ...n, latex: nextLatex } : n
    );
    pushNodes(next);
  };

  const deleteCurrentNode = () => {
    if (nodes.length === 0) return;
    const next = nodes.filter((_, idx) => idx !== activeNodeIdx);
    pushNodes(next);
    setActiveNodeIdx(Math.max(0, activeNodeIdx - 1));
  };

  const handleUndo = () => {
    if (nodeHistory.length === 0) return;
    const prev = nodeHistory[nodeHistory.length - 1];
    setNodeHistory((h) => h.slice(0, -1));
    setNodes(prev);
    setActiveNodeIdx((idx) => Math.min(idx, Math.max(0, prev.length - 1)));
  };

  const handleVoiceParse = (textToParse = spokenInput) => {
    const res = parseSubjectFormula(textToParse, subject);
    setParseResult(res);
  };

  const applyParsedFormulaToNodes = () => {
    const converted: FormulaNodeItem[] = parseResult.tokens.map((t, idx) => ({
      id: `p-${idx}-${Date.now()}`,
      label: t.symbol,
      latex: t.normalized,
    }));
    if (converted.length > 0) {
      pushNodes(converted);
      setActiveNodeIdx(0);
    }
  };

  const handleConfirmToDocument = () => {
    const expr = fullLatex || parseResult.latex;
    appendToDocument(`\n[公式] ${expr}\n`);
    addExpressionRecord({
      title: `${subject === 'math' ? '数学' : subject === 'physics' ? '物理' : '化学'}公式表达`,
      type: '学科公式',
      preview: expr,
    });
    setInsertedNotice('已确认并插入到你的智能输入文档中');
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-5">
        {insertedNotice && (
          <div
            role="status"
            className="sw-card p-4 flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: 'var(--sw-success)', backgroundColor: 'var(--sw-surface-soft)' }}
          >
            <span className="font-semibold inline-flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--sw-success)' }} />
              {insertedNotice}
            </span>
            <TouchButton size="compact" variant="primary" onClick={() => navigate('student-workbench')}>
              前往输入工作台查看
            </TouchButton>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Subject Symbol Navigation */}
          <section aria-label="学科符号库" className="lg:col-span-4 sw-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sigma className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
                <span>学科符号与结构模板</span>
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="选择学科">
              {(
                [
                  ['math', '数学'],
                  ['physics', '物理'],
                  ['chemistry', '化学'],
                ] as const
              ).map(([id, label]) => (
                <TouchButton
                  key={id}
                  size="compact"
                  variant={subject === id ? 'primary' : 'secondary'}
                  selected={subject === id}
                  onClick={() => setSubject(id)}
                >
                  {label}
                </TouchButton>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {SYMBOL_PALETTE[subject].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => insertNode(item.label, item.latex)}
                  className="min-h-[60px] p-3 rounded-[12px] border text-left hover:opacity-90 cursor-pointer flex flex-col justify-between"
                  style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
                >
                  <span className="font-bold text-base">{item.label}</span>
                  <span className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                    {item.hint}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Center: Structured Node-Based Formula Editor */}
          <section aria-label="结构化公式编辑区" className="lg:col-span-4 sw-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">结构化公式节点编辑</h2>
              <TouchButton
                size="compact"
                variant="secondary"
                disabled={nodeHistory.length === 0}
                onClick={handleUndo}
                icon={<Undo2 className="w-4 h-4" />}
              >
                撤销
              </TouchButton>
            </div>

            {/* Live Rendered Preview Box */}
            <div
              className="min-h-[116px] p-5 rounded-[14px] border flex items-center justify-center overflow-x-auto"
              style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-bg)' }}
            >
              <div className="text-2xl sm:text-3xl">
                <KaTeXFormula latex={fullLatex || 'x'} displayMode />
              </div>
            </div>

            {/* Clickable Structural Nodes */}
            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                点击节点切换编辑位置（无需精确光标拖动）：
              </p>
              <div className="flex flex-wrap gap-2">
                {nodes.map((node, idx) => {
                  const active = idx === activeNodeIdx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveNodeIdx(idx)}
                      className="min-h-[48px] px-3.5 py-2 rounded-[10px] border text-sm font-semibold cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--sw-primary)' : 'var(--sw-surface-soft)',
                        color: active ? '#FFFFFF' : 'var(--sw-text)',
                        borderColor: active ? 'var(--sw-accent)' : 'var(--sw-border)',
                      }}
                    >
                      {node.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Node Edit & Navigation Controls */}
            {nodes[activeNodeIdx] && (
              <div className="p-3.5 rounded-[12px] border space-y-3" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
                <label htmlFor="active-node-latex" className="block text-xs font-semibold">
                  当前选中节点：{nodes[activeNodeIdx].label}（可直接修改结构内容）
                </label>
                <input
                  id="active-node-latex"
                  type="text"
                  value={nodes[activeNodeIdx].latex}
                  onChange={(e) => updateCurrentNodeLatex(e.target.value)}
                  className="w-full min-h-[46px] px-3 rounded-[10px] border font-mono text-base"
                  style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface)' }}
                />
                <div className="flex flex-wrap gap-2">
                  <TouchButton
                    size="compact"
                    variant="secondary"
                    disabled={activeNodeIdx === 0}
                    onClick={() => setActiveNodeIdx((i) => Math.max(0, i - 1))}
                    icon={<ArrowLeft className="w-4 h-4" />}
                  >
                    上一个节点
                  </TouchButton>
                  <TouchButton
                    size="compact"
                    variant="secondary"
                    disabled={activeNodeIdx >= nodes.length - 1}
                    onClick={() => setActiveNodeIdx((i) => Math.min(nodes.length - 1, i + 1))}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    下一个节点
                  </TouchButton>
                  <TouchButton
                    size="compact"
                    variant="danger"
                    onClick={deleteCurrentNode}
                    icon={<Trash2 className="w-4 h-4" />}
                  >
                    删除节点
                  </TouchButton>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <TouchButton
                variant="primary"
                size="standard"
                className="flex-1"
                onClick={handleConfirmToDocument}
                icon={<CheckCircle2 className="w-5 h-5" />}
              >
                确认并插入文档
              </TouchButton>
              <TouchButton
                variant="secondary"
                size="standard"
                onClick={() => pushNodes([])}
                icon={<RotateCcw className="w-5 h-5" />}
              >
                清空
              </TouchButton>
            </div>
          </section>

          {/* Right: AI Voice-to-Formula Semantic Conversion */}
          <section aria-label="AI语音转公式" className="lg:col-span-4 sw-card p-5 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
              <span>AI 口述转学科公式</span>
            </h2>
            <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              直接说出或输入口语表达（例如“x平方加二x减三等于零”），系统仅转换你明确表达的公式，不会擅自解题。
            </p>

            <div className="space-y-2">
              <label htmlFor="voice-formula-input" className="block text-sm font-semibold">
                口述 / 文本表达内容
              </label>
              <input
                id="voice-formula-input"
                type="text"
                value={spokenInput}
                onChange={(e) => setSpokenInput(e.target.value)}
                className="w-full min-h-[50px] px-3.5 rounded-[12px] border text-base"
                style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
              />
              <div className="flex flex-wrap gap-2">
                <TouchButton
                  size="compact"
                  variant="primary"
                  onClick={() => handleVoiceParse()}
                  icon={<Mic className="w-4 h-4" />}
                >
                  智能转换公式
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="soft"
                  onClick={() => navigate('research-semantic-engine')}
                >
                  查看语法树(科研视角)
                </TouchButton>
              </div>
            </div>

            {/* Preset Samples */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                常见口述示例（点击即转换）：
              </p>
              <div className="flex flex-col gap-1.5">
                {getPresetFormulaSamples().map((sample) => (
                  <button
                    key={sample.input}
                    type="button"
                    onClick={() => {
                      setSubject(sample.subject);
                      setSpokenInput(sample.input);
                      setParseResult(parseSubjectFormula(sample.input, sample.subject));
                    }}
                    className="min-h-[42px] px-3 py-2 rounded-[10px] border text-left text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Student-friendly Conversion Result & Confirm */}
            <div className="p-4 rounded-[12px] border space-y-3" style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-surface-soft)' }}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">转换结果预览</span>
                <span className="font-mono">置信度 {(parseResult.confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="p-3 rounded-lg text-center text-xl overflow-x-auto" style={{ backgroundColor: 'var(--sw-surface)' }}>
                <KaTeXFormula latex={parseResult.latex} displayMode />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
                <span>转换路径：原始口述 → 学科词元 ({parseResult.tokens.length}项) → 结构树 → 等待确认</span>
                <button
                  type="button"
                  onClick={() => setShowParseSteps((v) => !v)}
                  className="font-semibold underline cursor-pointer shrink-0"
                  style={{ color: 'var(--sw-primary)' }}
                >
                  {showParseSteps ? '收起解析过程' : '查看口述解析过程'}
                </button>
              </div>
              {showParseSteps && (
                <div className="p-3 rounded-lg border space-y-2 text-xs" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface)' }}>
                  <p className="font-semibold">逐词元映射明细（系统不擅自替用户补全或解题）：</p>
                  <div className="flex flex-wrap gap-1.5">
                    {parseResult.tokens.map((tk, i) => (
                      <span
                        key={`${tk.raw}-${i}`}
                        className="px-2 py-1 rounded border font-mono"
                        style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
                      >
                        {tk.raw} → {tk.normalized}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <TouchButton
                size="compact"
                variant="primary"
                className="w-full"
                onClick={applyParsedFormulaToNodes}
                icon={<Plus className="w-4 h-4" />}
              >
                载入结构编辑器确认
              </TouchButton>
            </div>
          </section>
        </div>

        {/* Bottom Common Symbols Quick Keyboard */}
        <section aria-label="常用符号快捷键盘" className="sw-card p-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {QUICK_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => insertNode(k, k)}
                style={{
                  minWidth: `${Math.max(54, settings.keySizePx - 8)}px`,
                  minHeight: `${Math.max(54, settings.keySizePx - 8)}px`,
                  backgroundColor: 'var(--sw-bg)',
                  borderColor: 'var(--sw-border)',
                }}
                className="px-3 rounded-[12px] border-2 text-lg font-bold font-mono cursor-pointer active:scale-95"
              >
                {k}
              </button>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
};
