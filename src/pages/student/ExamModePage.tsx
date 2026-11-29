import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  Save,
  ShieldAlert,
  Sigma,
  Undo2,
} from 'lucide-react';
import { DEMO_EXAM_TASK } from '../../services/mockData';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { KaTeXFormula, StatusNotice, TouchButton } from '../../components/common/DesignSystemPrimitives';

export const ExamModePage: React.FC = () => {
  const {
    settings,
    networkStatus,
    examAnswers,
    examFlagged,
    examSubmitted,
    setExamAnswer,
    toggleExamFlag,
    submitExamNow,
    resetExamDemo,
    navigate,
  } = useAppStore();

  const [started, setStarted] = useState(false);
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(DEMO_EXAM_TASK.durationMinutes * 60);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [answerHistory, setAnswerHistory] = useState<Record<string, string[]>>({});
  const [voiceDraft, setVoiceDraft] = useState('');

  useEffect(() => {
    if (!started || examSubmitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, examSubmitted]);

  const questions = DEMO_EXAM_TASK.questions;
  const currentQ = questions[activeQIdx];
  const answeredCount = questions.filter((q) => (examAnswers[q.id] ?? '').trim().length > 0).length;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const updateAnswerWithUndo = (qId: string, nextVal: string) => {
    const prev = examAnswers[qId] ?? '';
    setAnswerHistory((h) => ({
      ...h,
      [qId]: [...(h[qId] ?? []).slice(-12), prev],
    }));
    setExamAnswer(qId, nextVal);
  };

  const undoQuestion = (qId: string) => {
    const stack = answerHistory[qId] ?? [];
    if (stack.length === 0) return;
    const prev = stack[stack.length - 1];
    setAnswerHistory((h) => ({ ...h, [qId]: stack.slice(0, -1) }));
    setExamAnswer(qId, prev);
  };

  // Pre-Exam Rules & Boundaries Screen
  if (!started) {
    return (
      <AppShell>
        <div className="max-w-4xl mx-auto space-y-5">
          <section className="sw-card p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--sw-primary)' }}>
                  独立答题模式 · 辅助表达与安全隔离
                </p>
                <h2 className="text-2xl font-bold mt-1">{DEMO_EXAM_TASK.title}</h2>
              </div>
              <span className="font-mono text-base font-bold px-3 py-1.5 rounded-lg border" style={{ borderColor: 'var(--sw-border)' }}>
                限时 {DEMO_EXAM_TASK.durationMinutes} 分钟
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-success)', backgroundColor: 'var(--sw-surface-soft)' }}>
                <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--sw-success)' }}>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>已允许的无障碍辅助功能</span>
                </h3>
                <ul className="text-sm space-y-1.5">
                  {DEMO_EXAM_TASK.allowedTools.map((t) => (
                    <li key={t}>· {t}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-error)', backgroundColor: 'var(--sw-bg)' }}>
                <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--sw-error)' }}>
                  <Lock className="w-5 h-5" />
                  <span>本模式已严格禁用的功能</span>
                </h3>
                <ul className="text-sm space-y-1.5" style={{ color: 'var(--sw-text-secondary)' }}>
                  {DEMO_EXAM_TASK.disabledTools.map((t) => (
                    <li key={t}>· {t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-[12px] border space-y-2 text-sm" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
              <p className="font-bold">答题规则与合规声明</p>
              {DEMO_EXAM_TASK.rules.map((r) => (
                <p key={r} style={{ color: 'var(--sw-text-secondary)' }}>• {r}</p>
              ))}
              <p className="font-mono text-xs pt-1">
                当前适配参数：按键 {settings.keySizePx}px · 防抖 {settings.debounceMs}ms · 数据本地自动缓存 · 网络状态：{networkStatus === 'online' ? '正常' : '离线缓存'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <TouchButton
                variant="primary"
                size="large"
                onClick={() => setStarted(true)}
                icon={<ClipboardCheck className="w-6 h-6" />}
              >
                我已了解规则，开始独立答题
              </TouchButton>
              <TouchButton
                variant="secondary"
                size="standard"
                onClick={() => navigate('student-home')}
              >
                返回首页
              </TouchButton>
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  // Submitted Confirmation View
  if (examSubmitted) {
    return (
      <AppShell>
        <div className="max-w-2xl mx-auto sw-card p-8 text-center space-y-5">
          <CheckCircle2 className="w-14 h-14 mx-auto" style={{ color: 'var(--sw-success)' }} />
          <h2 className="text-2xl font-bold">已完成交卷并保存答卷</h2>
          <p className="text-base" style={{ color: 'var(--sw-text-secondary)' }}>
            本次已完成作答 {answeredCount} / {questions.length} 题，答卷内容已本地持久化存档。
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <TouchButton
              variant="primary"
              onClick={() => {
                resetExamDemo();
                setStarted(false);
              }}
            >
              重新演示答题流程
            </TouchButton>
            <TouchButton variant="secondary" onClick={() => navigate('student-home')}>
              返回学生首页
            </TouchButton>
          </div>
        </div>
      </AppShell>
    );
  }

  // Active Low-Distraction Exam Workspace
  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Top Exam Status Bar */}
        <section className="sw-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{DEMO_EXAM_TASK.title}</h2>
            <p className="text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
              仅辅助表达已有知识 · AI问答与自动解题已彻底隔离
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-base font-bold px-3 py-1.5 rounded-lg" style={{ backgroundColor: 'var(--sw-surface-soft)' }}>
              <Clock className="w-4 h-4" />
              剩余 {formatTime(secondsLeft)}
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--sw-success)' }}>
              <Save className="w-4 h-4 inline mr-1" />
              本地自动保存
            </span>
            <TouchButton
              size="compact"
              variant="danger"
              onClick={() => setConfirmSubmitOpen(true)}
            >
              交卷
            </TouchButton>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Question Navigator */}
          <aside className="lg:col-span-3 sw-card p-4 space-y-3">
            <p className="text-sm font-bold">题目列表（已答 {answeredCount}/{questions.length}）</p>
            <div className="space-y-2">
              {questions.map((q, idx) => {
                const done = (examAnswers[q.id] ?? '').trim().length > 0;
                const flagged = Boolean(examFlagged[q.id]);
                const active = idx === activeQIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveQIdx(idx)}
                    className="w-full min-h-[54px] px-3.5 py-2.5 rounded-[12px] border text-left flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--sw-primary)' : 'var(--sw-bg)',
                      color: active ? '#FFFFFF' : 'var(--sw-text)',
                      borderColor: active ? 'var(--sw-accent)' : 'var(--sw-border)',
                    }}
                  >
                    <span className="font-bold">第 {q.number} 题</span>
                    <span className="text-xs">
                      {flagged ? '⚑ 已标记 · ' : ''}
                      {done ? '已答' : '未答'}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Center Question + Answer Editor */}
          <section className="lg:col-span-6 sw-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold" style={{ color: 'var(--sw-primary)' }}>
                第 {currentQ.number} 题 · {currentQ.subject}
              </span>
              <TouchButton
                size="compact"
                variant={examFlagged[currentQ.id] ? 'soft' : 'secondary'}
                onClick={() => toggleExamFlag(currentQ.id)}
              >
                {examFlagged[currentQ.id] ? '✓ 已标记待复查' : '标记本题'}
              </TouchButton>
            </div>

            <p className="text-xl font-semibold leading-relaxed">{currentQ.prompt}</p>

            {currentQ.hintFormula && (
              <div className="p-3 rounded-[10px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <KaTeXFormula latex={currentQ.hintFormula} />
              </div>
            )}

            <div>
              <label htmlFor="exam-answer-box" className="block text-sm font-semibold mb-1.5">
                我的作答内容
              </label>
              <textarea
                id="exam-answer-box"
                rows={6}
                value={examAnswers[currentQ.id] ?? ''}
                onChange={(e) => updateAnswerWithUndo(currentQ.id, e.target.value)}
                placeholder="请使用自适应输入或经批准的公式符号表达你的解答过程..."
                className="w-full p-4 rounded-[12px] border text-lg leading-relaxed"
                style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2">
              <TouchButton
                size="compact"
                variant="secondary"
                disabled={(answerHistory[currentQ.id] ?? []).length === 0}
                onClick={() => undoQuestion(currentQ.id)}
                icon={<Undo2 className="w-4 h-4" />}
              >
                撤销修改
              </TouchButton>
              <div className="flex gap-2">
                <TouchButton
                  size="compact"
                  variant="secondary"
                  disabled={activeQIdx === 0}
                  onClick={() => setActiveQIdx((i) => Math.max(0, i - 1))}
                >
                  上一题
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="primary"
                  disabled={activeQIdx >= questions.length - 1}
                  onClick={() => setActiveQIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  下一题
                </TouchButton>
              </div>
            </div>
          </section>

          {/* Right Approved Assistive Tools Only */}
          <aside className="lg:col-span-3 sw-card p-4 space-y-4">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Sigma className="w-4 h-4" style={{ color: 'var(--sw-primary)' }} />
              <span>已批准辅助表达工具</span>
            </h3>

            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                快捷公式符号（仅插入符号，不生成答案）：
              </p>
              <div className="grid grid-cols-3 gap-2">
                {['x²', '±', '√', '=', '(x+3)', '(x-1)', 'x₁', 'x₂', 'Δ'].map((sym) => (
                  <TouchButton
                    key={sym}
                    size="compact"
                    variant="secondary"
                    onClick={() =>
                      updateAnswerWithUndo(currentQ.id, (examAnswers[currentQ.id] ?? '') + sym)
                    }
                  >
                    {sym}
                  </TouchButton>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--sw-border)' }}>
              <p className="text-xs font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                受控语音转写（仅转写口述原话）：
              </p>
              <input
                type="text"
                value={voiceDraft}
                onChange={(e) => setVoiceDraft(e.target.value)}
                placeholder="模拟口述转写文本..."
                className="w-full min-h-[42px] px-3 rounded-[10px] border text-sm"
                style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
              />
              <TouchButton
                size="compact"
                variant="soft"
                className="w-full"
                onClick={() => {
                  const text = voiceDraft.trim() || '因式分解得 (x+3)(x-1)=0，所以 x₁=-3, x₂=1';
                  updateAnswerWithUndo(currentQ.id, (examAnswers[currentQ.id] ?? '') + text);
                  setVoiceDraft('');
                }}
              >
                插入转写文本
              </TouchButton>
            </div>

            <StatusNotice
              tone="info"
              title="安全隔离"
              message="AI学习助手、自动解题与网络检索在答题模式下均不可用。"
            />
          </aside>
        </div>
      </div>

      {/* Double Confirmation Submit Dialog */}
      {confirmSubmitOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="sw-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-2.5" style={{ color: 'var(--sw-warning)' }}>
              <ShieldAlert className="w-6 h-6" />
              <h3 className="text-xl font-bold" style={{ color: 'var(--sw-text)' }}>
                确认要交卷吗？（防误触二次确认）
              </h3>
            </div>
            <div className="p-3.5 rounded-[12px] text-sm space-y-1" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <p>已完成题目：<strong>{answeredCount}</strong> 题</p>
              <p>未完成题目：<strong>{questions.length - answeredCount}</strong> 题</p>
              <p>当前保存状态：<span style={{ color: 'var(--sw-success)' }}>全部答案已本地缓存</span></p>
            </div>
            {questions.length - answeredCount > 0 && (
              <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--sw-warning)' }}>
                <AlertTriangle className="w-4 h-4 shrink-0" />
                仍有未作答题目，你可以点击“继续答题”返回补充。
              </p>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <TouchButton variant="secondary" onClick={() => setConfirmSubmitOpen(false)}>
                继续答题
              </TouchButton>
              <TouchButton
                variant="danger"
                onClick={() => {
                  setConfirmSubmitOpen(false);
                  submitExamNow();
                }}
              >
                确认交卷
              </TouchButton>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
