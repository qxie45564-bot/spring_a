import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  Eraser,
  Eye,
  Hand,
  Keyboard,
  Layers,
  Maximize2,
  Mic,
  Minimize2,
  PauseCircle,
  PlayCircle,
  Redo2,
  RotateCcw,
  Save,
  Settings,
  Sigma,
  ToggleLeft,
  Trash2,
  Undo2,
  Volume2,
} from 'lucide-react';
import { InputMode, TouchIntentResult } from '../../types/platform';
import { findKeyByName, predictTouchIntent } from '../../engine/touchIntent';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { TouchButton } from '../../components/common/DesignSystemPrimitives';
import {
  HoldProgress,
  MOTION_EASING,
  TouchFeedback,
  useEffectiveMotion,
} from '../../components/motion/MotionPrimitives';

type KeyboardTab = 'pinyin' | 'english' | 'numbers' | 'math' | 'physics' | 'chemistry';

const KEYBOARD_TABS: Array<{ id: KeyboardTab; label: string }> = [
  { id: 'pinyin', label: '中文拼音' },
  { id: 'english', label: '英文字母' },
  { id: 'numbers', label: '数字与标点' },
  { id: 'math', label: '数学符号' },
  { id: 'physics', label: '物理符号' },
  { id: 'chemistry', label: '化学符号' },
];

const PINYIN_CANDIDATES: Record<string, string[]> = {
  chun: ['春', '纯', '唇'],
  he: ['和', '河', '合'],
  you: ['有', '友', '优'],
  yi: ['翼', '一', '意'],
  xue: ['学', '雪', '血'],
  xi: ['习', '西', '细'],
  shu: ['数', '书', '树'],
  li: ['理', '力', '立'],
  hua: ['化', '华', '画'],
  gong: ['公', '工', '功'],
  shi: ['式', '是', '时'],
  ni: ['你', '拟', '逆'],
  hao: ['好', '号', '毫'],
};

const KEY_SETS: Record<KeyboardTab, string[][]> = {
  pinyin: [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ],
  english: [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ],
  numbers: [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['+', '-', '×', '÷', '=', '(', ')', '.', '，', '。'],
  ],
  math: [
    ['x', 'y', 'z', '²', '³', '√', '∑', '∫', 'π', '∞'],
    ['±', '≠', '≤', '≥', '≈', '∈', '∪', '∩', '∠', '△'],
  ],
  physics: [
    ['F', 'm', 'a', 'v', 't', 's', 'W', 'P', 'E', 'I'],
    ['U', 'R', 'Ω', 'α', 'β', 'θ', 'λ', 'Δ', '⃗', '℃'],
  ],
  chemistry: [
    ['H', 'O', 'C', 'N', 'Na', 'Cl', 'Ca', 'Fe', 'Cu', 'S'],
    ['₂', '₃', '₄', '⁺', '⁻', '→', '↑', '↓', '△', '='],
  ],
};

export const WorkbenchPage: React.FC = () => {
  const {
    activeInputMode,
    setInputMode,
    settings,
    updateSettings,
    documentTitle,
    setDocumentTitle,
    documentText,
    setDocumentText,
    appendToDocument,
    undoDocument,
    redoDocument,
    undoStack,
    redoStack,
    lastSavedAt,
    saveDocumentNow,
    navigate,
  } = useAppStore();

  const [tab, setTab] = useState<KeyboardTab>('pinyin');
  const [pinyinBuffer, setPinyinBuffer] = useState('');
  const [focusMode, setFocusMode] = useState(false);

  // Touch intent & compensation feedback state
  const [keyStatusLabel, setKeyStatusLabel] = useState<string>('普通待输入 · 系统就绪');
  const [statusTone, setStatusTone] = useState<'neutral' | 'success' | 'warning' | 'info'>('neutral');
  const [lastIntent, setLastIntent] = useState<TouchIntentResult | null>(null);
  const [pendingCandidates, setPendingCandidates] = useState<TouchIntentResult | null>(null);
  const [lastAcceptedChar, setLastAcceptedChar] = useState<string | null>(null);
  const [lastCompensatedSnapshot, setLastCompensatedSnapshot] = useState<string | null>(null);
  const [suppressedRepeatKey, setSuppressedRepeatKey] = useState<string | null>(null);
  const [showTechTrajectory, setShowTechTrajectory] = useState(false);

  // Optional Long-Press Anti-Tremor Confirmation Mode
  const [holdConfirmMode, setHoldConfirmMode] = useState(false);
  const [holdingKey, setHoldingKey] = useState<string | null>(null);
  const [holdProgressPct, setHoldProgressPct] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const holdCompletedRef = useRef(false);

  const { isStatic, durationFast } = useEffectiveMotion();

  // Switch scanning state
  const [scanRowIdx, setScanRowIdx] = useState(0);
  const [scanColIdx, setScanColIdx] = useState<number | null>(null);
  const [scanPaused, setScanPaused] = useState(false);

  // Voice simulation input
  const [voiceListening, setVoiceListening] = useState(false);

  const lastKeyTimeRef = useRef<number>(0);
  const keyDownTimeRef = useRef<number>(0);

  const rows = KEY_SETS[tab];

  // Auto-advance scanning row/col when in switch_scan mode
  useEffect(() => {
    if (activeInputMode !== 'switch_scan' || scanPaused) return;
    const timer = window.setInterval(() => {
      if (scanColIdx === null) {
        setScanRowIdx((r) => (r + 1) % rows.length);
      } else {
        const rowLen = rows[scanRowIdx]?.length ?? 1;
        setScanColIdx((c) => ((c ?? 0) + 1) % rowLen);
      }
    }, settings.scanSpeedMs);
    return () => window.clearInterval(timer);
  }, [activeInputMode, scanPaused, scanColIdx, scanRowIdx, rows, settings.scanSpeedMs]);

  const commitCharacter = (char: string, wasCompensated = false) => {
    if (wasCompensated) {
      setLastCompensatedSnapshot(documentText + (tab === 'pinyin' ? pinyinBuffer : ''));
    }
    if (tab === 'pinyin' && /^[A-Za-z]$/.test(char)) {
      setPinyinBuffer((b) => b + char.toLowerCase());
    } else {
      appendToDocument(char);
    }
    setLastAcceptedChar(char);
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingKey(null);
    setHoldProgressPct(0);
  };

  useEffect(() => () => clearHoldTimer(), []);

  const handleVirtualKeyPointerDown = (keyChar?: string) => {
    keyDownTimeRef.current = performance.now();
    holdCompletedRef.current = false;
    setStatusTone('info');
    setKeyStatusLabel('触控按下 · 稳定识别中');
    if (holdConfirmMode && keyChar) {
      clearHoldTimer();
      setHoldingKey(keyChar);
      const start = performance.now();
      const targetMs = Math.max(300, settings.longPressConfirmMs);
      holdTimerRef.current = window.setInterval(() => {
        const pct = Math.min(100, ((performance.now() - start) / targetMs) * 100);
        setHoldProgressPct(pct);
        if (pct >= 100) {
          clearHoldTimer();
          holdCompletedRef.current = true;
          handleVirtualKeyClick(keyChar, { dx: 0, dy: 0, dwellMs: targetMs, deltaMs: 700 });
        }
      }, 40);
    }
  };

  const handleVirtualKeyClick = (
    keyChar: string,
    overrideOffset?: { dx: number; dy: number; dwellMs?: number; deltaMs?: number }
  ) => {
    if (holdConfirmMode && !overrideOffset && !holdCompletedRef.current) {
      setStatusTone('warning');
      setKeyStatusLabel(`长按防误触开启中 · 请按住 [${keyChar}] 约 ${settings.longPressConfirmMs}ms 确认`);
      return;
    }
    holdCompletedRef.current = false;
    setSuppressedRepeatKey(null);

    const now = performance.now();
    const dwellMs = overrideOffset?.dwellMs ?? Math.max(95, Math.round(now - (keyDownTimeRef.current || now - 160)));
    const deltaMs = overrideOffset?.deltaMs ?? (lastKeyTimeRef.current ? Math.round(now - lastKeyTimeRef.current) : 650);
    lastKeyTimeRef.current = now;

    // For non-QWERTY symbol tabs, direct safe output with debounce protection
    const layoutKey = findKeyByName(keyChar);
    if (!layoutKey) {
      if (deltaMs < settings.debounceMs && lastAcceptedChar === keyChar && !settings.compensationPaused) {
        setSuppressedRepeatKey(keyChar);
        setStatusTone('warning');
        setKeyStatusLabel(`疑似重复触碰 · 已暂缓输入 [${keyChar}]`);
        return;
      }
      commitCharacter(keyChar, false);
      setStatusTone('success');
      setKeyStatusLabel(`有效输入确认 · 已输入 [${keyChar}]`);
      return;
    }

    const result = predictTouchIntent(
      {
        id: `wb-${Date.now()}`,
        timestampMs: now,
        x: layoutKey.cx + (overrideOffset?.dx ?? 0),
        y: layoutKey.cy + (overrideOffset?.dy ?? 0),
        dwellMs,
        deltaFromPrevMs: deltaMs,
        source: overrideOffset ? 'simulated' : 'pointer',
      },
      settings,
      lastAcceptedChar
    );

    setLastIntent(result);

    if (result.classification === 'short_accidental_tap') {
      setSuppressedRepeatKey(keyChar);
      setStatusTone('warning');
      setKeyStatusLabel('疑似轻擦误触 · 未输入字符');
      return;
    }

    if (result.classification === 'debounced_repeat') {
      setSuppressedRepeatKey(keyChar);
      setStatusTone('warning');
      setKeyStatusLabel(`疑似重复触碰，已暂缓输入 [${keyChar}]`);
      return;
    }

    if (result.requiresUserConfirm) {
      setPendingCandidates(result);
      setStatusTone('info');
      setKeyStatusLabel('边界置信度接近 · 请从下方候选按键中确认');
      return;
    }

    if (result.compensatedKey) {
      commitCharacter(result.compensatedKey, result.classification === 'offset_compensated');
      setStatusTone('success');
      setKeyStatusLabel(
        result.classification === 'offset_compensated'
          ? `偏移补偿确认 · 已输出 [${result.compensatedKey}]（可一键撤销）`
          : `有效输入确认 · 已输出 [${result.compensatedKey}]`
      );
    }
  };

  const handleScanConfirm = () => {
    if (scanColIdx === null) {
      setScanColIdx(0);
    } else {
      const chosen = rows[scanRowIdx]?.[scanColIdx];
      if (chosen) {
        commitCharacter(chosen, false);
        setKeyStatusLabel(`开关扫描确认 · 已输入 [${chosen}]`);
      }
      setScanColIdx(null);
    }
  };

  const handleReadAloud = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(documentText || '当前文档为空');
      utter.lang = 'zh-CN';
      utter.rate = settings.ttsRate;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleExportTxt = () => {
    const blob = new Blob([`${documentTitle}\n\n${documentText}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentTitle || 'springwing-note'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pinyinMatches = useMemo(() => {
    if (!pinyinBuffer) return [];
    const exact = PINYIN_CANDIDATES[pinyinBuffer];
    if (exact) return exact;
    const partial = Object.entries(PINYIN_CANDIDATES)
      .filter(([py]) => py.startsWith(pinyinBuffer))
      .flatMap(([, chars]) => chars);
    return partial.length ? partial.slice(0, 5) : [pinyinBuffer];
  }, [pinyinBuffer]);

  const rightAiPanel = (
    <div className="space-y-4 text-sm">
      <div className="p-3.5 rounded-[12px]" style={{ backgroundColor: 'var(--sw-surface-soft)' }}>
        <p className="font-bold">AI 适配运行状态</p>
        <p className="mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
          {settings.compensationPaused
            ? '当前已暂停智能补偿，按键仅响应直接点击。'
            : '正在守护你的输入：自动过滤短暂回弹，并在边界点击时提供候选确认。'}
        </p>
      </div>

      <dl className="space-y-2.5">
        <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--sw-border)' }}>
          <dt style={{ color: 'var(--sw-text-secondary)' }}>触控位置补偿</dt>
          <dd className="font-semibold font-mono">+{settings.compensationRadiusPx} px</dd>
        </div>
        <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--sw-border)' }}>
          <dt style={{ color: 'var(--sw-text-secondary)' }}>重复触碰防抖</dt>
          <dd className="font-semibold font-mono">{settings.debounceMs} ms</dd>
        </div>
        <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--sw-border)' }}>
          <dt style={{ color: 'var(--sw-text-secondary)' }}>候选确认策略</dt>
          <dd className="font-semibold">最多 {settings.candidateCount} 个大候选键</dd>
        </div>
      </dl>

      {lastIntent && (
        <div className="p-3.5 rounded-[12px] border space-y-1.5" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
          <p className="font-semibold">最近一次识别记录</p>
          <p style={{ color: 'var(--sw-text-secondary)' }}>{lastIntent.reason}</p>
        </div>
      )}

      <div className="space-y-2 pt-2">
        <TouchButton
          size="compact"
          variant={settings.compensationPaused ? 'primary' : 'danger'}
          className="w-full"
          onClick={() => updateSettings({ compensationPaused: !settings.compensationPaused })}
          icon={settings.compensationPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
        >
          {settings.compensationPaused ? '恢复AI触控补偿' : '暂停AI触控补偿'}
        </TouchButton>
        <TouchButton
          size="compact"
          variant="secondary"
          className="w-full"
          onClick={() => navigate('student-settings')}
          icon={<Settings className="w-4 h-4" />}
        >
          调整我的适配参数
        </TouchButton>
      </div>
    </div>
  );

  const inputModes: Array<{ id: InputMode; label: string; icon: React.ReactNode }> = [
    { id: 'adaptive_touch', label: '智能触控', icon: <Hand className="w-5 h-5" /> },
    { id: 'physical_keyboard', label: '实体键盘', icon: <Keyboard className="w-5 h-5" /> },
    { id: 'voice', label: '语音输入', icon: <Mic className="w-5 h-5" /> },
    { id: 'multimodal', label: '多模态混合', icon: <Layers className="w-5 h-5" /> },
    { id: 'switch_scan', label: '开关扫描', icon: <ToggleLeft className="w-5 h-5" /> },
  ];

  return (
    <AppShell rightPanel={rightAiPanel} rightPanelTitle="AI适配状态">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Top Workbench Toolbar with Clear Text Labels */}
        <section
          aria-label="编辑器工具栏"
          className="sw-card p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-3 min-w-0 flex-1">
            <label htmlFor="workbench-doc-title" className="sr-only">
              当前文档标题
            </label>
            <input
              id="workbench-doc-title"
              type="text"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              className="min-h-[44px] px-3 rounded-[10px] border font-semibold text-base min-w-[220px] flex-1 max-w-md"
              style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
            />
            <span className="text-xs font-medium" style={{ color: 'var(--sw-success)' }}>
              ✓ {lastSavedAt}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TouchButton
              size="compact"
              variant="secondary"
              disabled={undoStack.length === 0}
              onClick={undoDocument}
              icon={<Undo2 className="w-4 h-4" />}
            >
              撤销
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              disabled={redoStack.length === 0}
              onClick={redoDocument}
              icon={<Redo2 className="w-4 h-4" />}
            >
              恢复
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={() => setDocumentText('', true)}
              icon={<Trash2 className="w-4 h-4" />}
            >
              清空
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={handleReadAloud}
              icon={<Volume2 className="w-4 h-4" />}
            >
              朗读文本
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={saveDocumentNow}
              icon={<Save className="w-4 h-4" />}
            >
              保存
            </TouchButton>
            <TouchButton
              size="compact"
              variant="secondary"
              onClick={handleExportTxt}
              icon={<Download className="w-4 h-4" />}
            >
              导出
            </TouchButton>
            <TouchButton
              size="compact"
              variant="soft"
              onClick={() => setFocusMode((f) => !f)}
              icon={focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            >
              {focusMode ? '退出专注' : '专注模式'}
            </TouchButton>
          </div>
        </section>

        {/* Main Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Vertical Input Mode Selector */}
          {!focusMode && (
            <aside aria-label="输入方式切换" className="lg:col-span-2 sw-card p-3 space-y-2">
              <p className="text-xs font-bold px-2 pb-1" style={{ color: 'var(--sw-text-secondary)' }}>
                输入方式
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-1 gap-2">
                {inputModes.map((m) => (
                  <TouchButton
                    key={m.id}
                    size="standard"
                    variant={activeInputMode === m.id ? 'primary' : 'secondary'}
                    selected={activeInputMode === m.id}
                    onClick={() => setInputMode(m.id)}
                    icon={m.icon}
                    className="w-full justify-start px-3"
                  >
                    {m.label}
                  </TouchButton>
                ))}
              </div>
            </aside>
          )}

          {/* Center Editor + Adaptive Virtual Keyboard */}
          <div className={`${focusMode ? 'lg:col-span-12' : 'lg:col-span-10'} space-y-4`}>
            {/* Large Text Editor */}
            <section className="sw-card p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="workbench-main-editor" className="text-sm font-bold">
                  内容表达区（当前模式：{inputModes.find((i) => i.id === activeInputMode)?.label}）
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {lastCompensatedSnapshot !== null && (
                    <TouchButton
                      size="compact"
                      variant="outline"
                      onClick={() => {
                        setDocumentText(lastCompensatedSnapshot, true);
                        setLastCompensatedSnapshot(null);
                        setKeyStatusLabel('已撤销本次AI补偿输入');
                      }}
                      icon={<RotateCcw className="w-4 h-4" />}
                    >
                      撤销本次补偿
                    </TouchButton>
                  )}
                  <TouchButton
                    size="compact"
                    variant="soft"
                    onClick={() => navigate('student-formula')}
                    icon={<Sigma className="w-4 h-4" />}
                  >
                    插入学科公式
                  </TouchButton>
                </div>
              </div>

              <textarea
                id="workbench-main-editor"
                value={documentText}
                onChange={(e) => setDocumentText(e.target.value, true)}
                rows={focusMode ? 8 : 5}
                placeholder="请使用下方自适应键盘、实体键盘或语音输入你的想法..."
                className="w-full p-4 rounded-[14px] border text-xl sm:text-2xl leading-relaxed resize-y"
                style={{
                  borderColor: 'var(--sw-border)',
                  backgroundColor: 'var(--sw-bg)',
                  color: 'var(--sw-text)',
                }}
              />

              {/* Voice Input Strip when Voice or Multimodal active */}
              {(activeInputMode === 'voice' || activeInputMode === 'multimodal') && (
                <div
                  className="p-3.5 rounded-[12px] border flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-surface-soft)' }}
                >
                  <div className="flex items-center gap-2.5 text-sm font-semibold">
                    <Mic className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
                    <span>
                      {voiceListening
                        ? '正在聆听语音表达（支持数学/物理/化学词汇）...'
                        : '语音识别通道待命，点击右侧按钮开始或模拟一句表达'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <TouchButton
                      size="compact"
                      variant={voiceListening ? 'danger' : 'primary'}
                      onClick={() => {
                        if (voiceListening) {
                          setVoiceListening(false);
                          appendToDocument('当物体所受合外力增大时，加速度随之增大。');
                          setKeyStatusLabel('语音识别确认 · 已写入表达内容');
                        } else {
                          setVoiceListening(true);
                        }
                      }}
                    >
                      {voiceListening ? '停止并确认写入' : '开始语音听写'}
                    </TouchButton>
                  </div>
                </div>
              )}

              {/* AI Touch Disambiguation Candidates Banner ("你想输入的是哪一个？") */}
              {pendingCandidates && (
                <motion.div
                  initial={isStatic ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: durationFast, ease: MOTION_EASING }}
                  role="region"
                  aria-label="触控候选确认"
                  className="p-4 rounded-[14px] border-2 space-y-3"
                  style={{
                    borderColor: 'var(--sw-accent)',
                    backgroundColor: 'var(--sw-surface-soft)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-base sm:text-lg font-bold">
                      你想输入的是哪一个？（点击大尺寸候选键确认）
                    </p>
                    <span className="text-xs font-mono" style={{ color: 'var(--sw-text-secondary)' }}>
                      {pendingCandidates.reason}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {pendingCandidates.candidates.map((cand) => (
                      <TouchButton
                        key={cand.key}
                        size="large"
                        variant="primary"
                        onClick={() => {
                          commitCharacter(cand.key, true);
                          setPendingCandidates(null);
                          setStatusTone('success');
                          setKeyStatusLabel(`用户候选确认 · 已输入 [${cand.key}]`);
                        }}
                        className="min-w-[100px]"
                      >
                        {cand.key} ({Math.round(cand.probability * 100)}%)
                      </TouchButton>
                    ))}
                    <TouchButton
                      size="large"
                      variant="secondary"
                      onClick={() => {
                        setPendingCandidates(null);
                        setStatusTone('neutral');
                        setKeyStatusLabel('已取消本次候选输入');
                      }}
                    >
                      取消
                    </TouchButton>
                  </div>
                </motion.div>
              )}
            </section>

            {/* Adaptive Virtual Keyboard */}
            <section
              aria-label="自适应虚拟键盘"
              className="sw-card p-4 sm:p-5 space-y-4"
            >
              {/* Keyboard Tabs & Status + Simulation Helpers */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="键盘字符集切换">
                  {KEYBOARD_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.id}
                      onClick={() => {
                        setTab(t.id);
                        setScanRowIdx(0);
                        setScanColIdx(null);
                      }}
                      className="min-h-[42px] px-3.5 rounded-[10px] text-sm font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: tab === t.id ? 'var(--sw-primary)' : 'var(--sw-bg)',
                        color: tab === t.id ? 'var(--sw-primary-text)' : 'var(--sw-text)',
                        borderColor: tab === t.id ? 'var(--sw-primary)' : 'var(--sw-border)',
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Live Keyboard State Indicator + Hold Mode + Tech Preview */}
                <div className="flex flex-wrap items-center gap-2">
                  <TouchFeedback label={`状态：${keyStatusLabel}`} tone={statusTone} />
                  {suppressedRepeatKey && (
                    <TouchButton
                      size="compact"
                      variant="outline"
                      onClick={() => {
                        commitCharacter(suppressedRepeatKey, false);
                        setSuppressedRepeatKey(null);
                        setStatusTone('success');
                        setKeyStatusLabel(`已保留用户主动重复输入 [${suppressedRepeatKey}]`);
                      }}
                    >
                      仍要输入 [{suppressedRepeatKey}]
                    </TouchButton>
                  )}
                  <TouchButton
                    size="compact"
                    variant={holdConfirmMode ? 'primary' : 'secondary'}
                    onClick={() => setHoldConfirmMode((v) => !v)}
                  >
                    {holdConfirmMode ? '✓ 长按防误触已开启' : '长按确认模式'}
                  </TouchButton>
                  <TouchButton
                    size="compact"
                    variant={showTechTrajectory ? 'tech' : 'secondary'}
                    onClick={() => setShowTechTrajectory((v) => !v)}
                    icon={<Eye className="w-4 h-4" />}
                  >
                    {showTechTrajectory ? '隐藏补偿轨迹' : '技术补偿轨迹预览'}
                  </TouchButton>
                </div>
              </div>

              {showTechTrajectory && lastIntent && (
                <div
                  className="p-3 rounded-[12px] border flex flex-wrap items-center justify-between gap-3 text-xs"
                  style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}
                >
                  <div className="space-y-0.5">
                    <p className="font-bold">最新触控落点与补偿解析</p>
                    <p className="font-mono" style={{ color: 'var(--sw-text-secondary)' }}>
                      原始坐标 ({Math.round(lastIntent.rawX)}, {Math.round(lastIntent.rawY)}) → 判别结果 [{lastIntent.compensatedKey || '已过滤'}] · 推理耗时 {lastIntent.inferenceLatencyMs}ms
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {lastIntent.candidates.map((c) => (
                      <span
                        key={c.key}
                        className="px-2.5 py-1 rounded-md border font-mono"
                        style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface)' }}
                      >
                        {c.key}: {(c.probability * 100).toFixed(0)}%
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Pinyin Composition Bar */}
              {tab === 'pinyin' && pinyinBuffer && (
                <div
                  className="p-3 rounded-[12px] border flex flex-wrap items-center gap-3"
                  style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-surface-soft)' }}
                >
                  <span className="font-mono text-base font-bold px-2">
                    拼音：{pinyinBuffer}
                  </span>
                  {pinyinMatches.map((ch) => (
                    <TouchButton
                      key={ch}
                      size="compact"
                      variant="primary"
                      onClick={() => {
                        appendToDocument(ch);
                        setPinyinBuffer('');
                      }}
                    >
                      {ch}
                    </TouchButton>
                  ))}
                  <TouchButton
                    size="compact"
                    variant="secondary"
                    onClick={() => setPinyinBuffer('')}
                  >
                    清除拼音
                  </TouchButton>
                </div>
              )}

              {/* Switch Scanning Banner */}
              {activeInputMode === 'switch_scan' && (
                <div
                  className="p-3.5 rounded-[12px] border flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: 'var(--sw-accent)', backgroundColor: 'var(--sw-surface-soft)' }}
                >
                  <span className="text-sm font-semibold">
                    开关分组扫描模式：{scanColIdx === null ? `正在扫描第 ${scanRowIdx + 1} 行分组` : `正在扫描第 ${scanRowIdx + 1} 行第 ${scanColIdx + 1} 键`}
                  </span>
                  <div className="flex gap-2">
                    <TouchButton size="compact" variant="primary" onClick={handleScanConfirm} icon={<CheckCircle2 className="w-4 h-4" />}>
                      单键确认选择
                    </TouchButton>
                    <TouchButton size="compact" variant="secondary" onClick={() => setScanPaused((p) => !p)}>
                      {scanPaused ? '恢复扫描' : '暂停扫描'}
                    </TouchButton>
                  </div>
                </div>
              )}

              {/* Adaptive Keys Grid */}
              <div className="space-y-3">
                {rows.map((rowKeys, rIdx) => {
                  const rowHighlighted = activeInputMode === 'switch_scan' && scanRowIdx === rIdx;
                  return (
                    <div
                      key={rIdx}
                      className="flex flex-wrap justify-center p-1.5 rounded-[14px] transition-colors"
                      style={{
                        gap: `${settings.keyGapPx}px`,
                        border: rowHighlighted ? '2px solid var(--sw-accent)' : '2px solid transparent',
                        backgroundColor: rowHighlighted ? 'var(--sw-surface-soft)' : 'transparent',
                      }}
                    >
                      {rowKeys.map((k, cIdx) => {
                        const keyHighlighted = rowHighlighted && scanColIdx === cIdx;
                        const isHoldingThis = holdingKey === k;
                        return (
                          <button
                            key={k}
                            type="button"
                            onPointerDown={() => handleVirtualKeyPointerDown(k)}
                            onPointerUp={clearHoldTimer}
                            onPointerLeave={clearHoldTimer}
                            onClick={() => handleVirtualKeyClick(k)}
                            style={{
                              minWidth: `${settings.keySizePx}px`,
                              minHeight: `${settings.keySizePx}px`,
                              backgroundColor: keyHighlighted ? 'var(--sw-primary)' : isHoldingThis ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                              color: keyHighlighted ? '#FFFFFF' : 'var(--sw-text)',
                              borderColor: keyHighlighted || isHoldingThis ? 'var(--sw-accent)' : 'var(--sw-border)',
                            }}
                            className="relative px-3 rounded-[12px] border-2 text-xl font-bold flex items-center justify-center cursor-pointer transition-colors duration-150 select-none hover:border-[#397D76]"
                          >
                            {k}
                            <HoldProgress active={isHoldingThis} progressPct={holdProgressPct} variant="bar" />
                          </button>
                        );
                      })}
                    </div>
                  );
                })}

                {/* Bottom Action Keys Row */}
                <div className="flex flex-wrap justify-center pt-1" style={{ gap: `${settings.keyGapPx}px` }}>
                  <TouchButton
                    variant="secondary"
                    onClick={() => {
                      if (pinyinBuffer) {
                        setPinyinBuffer((b) => b.slice(0, -1));
                      } else {
                        setDocumentText(documentText.slice(0, -1), true);
                      }
                    }}
                    icon={<Eraser className="w-5 h-5" />}
                  >
                    退格删除
                  </TouchButton>
                  <TouchButton
                    variant="secondary"
                    className="min-w-[180px]"
                    onClick={() => {
                      if (pinyinBuffer && pinyinMatches.length > 0) {
                        appendToDocument(pinyinMatches[0]);
                        setPinyinBuffer('');
                      } else {
                        appendToDocument(' ');
                      }
                    }}
                  >
                    {pinyinBuffer ? `空格确认“${pinyinMatches[0]}”` : '空格'}
                  </TouchButton>
                  <TouchButton
                    variant="secondary"
                    onClick={() => appendToDocument('\n')}
                  >
                    换行
                  </TouchButton>
                </div>
              </div>

              {/* Interactive Motor-Compensation Demo Triggers */}
              <div
                className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ borderColor: 'var(--sw-border)', color: 'var(--sw-text-secondary)' }}
              >
                <span>快速验证 AI 触控意图补偿机制：</span>
                <div className="flex flex-wrap gap-2">
                  <TouchButton
                    size="compact"
                    variant="soft"
                    onClick={() => handleVirtualKeyClick('D', { dx: 35, dy: 2, dwellMs: 180, deltaMs: 700 })}
                  >
                    模拟边界偏移（触发 D/F 候选确认）
                  </TouchButton>
                  <TouchButton
                    size="compact"
                    variant="soft"
                    onClick={() => handleVirtualKeyClick(lastAcceptedChar || 'D', { dx: 3, dy: 2, dwellMs: 120, deltaMs: 95 })}
                  >
                    模拟手部震颤连击（触发防抖过滤）
                  </TouchButton>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
