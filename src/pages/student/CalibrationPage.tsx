import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Hand,
  Headphones,
  Keyboard,
  Mic,
  Mouse,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sliders,
  Square,
  ToggleLeft,
} from 'lucide-react';
import { CalibrationTargetRecord, InputMode } from '../../types/platform';
import { analyzeCalibrationData } from '../../engine/calibrationAnalyzer';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { StatusNotice, TouchButton } from '../../components/common/DesignSystemPrimitives';
import {
  AlgorithmNode,
  AnimatedMetric,
  AudioWaveform,
  SignalPulse,
  useEffectiveMotion,
} from '../../components/motion/MotionPrimitives';

const FIXED_TARGETS = [
  { x: 130, y: 80, label: '左上目标' },
  { x: 560, y: 80, label: '右上目标' },
  { x: 345, y: 155, label: '中心目标' },
  { x: 130, y: 235, label: '左下目标' },
  { x: 560, y: 235, label: '右下目标' },
  { x: 345, y: 80, label: '中上目标' },
];

const VOICE_PROMPTS = [
  '我想输入数学公式',
  'x平方加二x减三等于零',
  '请帮我放大按键',
];

export const CalibrationPage: React.FC = () => {
  const { settings, updateSettings, setCalibrationData, navigate, setInputMode } = useAppStore();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [paused, setPaused] = useState(false);

  // Step 1: Input methods
  const [selectedModes, setSelectedModes] = useState<InputMode[]>(['adaptive_touch', 'voice']);

  // Step 2: Touch targets
  const [targetIdx, setTargetIdx] = useState(0);
  const [records, setRecords] = useState<CalibrationTargetRecord[]>([]);
  const [techView, setTechView] = useState(false);
  const pointerDownTimeRef = useRef<number>(0);
  const lastClickTimeRef = useRef<number>(0);
  const padRef = useRef<HTMLDivElement | null>(null);

  // Step 3: Press & repeat test
  const [pressDurations, setPressDurations] = useState<number[]>([]);
  const [tapIntervals, setTapIntervals] = useState<number[]>([]);
  const [repeatTaggedIntentional, setRepeatTaggedIntentional] = useState<'untagged' | 'intentional' | 'accidental'>('untagged');
  const pressStartRef = useRef<number>(0);
  const lastReleaseRef = useRef<number>(0);

  // Step 4: Voice calibration
  const [voicePromptIdx, setVoicePromptIdx] = useState(0);
  const [micAuthorized, setMicAuthorized] = useState(false);
  const [useRealMic, setUseRealMic] = useState(false);
  const [micFallbackMsg, setMicFallbackMsg] = useState('');
  const [recording, setRecording] = useState(false);
  const [recognizedVoiceText, setRecognizedVoiceText] = useState('');
  const [voiceConfirmed, setVoiceConfirmed] = useState(false);

  // Step 5 feedback & 5-stage AI modeling timeline
  const [appliedBanner, setAppliedBanner] = useState(false);
  const { isStatic } = useEffectiveMotion();
  const [modelingStage, setModelingStage] = useState(4);
  const [modelingPlaying, setModelingPlaying] = useState(false);

  useEffect(() => {
    if (step !== 5 || isStatic) return;
    setModelingStage(0);
    setModelingPlaying(true);
  }, [step, isStatic]);

  useEffect(() => {
    if (!modelingPlaying || step !== 5) return;
    if (modelingStage >= 4) {
      setModelingPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setModelingStage((s) => Math.min(4, s + 1));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [modelingPlaying, modelingStage, step]);

  const recommendation = useMemo(
    () => analyzeCalibrationData(selectedModes, records, pressDurations, tapIntervals),
    [selectedModes, records, pressDurations, tapIntervals]
  );

  const toggleMode = (mode: InputMode) => {
    setSelectedModes((prev) =>
      prev.includes(mode)
        ? prev.length > 1
          ? prev.filter((m) => m !== mode)
          : prev
        : [...prev, mode]
    );
  };

  const handleTargetPointerDown = () => {
    pointerDownTimeRef.current = performance.now();
  };

  const handleTargetPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (paused || targetIdx >= FIXED_TARGETS.length) return;
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Convert pointer client coordinates to 690x310 logical space
    const scaleX = 690 / rect.width;
    const scaleY = 310 / rect.height;
    const clickX = Math.round((e.clientX - rect.left) * scaleX);
    const clickY = Math.round((e.clientY - rect.top) * scaleY);
    const target = FIXED_TARGETS[targetIdx];
    const dx = clickX - target.x;
    const dy = clickY - target.y;
    const offsetPx = Number(Math.sqrt(dx * dx + dy * dy).toFixed(1));
    const now = performance.now();
    const dwellMs = Math.max(60, Math.round(now - (pointerDownTimeRef.current || now - 160)));
    const intervalMs = lastClickTimeRef.current ? Math.round(now - lastClickTimeRef.current) : 650;
    lastClickTimeRef.current = now;

    const newRec: CalibrationTargetRecord = {
      targetIndex: targetIdx,
      targetX: target.x,
      targetY: target.y,
      clickX,
      clickY,
      offsetPx,
      dwellMs,
      intervalMs,
    };
    setRecords((prev) => [...prev, newRec]);
    setTargetIdx((i) => i + 1);
  };

  const handleTestPressDown = () => {
    pressStartRef.current = performance.now();
  };

  const handleTestPressUp = () => {
    const now = performance.now();
    const duration = Math.max(55, Math.round(now - (pressStartRef.current || now - 150)));
    setPressDurations((prev) => [...prev, duration]);
    if (lastReleaseRef.current > 0) {
      setTapIntervals((prev) => [...prev, Math.round(now - lastReleaseRef.current)]);
    }
    lastReleaseRef.current = now;
  };

  const handleStopVoiceRecording = () => {
    setRecording(false);
    setRecognizedVoiceText(VOICE_PROMPTS[voicePromptIdx]);
    setVoiceConfirmed(false);
  };

  const handleApplyRecommendation = () => {
    updateSettings({
      keySizePx: recommendation.recommendedKeySizePx,
      keyGapPx: recommendation.recommendedKeyGapPx,
      minValidTouchMs: recommendation.recommendedMinTouchMs,
      longPressConfirmMs: recommendation.recommendedLongPressMs,
      debounceMs: recommendation.recommendedDebounceMs,
      compensationRadiusPx: recommendation.recommendedCompensationRadiusPx,
      defaultInputMode: recommendation.recommendedInputMode,
      lastCalibratedAt: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16),
    });
    setInputMode(recommendation.recommendedInputMode);
    setCalibrationData(records, recommendation);
    setAppliedBanner(true);
  };

  const stepTitles = [
    '1. 选择输入方式',
    '2. 触控特征体验',
    '3. 按压与节奏校准',
    '4. 语音交互校准',
    '5. 个体化适配方案',
  ];

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Progress Stepper + Encouragement Header */}
        <section className="sw-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">AI交互能力校准向导</h2>
              <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                这里没有对错与快慢限制，系统只是了解你最舒适的操作习惯，为你自动调整界面参数。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TouchButton
                size="compact"
                variant={paused ? 'primary' : 'secondary'}
                onClick={() => setPaused((p) => !p)}
                icon={<Pause className="w-4 h-4" />}
              >
                {paused ? '继续校准' : '暂停休息'}
              </TouchButton>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5" role="tablist" aria-label="校准步骤">
            {stepTitles.map((title, idx) => {
              const sNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
              const active = step === sNum;
              const done = step > sNum;
              return (
                <button
                  key={title}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStep(sNum)}
                  className="min-h-[48px] px-3 py-2 rounded-[10px] border text-left text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--sw-primary)' : done ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                    borderColor: active ? 'var(--sw-primary)' : 'var(--sw-border)',
                    color: active ? 'var(--sw-primary-text)' : 'var(--sw-text)',
                  }}
                >
                  {done && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--sw-success)' }} />}
                  <span className="truncate">{title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {paused && (
          <StatusNotice
            tone="info"
            title="已暂停校准"
            message="你可以随时休息，准备好后再点击“继续校准”或直接跳过当前步骤。"
            actionLabel="继续校准"
            onAction={() => setPaused(false)}
          />
        )}

        {/* Step 1: Select Input Modes */}
        {step === 1 && (
          <section className="sw-card p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-xl font-bold">第一步：选择适合你的输入方式（支持多选）</h3>
              <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                你可以同时选择多种方式，春和有翼会在需要时为你无缝协同。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(
                [
                  { id: 'adaptive_touch', label: '触控输入', desc: '使用平板或触屏点击，AI自动补偿偏移与抖动', icon: <Hand className="w-6 h-6" /> },
                  { id: 'physical_keyboard', label: '实体键盘', desc: '外接物理键盘，支持防连击过滤与快捷键导航', icon: <Keyboard className="w-6 h-6" /> },
                  { id: 'voice', label: '语音输入', desc: '支持非标准语音个性化适配与候选确认', icon: <Mic className="w-6 h-6" /> },
                  { id: 'multimodal', label: '触控 + 语音多模态', desc: '两者互相印证，减少单通道重复操作', icon: <Sliders className="w-6 h-6" /> },
                  { id: 'switch_scan', label: '辅助开关扫描选择', desc: '按分组顺序自动高亮，单键点击即可选字', icon: <ToggleLeft className="w-6 h-6" /> },
                ] as const
              ).map((opt) => {
                const selected = selectedModes.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleMode(opt.id)}
                    className="p-5 rounded-[14px] border text-left space-y-2 min-h-[128px] cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                      borderColor: selected ? 'var(--sw-primary)' : 'var(--sw-border)',
                      borderWidth: selected ? '2px' : '1px',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span style={{ color: 'var(--sw-primary)' }}>{opt.icon}</span>
                      <span className="text-xs font-bold">
                        {selected ? '✓ 已选择' : '点击选择'}
                      </span>
                    </div>
                    <p className="text-lg font-bold">{opt.label}</p>
                    <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                      {opt.desc}
                    </p>
                  </button>
                );
              })}

              {/* Reserved Head Motion Card */}
              <div
                className="p-5 rounded-[14px] border text-left space-y-2 min-h-[128px] opacity-75"
                style={{ backgroundColor: 'var(--sw-bg)', borderColor: 'var(--sw-border)' }}
              >
                <div className="flex items-center justify-between">
                  <Mouse className="w-6 h-6" style={{ color: 'var(--sw-text-secondary)' }} />
                  <span className="text-xs font-semibold">预留功能</span>
                </div>
                <p className="text-lg font-bold">头部动作控制（预留）</p>
                <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                  未来版本将支持摄像头头部姿态微动映射，默认不强制开启摄像头。
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Step 2: Touch Motor Calibration */}
        {step === 2 && (
          <section className="sw-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold">第二步：触控位置特征自然体验</h3>
                <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                  请按自己最轻松的姿势，依次点击下方出现的圆形靶点。没有倒计时，不需要追求速度。
                </p>
              </div>
              <TouchButton
                size="compact"
                variant={techView ? 'tech' : 'secondary'}
                onClick={() => setTechView((v) => !v)}
                icon={<Eye className="w-4 h-4" />}
              >
                {techView ? '隐藏技术散点视图' : '技术演示视图（散点与偏差）'}
              </TouchButton>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-sm px-4 py-3 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <span>
                当前目标：
                <strong className="ml-1">
                  {targetIdx < FIXED_TARGETS.length ? FIXED_TARGETS[targetIdx].label : '已完成全部 6 个靶点'}
                </strong>
              </span>
              <span className="font-mono">
                已完成：{records.length} 次 · 剩余：{Math.max(0, FIXED_TARGETS.length - records.length)} 次
              </span>
              <TouchButton
                size="compact"
                variant="secondary"
                onClick={() => {
                  setTargetIdx(0);
                  setRecords([]);
                }}
                icon={<RotateCcw className="w-4 h-4" />}
              >
                重新开始
              </TouchButton>
            </div>

            {/* Interactive Touch Pad */}
            <div
              ref={padRef}
              onPointerDown={handleTargetPointerDown}
              onPointerUp={handleTargetPointerUp}
              data-testid="calibration-touch-pad"
              className="relative w-full h-[310px] rounded-[16px] border select-none overflow-hidden cursor-crosshair"
              style={{
                backgroundColor: 'var(--sw-bg)',
                borderColor: 'var(--sw-primary)',
              }}
            >
              <svg viewBox="0 0 690 310" className="w-full h-full">
                {/* Subtle guide grid */}
                <line x1="345" y1="0" x2="345" y2="310" stroke="var(--sw-border)" strokeDasharray="4 4" />
                <line x1="0" y1="155" x2="690" y2="155" stroke="var(--sw-border)" strokeDasharray="4 4" />

                {/* Completed records scatter (shown in tech view or faintly) */}
                {records.map((rec, i) => (
                  <g key={i}>
                    {techView && (
                      <>
                        <circle cx={rec.targetX} cy={rec.targetY} r="28" fill="none" stroke="var(--sw-border)" strokeDasharray="3 3" />
                        <circle cx={rec.targetX} cy={rec.targetY} r="4" fill="var(--sw-primary)" />
                        <line
                          x1={rec.targetX}
                          y1={rec.targetY}
                          x2={rec.clickX}
                          y2={rec.clickY}
                          stroke="var(--sw-accent)"
                          strokeWidth="2"
                        />
                        <text x={rec.clickX + 8} y={rec.clickY - 6} fontSize="11" fill="var(--sw-text)" className="font-mono">
                          Δ{rec.offsetPx}px / {rec.dwellMs}ms
                        </text>
                      </>
                    )}
                    <circle cx={rec.clickX} cy={rec.clickY} r="6" fill="var(--sw-accent)" />
                  </g>
                ))}

                {/* Active Large Target (fixed coordinate, one-shot SignalPulse) */}
                {targetIdx < FIXED_TARGETS.length && (
                  <g>
                    <SignalPulse
                      cx={FIXED_TARGETS[targetIdx].x}
                      cy={FIXED_TARGETS[targetIdx].y}
                      r={38}
                      triggerKey={`calib-target-${targetIdx}`}
                    />
                    <circle
                      cx={FIXED_TARGETS[targetIdx].x}
                      cy={FIXED_TARGETS[targetIdx].y}
                      r="34"
                      fill="var(--sw-surface-soft)"
                      stroke="var(--sw-primary)"
                      strokeWidth="3"
                    />
                    <circle
                      cx={FIXED_TARGETS[targetIdx].x}
                      cy={FIXED_TARGETS[targetIdx].y}
                      r="12"
                      fill="var(--sw-primary)"
                    />
                    <text
                      x={FIXED_TARGETS[targetIdx].x}
                      y={FIXED_TARGETS[targetIdx].y + 52}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="600"
                      fill="var(--sw-text)"
                    >
                      请点击此处（目标 {targetIdx + 1}）
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {records.length > 0 && (
              <div className="flex flex-wrap gap-3 text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                <span>最近落点偏差：<strong className="font-mono">{records[records.length - 1].offsetPx} px</strong></span>
                <span>·</span>
                <span>按压时长：<strong className="font-mono">{records[records.length - 1].dwellMs} ms</strong></span>
                {targetIdx >= FIXED_TARGETS.length && (
                  <>
                    <span>·</span>
                    <span style={{ color: 'var(--sw-success)' }} className="font-semibold">
                      ✓ 触控空间样本采集已完成，可进入下一步
                    </span>
                  </>
                )}
              </div>
            )}
          </section>
        )}

        {/* Step 3: Press & Repeat Calibration */}
        {step === 3 && (
          <section className="sw-card p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-xl font-bold">第三步：按压时长与重复触碰节律体验</h3>
              <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                请按照平时习惯，轻按或连续按压下方大按钮 3～5 次，系统将测量最适合你的有效按压时长与防抖窗口。
              </p>
            </div>

            <div className="flex flex-col items-center justify-center py-4 gap-5">
              <button
                type="button"
                onPointerDown={handleTestPressDown}
                onPointerUp={handleTestPressUp}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPressDurations((p) => [...p, 195]);
                  }
                }}
                className="w-64 h-36 rounded-[24px] border-2 text-xl font-bold flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-transform"
                style={{
                  backgroundColor: 'var(--sw-surface-soft)',
                  borderColor: 'var(--sw-primary)',
                  color: 'var(--sw-primary-hover)',
                }}
              >
                <Hand className="w-8 h-8" />
                <span>按压测试区域</span>
                <span className="text-xs font-normal">已记录 {pressDurations.length} 次</span>
              </button>

              {tapIntervals.some((t) => t < 350) && (
                <div className="p-4 rounded-[12px] border max-w-xl w-full space-y-2.5" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
                  <p className="text-sm font-semibold">
                    检测到两次按压间隔较短，请问这是你的有意连击，还是手部回弹造成的重复触碰？
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <TouchButton
                      size="compact"
                      variant={repeatTaggedIntentional === 'intentional' ? 'primary' : 'secondary'}
                      onClick={() => setRepeatTaggedIntentional('intentional')}
                    >
                      是我主动连按
                    </TouchButton>
                    <TouchButton
                      size="compact"
                      variant={repeatTaggedIntentional === 'accidental' ? 'primary' : 'secondary'}
                      onClick={() => setRepeatTaggedIntentional('accidental')}
                    >
                      属于回弹误触（请帮我过滤）
                    </TouchButton>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div className="p-3.5 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>最短有效按压</span>
                <p className="font-mono text-lg font-bold mt-1">
                  {pressDurations.length ? `${Math.min(...pressDurations)} ms` : '--'}
                </p>
              </div>
              <div className="p-3.5 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>平均按压时长</span>
                <p className="font-mono text-lg font-bold mt-1">
                  {pressDurations.length
                    ? `${Math.round(pressDurations.reduce((a, b) => a + b, 0) / pressDurations.length)} ms`
                    : '--'}
                </p>
              </div>
              <div className="p-3.5 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>最近连击间隔</span>
                <p className="font-mono text-lg font-bold mt-1">
                  {tapIntervals.length ? `${tapIntervals[tapIntervals.length - 1]} ms` : '--'}
                </p>
              </div>
              <div className="p-3.5 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>建议防抖阈值</span>
                <p className="font-mono text-lg font-bold mt-1" style={{ color: 'var(--sw-primary)' }}>
                  {recommendation.recommendedDebounceMs} ms
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Step 4: Voice Interaction Calibration */}
        {step === 4 && (
          <section className="sw-card p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-xl font-bold">第四步：语音表达习惯校准（可选）</h3>
              <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                录音仅在获得你的授权后用于提升你的语音识别准确度，不会对外分享原始音频，也可以随时跳过或删除。
              </p>
            </div>

            <div className="p-4 rounded-[12px] border flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface-soft)' }}>
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <Headphones className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
                <span>
                  麦克风状态：{micAuthorized ? (useRealMic ? '已尝试真实麦克风通道' : '已就绪（DEMO 模拟通道）') : '尚未授权麦克风'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <TouchButton
                  size="compact"
                  variant={useRealMic ? 'tech' : 'secondary'}
                  onClick={() => {
                    setMicFallbackMsg('');
                    setUseRealMic((v) => !v);
                  }}
                >
                  {useRealMic ? '真实麦克风驱动' : 'DEMO模拟音频'}
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant={micAuthorized ? 'soft' : 'primary'}
                  onClick={() => setMicAuthorized((v) => !v)}
                >
                  {micAuthorized ? '✓ 已授权录音' : '授权使用麦克风'}
                </TouchButton>
              </div>
            </div>

            {micFallbackMsg && (
              <p className="text-xs px-3 py-2 rounded-lg border" style={{ borderColor: 'var(--sw-warning)', backgroundColor: 'rgba(232,179,108,0.12)' }}>
                {micFallbackMsg}
              </p>
            )}

            <div className="p-5 rounded-[14px] border space-y-4" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                  朗读例句 ({voicePromptIdx + 1}/{VOICE_PROMPTS.length})
                </span>
                <div className="flex gap-2">
                  {VOICE_PROMPTS.map((p, i) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setVoicePromptIdx(i);
                        setRecognizedVoiceText('');
                        setVoiceConfirmed(false);
                      }}
                      className="min-h-[36px] px-3 rounded-lg border text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: voicePromptIdx === i ? 'var(--sw-primary)' : 'var(--sw-surface)',
                        color: voicePromptIdx === i ? '#FFFFFF' : 'var(--sw-text)',
                        borderColor: 'var(--sw-border)',
                      }}
                    >
                      例句 {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-2xl font-bold">{VOICE_PROMPTS[voicePromptIdx]}</p>

              {/* Web Audio API / DEMO Waveform Visualization */}
              <AudioWaveform
                active={recording}
                useRealMic={useRealMic}
                seedOffset={voicePromptIdx * 1.4}
                onMicError={(msg) => setMicFallbackMsg(msg)}
              />

              <div className="flex flex-wrap gap-3">
                {!recording ? (
                  <TouchButton
                    variant="primary"
                    disabled={!micAuthorized}
                    onClick={() => {
                      setRecording(true);
                      setRecognizedVoiceText('');
                    }}
                    icon={<Mic className="w-5 h-5" />}
                  >
                    开始录音测试
                  </TouchButton>
                ) : (
                  <TouchButton
                    variant="danger"
                    onClick={handleStopVoiceRecording}
                    icon={<Square className="w-5 h-5" />}
                  >
                    停止并识别
                  </TouchButton>
                )}
                <TouchButton variant="secondary" onClick={() => setStep(5)} icon={<SkipForward className="w-5 h-5" />}>
                  跳过语音校准
                </TouchButton>
              </div>

              {recognizedVoiceText && (
                <div className="p-4 rounded-[12px] border space-y-3" style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-surface)' }}>
                  <label htmlFor="voice-calib-edit" className="block text-sm font-semibold">
                    识别结果（如不准确可直接修改，或重新录制）：
                  </label>
                  <input
                    id="voice-calib-edit"
                    type="text"
                    value={recognizedVoiceText}
                    onChange={(e) => setRecognizedVoiceText(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-[10px] border text-base"
                    style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
                  />
                  <div className="flex flex-wrap gap-2.5">
                    <TouchButton
                      size="compact"
                      variant={voiceConfirmed ? 'soft' : 'primary'}
                      onClick={() => setVoiceConfirmed(true)}
                      icon={<CheckCircle2 className="w-4 h-4" />}
                    >
                      {voiceConfirmed ? '已确认识别准确' : '确认结果准确'}
                    </TouchButton>
                    <TouchButton
                      size="compact"
                      variant="secondary"
                      onClick={() => {
                        setRecognizedVoiceText('');
                        setRecording(true);
                      }}
                      icon={<RotateCcw className="w-4 h-4" />}
                    >
                      重新录制
                    </TouchButton>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Step 5: Personalized Adaptation Plan */}
        {step === 5 && (
          <section className="sw-card p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-xl font-bold">第五步：为你生成的个体化适配方案</h3>
              <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                你可以对比默认参数与 AI 建议参数，并自主决定是否应用或微调。
              </p>
            </div>

            {/* 5-Stage AI Individual Modeling Process */}
            <div className="p-4 rounded-[14px] border space-y-3" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold">AI 个体交互特征建模过程</p>
                <div className="flex flex-wrap gap-2">
                  <TouchButton
                    size="compact"
                    variant="secondary"
                    onClick={() => {
                      if (modelingStage >= 4) setModelingStage(0);
                      setModelingPlaying((p) => !p);
                    }}
                    icon={modelingPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  >
                    {modelingPlaying ? '暂停推演' : '回放建模流程'}
                  </TouchButton>
                  <TouchButton
                    size="compact"
                    variant="soft"
                    onClick={() => {
                      setModelingPlaying(false);
                      setModelingStage(4);
                    }}
                  >
                    直接查看结果
                  </TouchButton>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {[
                  { title: '1. 原始触控采集', desc: `${records.length} 组落点与 ${pressDurations.length} 次按压` },
                  { title: '2. 时空特征提取', desc: `平均偏移 ${recommendation.summary.meanOffsetPx}px` },
                  { title: '3. 个体特征建模', desc: '建立偏移分布与防抖窗口' },
                  { title: '4. 参数生成', desc: `建议键宽 ${recommendation.recommendedKeySizePx}px` },
                  { title: '5. 用户确认', desc: '保留手动修改与撤销权' },
                ].map((stage, idx) => (
                  <AlgorithmNode
                    key={stage.title}
                    title={stage.title}
                    desc={stage.desc}
                    techTone={false}
                    status={idx < modelingStage ? 'done' : idx === modelingStage ? 'active' : 'idle'}
                    onClick={() => {
                      setModelingPlaying(false);
                      setModelingStage(idx);
                    }}
                  />
                ))}
              </div>
            </div>

            {appliedBanner && (
              <StatusNotice
                tone="success"
                title="已应用你的个性化交互方案"
                message="所有按键尺寸、间距、防抖阈值与补偿半径已即时生效。"
                actionLabel="前往智能输入工作台"
                onAction={() => navigate('student-workbench')}
              />
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--sw-border)' }}>
                    <th className="py-3 px-4 font-bold">适配参数项</th>
                    <th className="py-3 px-4 font-bold">系统默认参数</th>
                    <th className="py-3 px-4 font-bold" style={{ color: 'var(--sw-primary)' }}>
                      AI 建议方案（基于本次 {recommendation.summary.sampleCount} 组样本）
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--sw-border)' }}>
                  <tr>
                    <td className="py-3 px-4 font-medium">推荐按键大小</td>
                    <td className="py-3 px-4 font-mono">{settings.keySizePx} px</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <AnimatedMetric value={recommendation.recommendedKeySizePx} suffix=" px" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">推荐按键间距</td>
                    <td className="py-3 px-4 font-mono">{settings.keyGapPx} px</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <AnimatedMetric value={recommendation.recommendedKeyGapPx} suffix=" px" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">最短有效触控时长</td>
                    <td className="py-3 px-4 font-mono">{settings.minValidTouchMs} ms</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <AnimatedMetric value={recommendation.recommendedMinTouchMs} suffix=" ms" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">长按确认时长</td>
                    <td className="py-3 px-4 font-mono">{settings.longPressConfirmMs} ms</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <AnimatedMetric value={recommendation.recommendedLongPressMs} suffix=" ms" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">重复触碰过滤防抖</td>
                    <td className="py-3 px-4 font-mono">{settings.debounceMs} ms</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <AnimatedMetric value={recommendation.recommendedDebounceMs} suffix=" ms" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">触控区域补偿半径</td>
                    <td className="py-3 px-4 font-mono">+{settings.compensationRadiusPx} px</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <AnimatedMetric value={recommendation.recommendedCompensationRadiusPx} prefix="+" suffix=" px" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">候选确认策略</td>
                    <td className="py-3 px-4">边界2键确认</td>
                    <td className="py-3 px-4 font-semibold">{recommendation.candidateStrategy}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <TouchButton
                variant="primary"
                size="large"
                onClick={handleApplyRecommendation}
                icon={<CheckCircle2 className="w-5 h-5" />}
              >
                应用建议方案
              </TouchButton>
              <TouchButton
                variant="secondary"
                size="standard"
                onClick={() => navigate('student-settings')}
                icon={<Sliders className="w-5 h-5" />}
              >
                手动修改参数
              </TouchButton>
              <TouchButton
                variant="soft"
                size="standard"
                onClick={() => navigate('student-home')}
              >
                保持默认设置并返回
              </TouchButton>
            </div>
          </section>
        )}

        {/* Bottom Step Controls */}
        <div className="flex items-center justify-between gap-4">
          <TouchButton
            variant="secondary"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5)}
            icon={<ArrowLeft className="w-5 h-5" />}
          >
            上一步
          </TouchButton>
          <div className="flex items-center gap-3">
            {step < 5 && (
              <>
                <TouchButton
                  variant="soft"
                  onClick={() => setStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5)}
                >
                  跳过本步
                </TouchButton>
                <TouchButton
                  variant="primary"
                  onClick={() => setStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5)}
                  icon={<ArrowRight className="w-5 h-5" />}
                >
                  下一步
                </TouchButton>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
