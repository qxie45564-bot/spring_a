import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Keyboard,
  Microscope,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SpringWingLogo } from '../components/common/SpringWingLogo';
import { TouchButton } from '../components/common/DesignSystemPrimitives';
import {
  AmbientArchitecturalField,
  AnimatedMetric,
  EditorialReveal,
  KineticShowcaseStrip,
  MOTION_EASING,
  SegmentedGlideTabs,
  useEffectiveMotion,
} from '../components/motion/MotionPrimitives';
import { apiService } from '../services/apiService';

export const LoginPage: React.FC = () => {
  const { loginAs, settings, setThemeMode } = useAppStore();
  const { isStatic, durationNormal } = useEffectiveMotion();
  const [selectedPortal, setSelectedPortal] = useState<'student' | 'teacher' | 'researcher'>('student');
  const [account, setAccount] = useState('lin_student');
  const [password, setPassword] = useState('springwing2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [transitioningOut, setTransitioningOut] = useState(false);
  const [skipIntro, setSkipIntro] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalContent, setModalContent] = useState<'help' | 'privacy' | 'forgot' | null>(null);

  useEffect(() => {
    if (isStatic || skipIntro) {
      setIntroFinished(true);
      return;
    }
    const t = window.setTimeout(() => setIntroFinished(true), 1350);
    return () => window.clearTimeout(t);
  }, [isStatic, skipIntro]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account.trim() || !password.trim()) {
      setErrorMsg('请输入账号与密码后重试，或使用下方“无障碍快速体验登录”。');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      await apiService.login({ account, role: selectedPortal });
      setTransitioningOut(true);
      window.setTimeout(() => {
        loginAs(selectedPortal, account);
      }, isStatic ? 0 : 180);
    } finally {
      setLoading(false);
    }
  };

  const handleAccessibleQuickLogin = () => {
    setErrorMsg('');
    setTransitioningOut(true);
    window.setTimeout(() => {
      loginAs(selectedPortal, selectedPortal === 'student' ? '林同学（无障碍入口）' : undefined);
    }, isStatic ? 0 : 160);
  };

  return (
    <motion.div
      animate={{ opacity: transitioningOut ? 0 : 1 }}
      transition={{ duration: isStatic ? 0 : 0.18, ease: 'easeOut' }}
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ backgroundColor: 'var(--sw-bg)', color: 'var(--sw-text)' }}
    >
      {/* Left Brand Visual Area */}
      <section
        aria-label="春和有翼品牌理念介绍"
        className="lg:w-[54%] p-6 sm:p-10 lg:p-14 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r"
        style={{
          backgroundColor: 'var(--sw-surface-soft)',
          borderColor: 'var(--sw-border)',
        }}
      >
        <AmbientArchitecturalField variant="warm" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <SpringWingLogo
            size={46}
            variant="student"
            showWordmark
            animateEntrance
            skipAnimation={skipIntro}
            slogan="让每一种表达，都能被准确理解"
          />
          <div className="flex items-center gap-2">
            {!introFinished && !isStatic && (
              <button
                type="button"
                onClick={() => setSkipIntro(true)}
                className="min-h-[44px] px-3 rounded-[10px] border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--sw-surface)',
                  borderColor: 'var(--sw-border)',
                  color: 'var(--sw-text-secondary)',
                }}
              >
                跳过动效
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setThemeMode(settings.themeMode === 'high-contrast' ? 'light' : 'high-contrast')
              }
              className="min-h-[44px] px-3.5 rounded-[10px] border text-xs font-semibold cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--sw-surface)',
                borderColor: 'var(--sw-border)',
                color: 'var(--sw-text)',
              }}
            >
              {settings.themeMode === 'high-contrast' ? '恢复标准视觉' : '高对比度模式'}
            </button>
          </div>
        </div>

        <div className="relative z-10 my-7 lg:my-8 grid grid-cols-1 xl:grid-cols-12 gap-7 items-center">
          <div className="xl:col-span-7 space-y-4">
            <EditorialReveal delay={0.05}>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold tracking-wide" style={{ color: 'var(--sw-primary-hover)' }}>
                <span className="w-6 h-px shrink-0" style={{ backgroundColor: 'var(--sw-primary)' }} aria-hidden="true" />
                <span>第二十届“挑战杯”全国大学生课外学术科技作品竞赛 · “人工智能+”专项赛培育项目</span>
              </div>
            </EditorialReveal>
            <EditorialReveal delay={0.12}>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-balance">
                春和有翼 <span className="font-semibold opacity-75">SpringWing AI</span>
              </h1>
            </EditorialReveal>
            <EditorialReveal delay={0.18}>
              <p
                className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(92deg, var(--sw-primary-hover) 0%, var(--sw-primary) 55%, #B7791F 100%)',
                }}
              >
                让每一种表达，都能被准确理解。
              </p>
            </EditorialReveal>
            <EditorialReveal delay={0.24}>
              <p className="text-base leading-relaxed" style={{ color: 'var(--sw-text-secondary)' }}>
                AI主动适配每一种交互方式。不是让用户适应软件，而是让软件智能适应用户。
                以多模态感知与意图识别技术，支持运动障碍与构音障碍学生的自主学习与学科表达。
              </p>
            </EditorialReveal>

            {/* Meez-inspired Large Editorial Tabular Proof Row */}
            <div className="grid grid-cols-3 gap-4 pt-3 border-t" style={{ borderColor: 'var(--sw-border)' }}>
              <div>
                <p className="text-2xl sm:text-[30px] font-bold font-mono leading-none" style={{ color: 'var(--sw-text)' }}>
                  <AnimatedMetric value={74} decimals={0} suffix="px" />
                </p>
                <p className="text-[11px] font-semibold mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                  自适应安全触控键宽
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-[30px] font-bold font-mono leading-none" style={{ color: 'var(--sw-primary-hover)' }}>
                  <AnimatedMetric value={7.9} decimals={1} suffix="ms" />
                </p>
                <p className="text-[11px] font-semibold mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                  端侧触控意图推理延迟
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-[30px] font-bold font-mono leading-none" style={{ color: 'var(--sw-text)' }}>
                  <AnimatedMetric value={95.2} decimals={1} suffix="%" />
                </p>
                <p className="text-[11px] font-semibold mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                  公式结构解析率 (DEMO)
                </p>
              </div>
            </div>
          </div>

          {/* Original Abstract Wing + Signal Trajectory + Neural Growth SVG */}
          <div className="xl:col-span-5 flex justify-center">
            <svg
              viewBox="0 0 320 260"
              className="w-full max-w-[300px] h-auto"
              role="img"
              aria-label="春和有翼抽象羽翼与数字交互轨迹视觉图形"
            >
              <rect
                x="12"
                y="12"
                width="296"
                height="236"
                rx="28"
                fill="var(--sw-surface)"
                stroke="var(--sw-border)"
                strokeWidth="1.5"
              />
              {/* Soft organic sunrise / growth arc */}
              <motion.circle
                cx="222"
                cy="86"
                r="46"
                fill="var(--sw-accent)"
                fillOpacity="0.18"
                initial={isStatic || skipIntro ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.25 }}
              />
              {/* Primary abstract wing curves (one-shot draw from center outward) */}
              <motion.path
                d="M48 192 C72 120, 128 76, 250 66 C222 126, 174 162, 108 172"
                fill="none"
                stroke="var(--sw-primary)"
                strokeWidth="4.5"
                strokeLinecap="round"
                initial={isStatic || skipIntro ? false : { pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.2, ease: MOTION_EASING }}
              />
              <motion.path
                d="M66 210 C118 198, 184 166, 238 118"
                fill="none"
                stroke="var(--sw-accent)"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={isStatic || skipIntro ? false : { pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.32, ease: MOTION_EASING }}
              />
              {/* Subtle trajectory grid lines */}
              <path
                d="M54 146 Q 140 120 250 146"
                fill="none"
                stroke="var(--sw-primary)"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                opacity="0.5"
              />
              {/* Interaction intent nodes */}
              <motion.circle
                cx="108"
                cy="172"
                r="7"
                fill="var(--sw-primary)"
                initial={isStatic || skipIntro ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.1 }}
              />
              <motion.circle
                cx="164"
                cy="120"
                r="6"
                fill="var(--sw-accent)"
                initial={isStatic || skipIntro ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.55 }}
              />
              <motion.circle
                cx="250"
                cy="66"
                r="8"
                fill="var(--sw-primary)"
                initial={isStatic || skipIntro ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.72 }}
              />
              <motion.circle
                cx="238"
                cy="118"
                r="5"
                fill="var(--sw-primary)"
                opacity="0.7"
                initial={isStatic || skipIntro ? false : { opacity: 0 }}
                animate={{ opacity: 0.7 }}
                transition={{ duration: 0.25, delay: 0.8 }}
              />
              <motion.text
                x="48"
                y="228"
                fontSize="12"
                fill="var(--sw-text-secondary)"
                fontWeight="600"
                initial={isStatic || skipIntro ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.9 }}
              >
                感知 · 建模 · 识别 · 表达
              </motion.text>
            </svg>
          </div>
        </div>

        {/* Meez-inspired Interactive Kinetic Capability Preview Strip */}
        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--sw-text-secondary)' }}>
            <span className="font-semibold">核心技术模块微缩预览 · 点击可直达演示</span>
            <span className="font-mono opacity-80">悬停可暂停浏览</span>
          </div>
          <KineticShowcaseStrip
            items={[
              {
                id: 'touch',
                tag: '端侧时空补偿',
                title: 'AI触控意图识别',
                metric: '93.8%',
                onSelect: () => loginAs('researcher', '竞赛评审演示', 'research-touch-lab'),
                visual: (
                  <svg viewBox="0 0 180 42" className="w-full h-9" aria-hidden="true">
                    <rect x="8" y="8" width="30" height="26" rx="6" fill="var(--sw-surface)" stroke="var(--sw-border)" />
                    <rect x="44" y="8" width="30" height="26" rx="6" fill="var(--sw-surface-soft)" stroke="var(--sw-primary)" strokeWidth="1.5" />
                    <rect x="80" y="8" width="30" height="26" rx="6" fill="var(--sw-surface)" stroke="var(--sw-border)" />
                    <path d="M 32 30 Q 48 12 59 21" fill="none" stroke="var(--sw-accent)" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="32" cy="30" r="3" fill="#4F7FA8" />
                    <circle cx="59" cy="21" r="3.5" fill="var(--sw-primary)" />
                    <text x="122" y="25" fontSize="10" fontWeight="700" fill="var(--sw-primary-hover)" className="font-mono">D→F 候选</text>
                  </svg>
                ),
              },
              {
                id: 'speech',
                tag: '个性化声学适配',
                title: '非标准语音建模',
                metric: 'CER 9.4%',
                onSelect: () => loginAs('researcher', '竞赛评审演示', 'research-speech-models'),
                visual: (
                  <div className="h-9 flex items-center justify-between gap-1 px-1" aria-hidden="true">
                    {[28, 52, 80, 44, 92, 65, 38, 72, 86, 48, 34, 62].map((h, i) => (
                      <span
                        key={i}
                        className="w-2 rounded-full"
                        style={{
                          height: `${Math.round((h / 100) * 28)}px`,
                          backgroundColor: i % 3 === 0 ? 'var(--sw-accent)' : 'var(--sw-primary)',
                          opacity: 0.85,
                        }}
                      />
                    ))}
                  </div>
                ),
              },
              {
                id: 'formula',
                tag: 'AST 语义树',
                title: '学科公式结构解析',
                metric: '95.2%',
                onSelect: () => loginAs('student', '林同学（无障碍入口）', 'student-formula'),
                visual: (
                  <div className="h-9 flex items-center justify-between gap-1.5 px-1 text-[11px] font-mono whitespace-nowrap" aria-hidden="true">
                    <span style={{ color: 'var(--sw-text-secondary)' }}>x平方加2x</span>
                    <span style={{ color: 'var(--sw-primary)' }}>→</span>
                    <span className="font-bold" style={{ color: 'var(--sw-primary-hover)' }}>x² + 2x − 3 = 0</span>
                  </div>
                ),
              },
              {
                id: 'fusion',
                tag: '动态权重门控',
                title: '多模态协同决策',
                metric: '3 通道',
                onSelect: () => loginAs('researcher', '竞赛评审演示', 'research-multimodal-fusion'),
                visual: (
                  <div className="h-9 flex flex-col justify-center gap-1.5 px-1" aria-hidden="true">
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--sw-surface)' }}>
                      <div className="h-full rounded-full" style={{ width: '64%', backgroundColor: 'var(--sw-primary)' }} />
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--sw-surface)' }}>
                      <div className="h-full rounded-full" style={{ width: '36%', backgroundColor: '#4F7FA8' }} />
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>

      {/* Right Login & Role Entry Area */}
      <section
        aria-label="账号登录与端入口选择"
        className="lg:w-[46%] p-6 sm:p-10 lg:p-14 flex flex-col justify-center"
        style={{ backgroundColor: 'var(--sw-surface)' }}
      >
        <motion.div
          initial={isStatic ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: durationNormal, ease: 'easeOut' }}
          className="w-full max-w-md mx-auto space-y-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">欢迎使用春和有翼</h2>
            <p className="text-sm mt-1.5" style={{ color: 'var(--sw-text-secondary)' }}>
              请选择目标使用端口并完成身份验证（演示环境已预置体验账号）。
            </p>
          </div>

          {/* Role / Portal Selector with Meez-inspired Segmented Glide */}
          <SegmentedGlideTabs
            roleType="radiogroup"
            ariaLabel="选择登录端口"
            layoutId="login-portal-glide"
            className="w-full grid grid-cols-3"
            value={selectedPortal}
            onChange={(next) => {
              setSelectedPortal(next);
              setAccount(
                next === 'student'
                  ? 'lin_student'
                  : next === 'teacher'
                    ? 'chen_teacher'
                    : 'zhang_researcher'
              );
            }}
            items={[
              { id: 'student', label: '学生端', icon: <UserCheck className="w-4 h-4" /> },
              { id: 'teacher', label: '教师端', icon: <GraduationCap className="w-4 h-4" /> },
              { id: 'researcher', label: '科研管理端', icon: <Microscope className="w-4 h-4" /> },
            ]}
          />

          {errorMsg && (
            <motion.div
              role="alert"
              initial={isStatic ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="p-3.5 rounded-[12px] border flex items-start gap-2.5 text-sm"
              style={{ borderColor: 'var(--sw-error)', color: 'var(--sw-error)' }}
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-semibold">登录提示</p>
                <p>{errorMsg}</p>
              </div>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-account" className="block text-sm font-semibold mb-1.5">
                用户账号
              </label>
              <input
                id="login-account"
                type="text"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="请输入学生/教师/科研账号"
                className="w-full min-h-[54px] px-4 rounded-[12px] border text-base"
                style={{
                  backgroundColor: 'var(--sw-bg)',
                  borderColor: 'var(--sw-border)',
                  color: 'var(--sw-text)',
                }}
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold mb-1.5">
                登录密码
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full min-h-[54px] pl-4 pr-14 rounded-[12px] border text-base"
                  style={{
                    backgroundColor: 'var(--sw-bg)',
                    borderColor: 'var(--sw-border)',
                    color: 'var(--sw-text)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  className="absolute right-2 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer"
                  style={{ color: 'var(--sw-text-secondary)' }}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-5 h-5 accent-[#397D76]"
                />
                <span>记住登录状态</span>
              </label>
              <button
                type="button"
                onClick={() => setModalContent('forgot')}
                className="underline cursor-pointer min-h-[44px] px-2"
                style={{ color: 'var(--sw-primary)' }}
              >
                忘记密码
              </button>
            </div>

            <TouchButton
              type="submit"
              variant="primary"
              size="large"
              loading={loading}
              className="w-full"
              icon={<ArrowRight className="w-5 h-5" />}
            >
              登录进入{selectedPortal === 'student' ? '学生学习端' : selectedPortal === 'teacher' ? '教师管理端' : 'AI科研管理端'}
            </TouchButton>
          </form>

          {/* Accessible login & Challenge Cup Demo shortcut */}
          <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--sw-border)' }}>
            <TouchButton
              variant="soft"
              size="standard"
              className="w-full"
              onClick={handleAccessibleQuickLogin}
              icon={<Keyboard className="w-5 h-5" />}
            >
              无障碍演示快速登录（当前端口）
            </TouchButton>

            <TouchButton
              variant="tech"
              size="standard"
              className="w-full"
              onClick={() => loginAs('researcher', '竞赛评审演示', 'demo-center')}
              icon={<Award className="w-5 h-5" />}
            >
              第二十届“挑战杯”技术演示中心（独立入口）
            </TouchButton>
          </div>

          <div className="flex items-center justify-between text-sm pt-1" style={{ color: 'var(--sw-text-secondary)' }}>
            <button
              type="button"
              onClick={() => setModalContent('help')}
              className="inline-flex items-center gap-1.5 min-h-[44px] cursor-pointer hover:underline"
            >
              <HelpCircle className="w-4 h-4" />
              <span>操作帮助</span>
            </button>
            <button
              type="button"
              onClick={() => setModalContent('privacy')}
              className="inline-flex items-center gap-1.5 min-h-[44px] cursor-pointer hover:underline"
            >
              <Shield className="w-4 h-4" />
              <span>隐私政策与数据授权说明</span>
            </button>
          </div>
        </motion.div>
      </section>

      {modalContent && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="sw-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                {modalContent === 'privacy'
                  ? '隐私保护与数据授权原则'
                  : modalContent === 'forgot'
                    ? '密码重置说明'
                    : '登录与无障碍操作帮助'}
              </h3>
              <button
                type="button"
                onClick={() => setModalContent(null)}
                aria-label="关闭弹窗"
                className="min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--sw-border)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm space-y-2.5" style={{ color: 'var(--sw-text-secondary)' }}>
              {modalContent === 'privacy' && (
                <>
                  <p>1. 所有交互校准与语音样本均需获得本人或监护人明确授权后方可用于个体模型适配。</p>
                  <p>2. 科研端仅展示匿名编号（如 SW-U014）下的交互统计特征，不暴露真实姓名、联系方式或健康诊断信息。</p>
                  <p>3. 您可随时在“无障碍设置中心”撤回授权或一键清除个人交互数据。</p>
                </>
              )}
              {modalContent === 'forgot' && (
                <p>请联系所在学校融合教育支持教师重置账号密码，或使用演示体验账号（lin_student / springwing2026）直接体验原型功能。</p>
              )}
              {modalContent === 'help' && (
                <p>支持全程键盘 Tab 切换焦点与回车确认；上方提供“高对比度模式”开关，帮助视觉疲劳或弱视用户清晰识别控件边界。</p>
              )}
            </div>
            <div className="flex justify-end">
              <TouchButton size="compact" variant="primary" onClick={() => setModalContent(null)}>
                <CheckCircle2 className="w-4 h-4" />
                确定
              </TouchButton>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
