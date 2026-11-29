import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Keyboard,
  Layers,
  MessageSquareHeart,
  RefreshCw,
  Sigma,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { InputMode } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { TouchButton } from '../../components/common/DesignSystemPrimitives';
import {
  AmbientArchitecturalField,
  AnimatePresence,
  EditorialReveal,
  MOTION_EASING,
  SpotlightCard,
  useEffectiveMotion,
} from '../../components/motion/MotionPrimitives';
import { motion } from 'motion/react';

const MODE_LABELS: Record<InputMode, string> = {
  adaptive_touch: '智能触控补偿输入',
  physical_keyboard: '实体键盘辅助防抖',
  voice: '个性化语音输入',
  multimodal: '多模态融合输入',
  switch_scan: '辅助开关分组扫描',
};

export const StudentHomePage: React.FC = () => {
  const { user, navigate, activeInputMode, settings, records } = useAppStore();
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const { isStatic, durationFast } = useEffectiveMotion();

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Warm, calm welcome banner with subtle architectural depth */}
        <section
          aria-label="欢迎与当前交互状态"
          className="sw-card relative overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{ backgroundColor: 'var(--sw-surface-soft)' }}
        >
          <AmbientArchitecturalField variant="warm" />
          <div className="relative z-10 space-y-2">
            <EditorialReveal delay={0.04}>
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--sw-primary-hover)' }}>
                <span className="w-5 h-px shrink-0" style={{ backgroundColor: 'var(--sw-primary)' }} aria-hidden="true" />
                <span>{user.displayName}，春和有翼已为你准备好稳定的学习环境</span>
              </div>
            </EditorialReveal>
            <EditorialReveal delay={0.1}>
              <h2 className="text-2xl sm:text-3xl font-bold leading-snug text-balance">
                欢迎回来，今天想学习什么？
              </h2>
            </EditorialReveal>
            <EditorialReveal delay={0.16}>
              <p className="text-base sm:text-lg" style={{ color: 'var(--sw-text-secondary)' }}>
                你的个性化交互方案已准备就绪。
              </p>
            </EditorialReveal>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <TouchButton
              variant="secondary"
              size="standard"
              onClick={() => setPlanModalOpen(true)}
              icon={<Sliders className="w-5 h-5" />}
            >
              查看我的交互方案
            </TouchButton>
            <TouchButton
              variant="primary"
              size="standard"
              onClick={() => navigate('student-calibration')}
              icon={<RefreshCw className="w-5 h-5" />}
            >
              重新校准
            </TouchButton>
          </div>
        </section>

        {/* Non-uniform hierarchical core function entry cards (position-locked, zero jump) */}
        <section aria-label="核心学习与表达入口" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Dominant Card: Intelligent Input Workbench (7 cols) */}
          <SpotlightCard liftOnHover={false} className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 group hover:border-[var(--sw-primary)] active:bg-[var(--sw-surface-soft)]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
              <div className="space-y-3 max-w-md">
                <span className="text-sm font-semibold" style={{ color: 'var(--sw-primary)' }}>
                  核心工作台 · 稳定输入与防误触
                </span>
                <h3 className="text-2xl sm:text-[28px] font-bold">开始智能输入</h3>
                <p className="text-base leading-relaxed" style={{ color: 'var(--sw-text-secondary)' }}>
                  选择适合你的方式，表达自己的想法。支持智能触控偏移补偿、防抖过滤、多模态协同与随时一键撤销。
                </p>
              </div>
              {/* Abstract keyboard & trajectory graphic */}
              <svg
                viewBox="0 0 140 100"
                className="w-32 h-24 shrink-0 transition-opacity duration-200"
                aria-hidden="true"
              >
                <rect x="6" y="14" width="128" height="72" rx="14" fill="var(--sw-surface-soft)" stroke="var(--sw-border)" strokeWidth="1.5" />
                <rect x="16" y="26" width="24" height="20" rx="6" fill="var(--sw-surface)" stroke="var(--sw-primary)" strokeWidth="1.5" />
                <rect x="46" y="26" width="24" height="20" rx="6" fill="var(--sw-primary)" />
                <rect x="76" y="26" width="24" height="20" rx="6" fill="var(--sw-surface)" stroke="var(--sw-border)" strokeWidth="1.5" />
                <rect x="106" y="26" width="18" height="20" rx="6" fill="var(--sw-surface)" stroke="var(--sw-border)" strokeWidth="1.5" />
                <rect x="26" y="54" width="88" height="20" rx="6" fill="var(--sw-surface)" stroke="var(--sw-border)" strokeWidth="1.5" />
                <path d="M22 68 Q 58 22 98 40" fill="none" stroke="var(--sw-accent)" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="58" cy="36" r="4" fill="var(--sw-accent)" />
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <TouchButton
                variant="primary"
                size="large"
                onClick={() => navigate('student-workbench')}
                icon={<Keyboard className="w-6 h-6" />}
              >
                开始输入
              </TouchButton>
              <TouchButton
                variant="soft"
                size="standard"
                onClick={() => navigate('student-multimodal')}
                icon={<Layers className="w-5 h-5" />}
              >
                多模态混合输入
              </TouchButton>
            </div>
          </SpotlightCard>

          {/* Right Column Stacked Asymmetric Cards (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Formula Editor Card */}
            <div className="sw-card p-6 flex items-center justify-between gap-4 group hover:border-[var(--sw-primary)] hover:shadow-md active:bg-[var(--sw-surface-soft)]">
              <div className="space-y-2">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Sigma className="w-5 h-5 transition-colors duration-150 group-hover:text-[#E8B36C]" style={{ color: 'var(--sw-primary)' }} aria-hidden="true" />
                  <span>学科公式编辑</span>
                </h3>
                <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                  轻松表达数学、物理和化学公式，支持分式根号结构点选与口述转换。
                </p>
                <div className="pt-1">
                  <TouchButton
                    variant="outline"
                    size="compact"
                    onClick={() => navigate('student-formula')}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    打开公式编辑器
                  </TouchButton>
                </div>
              </div>
              <div
                className="w-20 h-20 rounded-[14px] flex items-center justify-center shrink-0 font-mono text-lg font-bold transition-colors duration-150"
                style={{ backgroundColor: 'var(--sw-surface-soft)', color: 'var(--sw-primary-hover)' }}
                aria-hidden="true"
              >
                √x²
              </div>
            </div>

            {/* Learning Space + Independent Exam */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <div className="sw-card p-5 flex flex-col justify-between gap-3 group hover:border-[var(--sw-primary)] hover:shadow-md active:bg-[var(--sw-surface-soft)]">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <BookOpen className="w-5 h-5 transition-colors duration-150 group-hover:text-[#E8B36C]" style={{ color: 'var(--sw-primary)' }} aria-hidden="true" />
                    <span>学习空间</span>
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                    使用无障碍朗读与笔记工具进行自主学习。
                  </p>
                </div>
                <TouchButton
                  variant="soft"
                  size="compact"
                  onClick={() => navigate('student-learning')}
                >
                  进入学习空间
                </TouchButton>
              </div>

              <div className="sw-card p-5 flex flex-col justify-between gap-3 group hover:border-[var(--sw-primary)] hover:shadow-md active:bg-[var(--sw-surface-soft)]">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 transition-colors duration-150 group-hover:text-[#E8B36C]" style={{ color: 'var(--sw-primary)' }} aria-hidden="true" />
                    <span>独立答题</span>
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                    在低干扰专注环境中完成自己的知识表达。
                  </p>
                </div>
                <TouchButton
                  variant="soft"
                  size="compact"
                  onClick={() => navigate('student-exam')}
                >
                  进入独立答题
                </TouchButton>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Row: Personalized Interaction Status + Recent Records (No rankings, no anxiety) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section aria-label="个性化交互状态" className="lg:col-span-5 sw-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">个性化交互状态</h3>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-semibold transition-colors duration-200"
                style={{
                  color: 'var(--sw-success)',
                  borderColor: 'var(--sw-success)',
                  backgroundColor: 'var(--sw-surface-soft)',
                }}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                已就绪
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>主要输入方式</dt>
                <dd className="font-semibold mt-1">{MODE_LABELS[activeInputMode]}</dd>
              </div>
              <div className="p-3 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>触控补偿状态</dt>
                <dd className="font-semibold mt-1">
                  {settings.compensationPaused
                    ? '已手动暂停'
                    : settings.aiAdaptationEnabled
                      ? `开启（半径 ${settings.compensationRadiusPx}px）`
                      : '基础直出'}
                </dd>
              </div>
              <div className="p-3 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>语音辅助状态</dt>
                <dd className="font-semibold mt-1">
                  {settings.voiceEnabled ? '已启用候选语音输入' : '未开启语音'}
                </dd>
              </div>
              <div className="p-3 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <dt style={{ color: 'var(--sw-text-secondary)' }}>最近一次校准</dt>
                <dd className="font-semibold mt-1 font-mono">{settings.lastCalibratedAt}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <TouchButton
                variant="secondary"
                size="compact"
                onClick={() => navigate('student-aac')}
                icon={<MessageSquareHeart className="w-4 h-4" />}
              >
                辅助沟通板
              </TouchButton>
              <TouchButton
                variant="secondary"
                size="compact"
                onClick={() => navigate('student-assistant')}
                icon={<Sparkles className="w-4 h-4" />}
              >
                AI学习助手
              </TouchButton>
            </div>
          </section>

          <section aria-label="最近使用的学习与表达记录" className="lg:col-span-7 sw-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">最近使用</h3>
              <TouchButton variant="secondary" size="compact" onClick={() => navigate('student-records')}>
                查看全部记录
              </TouchButton>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--sw-border)' }}>
              {records.slice(0, 4).map((rec) => (
                <div key={rec.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs mb-0.5" style={{ color: 'var(--sw-text-secondary)' }}>
                      <span>{rec.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {rec.updatedAt}
                      </span>
                    </div>
                    <p className="font-semibold text-base truncate">{rec.title}</p>
                    <p className="text-sm truncate" style={{ color: 'var(--sw-text-secondary)' }}>
                      {rec.preview}
                    </p>
                  </div>
                  <TouchButton
                    variant="soft"
                    size="compact"
                    onClick={() =>
                      navigate(rec.type === '学科公式' ? 'student-formula' : 'student-workbench')
                    }
                  >
                    继续
                  </TouchButton>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* View My Interaction Plan Modal */}
      <AnimatePresence>
        {planModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="我的个性化交互方案"
            initial={isStatic ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={isStatic ? undefined : { opacity: 0 }}
            transition={{ duration: durationFast, ease: MOTION_EASING }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={isStatic ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={isStatic ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: durationFast, ease: MOTION_EASING }}
              className="sw-card w-full max-w-lg p-6 space-y-4"
            >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">我的个性化交互方案</h3>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                aria-label="关闭弹窗"
                className="min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--sw-border)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>按键推荐尺寸</span>
                <p className="text-lg font-bold font-mono mt-0.5">{settings.keySizePx} px</p>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>按键推荐间距</span>
                <p className="text-lg font-bold font-mono mt-0.5">{settings.keyGapPx} px</p>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>最短有效触控</span>
                <p className="text-lg font-bold font-mono mt-0.5">{settings.minValidTouchMs} ms</p>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>重复触碰防抖</span>
                <p className="text-lg font-bold font-mono mt-0.5">{settings.debounceMs} ms</p>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>长按确认时长</span>
                <p className="text-lg font-bold font-mono mt-0.5">{settings.longPressConfirmMs} ms</p>
              </div>
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--sw-bg)' }}>
                <span style={{ color: 'var(--sw-text-secondary)' }}>触控偏移补偿半径</span>
                <p className="text-lg font-bold font-mono mt-0.5">+{settings.compensationRadiusPx} px</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <TouchButton variant="secondary" size="compact" onClick={() => { setPlanModalOpen(false); navigate('student-settings'); }}>
                手动调整参数
              </TouchButton>
              <TouchButton variant="primary" size="compact" onClick={() => setPlanModalOpen(false)}>
                完成查看
              </TouchButton>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
};
