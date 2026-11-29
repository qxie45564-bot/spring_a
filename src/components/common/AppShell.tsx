import React, { useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  ClipboardCheck,
  Cpu,
  Database,
  FileSpreadsheet,
  FlaskConical,
  GitCompare,
  GraduationCap,
  HelpCircle,
  Home,
  Keyboard,
  Layers,
  LogOut,
  MessageSquareHeart,
  Mic,
  MicOff,
  PanelRightClose,
  PanelRightOpen,
  Scale,
  Settings,
  ShieldCheck,
  Sigma,
  Sliders,
  Sparkles,
  User,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { InputMode, PortalType, RouteId } from '../../types/platform';
import { getPortalFromRoute, useAppStore } from '../../store/useAppStore';
import { SpringWingLogo } from './SpringWingLogo';
import { TouchButton } from './DesignSystemPrimitives';
import { AnimatedPage, MotionSettings, useEffectiveMotion } from '../motion/MotionPrimitives';

interface NavItem {
  id: RouteId;
  label: string;
  icon: React.ReactNode;
}

const STUDENT_NAV: NavItem[] = [
  { id: 'student-home', label: '学习首页', icon: <Home className="w-5 h-5 shrink-0" /> },
  { id: 'student-calibration', label: '交互校准', icon: <Sliders className="w-5 h-5 shrink-0" /> },
  { id: 'student-workbench', label: '智能输入', icon: <Keyboard className="w-5 h-5 shrink-0" /> },
  { id: 'student-formula', label: '学科公式', icon: <Sigma className="w-5 h-5 shrink-0" /> },
  { id: 'student-multimodal', label: '多模态输入', icon: <Layers className="w-5 h-5 shrink-0" /> },
  { id: 'student-learning', label: '学习空间', icon: <BookOpen className="w-5 h-5 shrink-0" /> },
  { id: 'student-assistant', label: 'AI学习助手', icon: <Sparkles className="w-5 h-5 shrink-0" /> },
  { id: 'student-exam', label: '独立答题', icon: <ClipboardCheck className="w-5 h-5 shrink-0" /> },
  { id: 'student-aac', label: '辅助沟通', icon: <MessageSquareHeart className="w-5 h-5 shrink-0" /> },
  { id: 'student-records', label: '表达记录', icon: <FileSpreadsheet className="w-5 h-5 shrink-0" /> },
  { id: 'student-settings', label: '无障碍设置', icon: <Settings className="w-5 h-5 shrink-0" /> },
  { id: 'student-profile', label: '个人中心', icon: <User className="w-5 h-5 shrink-0" /> },
];

const RESEARCH_NAV: NavItem[] = [
  { id: 'research-overview', label: 'AI技术总览', icon: <Activity className="w-5 h-5 shrink-0" /> },
  { id: 'research-touch-lab', label: '触控意图实验室', icon: <Cpu className="w-5 h-5 shrink-0" /> },
  { id: 'research-comparison', label: '传统vsAI对照', icon: <GitCompare className="w-5 h-5 shrink-0" /> },
  { id: 'research-profiles', label: '交互能力画像', icon: <Users className="w-5 h-5 shrink-0" /> },
  { id: 'research-multimodal-fusion', label: '多模态融合中心', icon: <Layers className="w-5 h-5 shrink-0" /> },
  { id: 'research-speech-models', label: '个性化语音中心', icon: <Mic className="w-5 h-5 shrink-0" /> },
  { id: 'research-semantic-engine', label: '学科语义引擎', icon: <Sigma className="w-5 h-5 shrink-0" /> },
  { id: 'research-experiments', label: '算法对照实验', icon: <FlaskConical className="w-5 h-5 shrink-0" /> },
  { id: 'research-datasets', label: '交互数据管理', icon: <Database className="w-5 h-5 shrink-0" /> },
  { id: 'research-teacher', label: '教师管理端', icon: <GraduationCap className="w-5 h-5 shrink-0" /> },
  { id: 'research-audit', label: '答题安全审计', icon: <ShieldCheck className="w-5 h-5 shrink-0" /> },
  { id: 'research-models', label: 'AI模型管理', icon: <Scale className="w-5 h-5 shrink-0" /> },
  { id: 'research-system', label: '系统设置', icon: <Settings className="w-5 h-5 shrink-0" /> },
  { id: 'demo-center', label: '挑战杯演示中心', icon: <Award className="w-5 h-5 shrink-0" /> },
];

const INPUT_MODE_LABELS: Record<InputMode, string> = {
  adaptive_touch: '智能触控',
  physical_keyboard: '实体键盘',
  voice: '语音输入',
  multimodal: '多模态混合',
  switch_scan: '辅助开关扫描',
};

const ROUTE_TITLES: Record<RouteId, string> = {
  login: '登录与入口选择',
  'student-home': '学生学习首页',
  'student-calibration': 'AI交互能力校准',
  'student-workbench': '自适应智能输入工作台',
  'student-multimodal': '多模态智能输入中心',
  'student-formula': '学科公式智能编辑器',
  'student-learning': '无障碍学习空间',
  'student-assistant': 'AI个性化学习助手',
  'student-exam': '独立答题模式',
  'student-aac': '辅助沟通工具 (AAC)',
  'student-records': '学习与表达记录',
  'student-settings': '无障碍设置中心',
  'student-profile': '个人中心',
  'research-overview': 'AI技术运行总览',
  'research-profiles': '个体交互能力画像中心',
  'research-touch-lab': 'AI触控意图识别实验室',
  'research-multimodal-fusion': '多模态融合决策中心',
  'research-speech-models': '个性化语音模型中心',
  'research-semantic-engine': '学科语义转换引擎',
  'research-experiments': '算法对照实验中心',
  'research-comparison': '传统输入与AI输入实时对照实验',
  'research-datasets': '用户交互数据管理',
  'research-teacher': '特教与融合教育教师管理端',
  'research-audit': '答题安全审计中心',
  'research-models': 'AI模型管理中心',
  'research-system': '科研平台系统设置',
  'demo-center': '第二十届“挑战杯”技术演示中心',
};

interface AppShellProps {
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
  rightPanelTitle?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  rightPanel,
  rightPanelTitle = '辅助适配面板',
}) => {
  const {
    route,
    navigate,
    user,
    logout,
    activeInputMode,
    settings,
    updateSettings,
    setThemeMode,
    networkStatus,
    aiEngineStatus,
    micActive,
    toggleMic,
  } = useAppStore();

  const portal: PortalType = getPortalFromRoute(route);
  const { isStandard, isStatic } = useEffectiveMotion();
  const [rightOpen, setRightOpen] = useState(false);
  const [quickA11yOpen, setQuickA11yOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const navItems = portal === 'research' ? RESEARCH_NAV : STUDENT_NAV;
  const mobileQuickNav = portal === 'research' ? RESEARCH_NAV.slice(0, 5) : [
    STUDENT_NAV[0],
    STUDENT_NAV[2],
    STUDENT_NAV[3],
    STUDENT_NAV[7],
    STUDENT_NAV[10],
  ];

  const isResearch = portal === 'research';

  return (
    <div
      className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row"
      style={{
        backgroundColor: isResearch ? 'var(--sw-tech-bg)' : 'var(--sw-bg)',
        color: 'var(--sw-text)',
      }}
    >
      {/* Left Desktop Sidebar (232px) — Fixed order for motor stability */}
      <aside
        aria-label={isResearch ? '科研与管理导航' : '学生无障碍导航'}
        className="hidden lg:flex lg:flex-col lg:w-[236px] lg:h-full lg:shrink-0 border-r"
        style={{
          backgroundColor: isResearch ? 'var(--sw-tech-nav)' : 'var(--sw-surface)',
          borderColor: isResearch ? 'rgba(255,255,255,0.1)' : 'var(--sw-border)',
          color: isResearch ? '#FFFFFF' : 'var(--sw-text)',
        }}
      >
        <div
          className="h-[76px] px-5 flex items-center border-b shrink-0"
          style={{
            borderColor: isResearch ? 'rgba(255,255,255,0.12)' : 'var(--sw-border)',
          }}
        >
          <button
            type="button"
            onClick={() => navigate(isResearch ? 'research-overview' : 'student-home')}
            className="text-left cursor-pointer"
            aria-label="返回平台首页"
          >
            <SpringWingLogo
              size={36}
              variant={isResearch ? 'inverse' : 'student'}
              showWordmark
            />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                style={{
                  backgroundColor: active
                    ? isResearch
                      ? 'rgba(79, 127, 168, 0.34)'
                      : 'var(--sw-surface-soft)'
                    : 'transparent',
                  color: active
                    ? isResearch
                      ? '#FFFFFF'
                      : 'var(--sw-primary-hover)'
                    : isResearch
                      ? 'rgba(255,255,255,0.82)'
                      : 'var(--sw-text-secondary)',
                  borderColor: active
                    ? isResearch
                      ? 'rgba(255,255,255,0.28)'
                      : 'var(--sw-primary)'
                    : 'transparent',
                }}
                className="relative w-full min-h-[48px] px-3.5 py-2.5 rounded-[12px] border text-left flex items-center gap-3 text-sm font-semibold transition-colors duration-150 cursor-pointer"
              >
                {active && (
                  <motion.span
                    layoutId={isStandard && !isStatic ? 'sw-nav-active-bar' : undefined}
                    aria-hidden="true"
                    className="w-1 h-5 rounded-full shrink-0"
                    style={{ backgroundColor: isResearch ? '#E8B36C' : 'var(--sw-primary)' }}
                  />
                )}
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Role Switcher strictly separated for demo navigation between Student vs Research/Teacher */}
        <div
          className="p-3 border-t space-y-2 shrink-0"
          style={{
            borderColor: isResearch ? 'rgba(255,255,255,0.12)' : 'var(--sw-border)',
          }}
        >
          {user.role !== 'student' && (
            <button
              type="button"
              onClick={() =>
                navigate(isResearch ? 'student-home' : 'research-overview')
              }
              className="w-full min-h-[44px] px-3 rounded-[10px] text-xs font-semibold border cursor-pointer transition-colors"
              style={{
                borderColor: isResearch ? 'rgba(255,255,255,0.25)' : 'var(--sw-border)',
                color: isResearch ? '#FFFFFF' : 'var(--sw-text)',
                backgroundColor: isResearch ? 'rgba(255,255,255,0.08)' : 'var(--sw-surface-soft)',
              }}
            >
              {isResearch ? '预览学生无障碍端' : '返回科研与教师管理端'}
            </button>
          )}
          <div className="px-2 py-1 text-xs opacity-80 flex items-center justify-between">
            <span>当前身份：{user.displayName}</span>
            <span className="font-mono">{user.anonymousCode}</span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 lg:h-full lg:min-h-0 flex flex-col">
        {/* Top Status Bar (76px height, clean single-row) */}
        <header
          className="h-[76px] px-4 lg:px-6 border-b flex items-center justify-between gap-4 shrink-0"
          style={{
            backgroundColor: 'var(--sw-surface)',
            borderColor: isResearch ? 'var(--sw-tech-border)' : 'var(--sw-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden">
              <SpringWingLogo size={32} variant={isResearch ? 'tech' : 'student'} showWordmark={false} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg lg:text-xl font-bold truncate" style={{ color: 'var(--sw-text)' }}>
                {ROUTE_TITLES[route]}
              </h1>
              <p className="text-xs truncate hidden sm:block" style={{ color: 'var(--sw-text-secondary)' }}>
                输入方式：{INPUT_MODE_LABELS[activeInputMode]} · AI引擎：
                {aiEngineStatus === 'ready' ? '已就绪（个体适配开启）' : '基础降级输入模式'}
              </p>
            </div>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={micActive ? '关闭麦克风监听' : '开启麦克风监听'}
              className="hidden sm:inline-flex min-h-[44px] px-3 rounded-[10px] border items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors duration-150"
              style={{
                borderColor: micActive ? 'var(--sw-primary)' : 'var(--sw-border)',
                backgroundColor: micActive ? 'var(--sw-surface-soft)' : 'var(--sw-surface)',
                color: 'var(--sw-text)',
              }}
            >
              {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden xl:inline">{micActive ? '麦克风已开启' : '麦克风待机'}</span>
            </button>

            <span
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium"
              style={{ color: networkStatus === 'online' ? 'var(--sw-success)' : 'var(--sw-warning)' }}
            >
              {networkStatus === 'online' ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              <span>{networkStatus === 'online' ? '在线同步' : '本地离线模式'}</span>
            </span>

            <button
              type="button"
              onClick={() => setQuickA11yOpen(true)}
              aria-label="打开无障碍快捷设置"
              className="min-h-[44px] px-2.5 sm:px-3 rounded-[10px] border inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors duration-150"
              style={{
                borderColor: 'var(--sw-border)',
                backgroundColor: 'var(--sw-surface-soft)',
                color: 'var(--sw-text)',
              }}
            >
              <Sliders className="w-4 h-4" />
              <span className="hidden sm:inline">快捷无障碍</span>
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="查看操作帮助"
              className="hidden sm:inline-flex min-h-[44px] px-3 rounded-[10px] border items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors duration-150"
              style={{
                borderColor: 'var(--sw-border)',
                backgroundColor: 'var(--sw-surface)',
                color: 'var(--sw-text)',
              }}
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden xl:inline">帮助</span>
            </button>

            {rightPanel && (
              <button
                type="button"
                onClick={() => setRightOpen((v) => !v)}
                aria-expanded={rightOpen}
                aria-label={rightOpen ? `收起${rightPanelTitle}` : `展开${rightPanelTitle}`}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-[10px] border inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors duration-150"
                style={{
                  borderColor: 'var(--sw-primary)',
                  backgroundColor: rightOpen ? 'var(--sw-primary)' : 'var(--sw-surface)',
                  color: rightOpen ? 'var(--sw-primary-text)' : 'var(--sw-primary)',
                }}
              >
                {rightOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                <span className="hidden md:inline">{rightPanelTitle}</span>
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              aria-label="安全退出登录"
              className="min-h-[44px] px-2.5 sm:px-3 rounded-[10px] border inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors duration-150"
              style={{
                borderColor: 'var(--sw-border)',
                color: 'var(--sw-text-secondary)',
              }}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">退出</span>
            </button>
          </div>
        </header>

        {/* Content + Optional Collapsible Right Panel */}
        <div className="flex-1 flex min-h-0">
          <main className="flex-1 min-w-0 p-4 sm:p-6 pb-24 lg:pb-8 overflow-y-auto">
            <AnimatedPage routeKey={route}>
              {children}
            </AnimatedPage>
          </main>

          {rightPanel && rightOpen && (
            <motion.aside
              aria-label={rightPanelTitle}
              initial={isStatic ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="w-full sm:w-[320px] shrink-0 border-l p-5 overflow-y-auto"
              style={{
                backgroundColor: 'var(--sw-surface)',
                borderColor: 'var(--sw-border)',
              }}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b" style={{ borderColor: 'var(--sw-border)' }}>
                <h2 className="text-base font-bold">{rightPanelTitle}</h2>
                <button
                  type="button"
                  onClick={() => setRightOpen(false)}
                  aria-label="关闭右侧辅助面板"
                  className="p-2 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--sw-border)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {rightPanel}
            </motion.aside>
          )}
        </div>
      </div>

      {/* Tablet / Mobile Bottom Large-Target Navigation (<= 76px so <=15% of 844px height) */}
      <nav
        aria-label="移动端快捷导航"
        className="lg:hidden fixed bottom-0 inset-x-0 h-[72px] border-t px-2 flex items-center justify-around z-40"
        style={{
          backgroundColor: 'var(--sw-surface)',
          borderColor: 'var(--sw-border)',
        }}
      >
        {mobileQuickNav.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className="min-h-[54px] px-2.5 py-1 rounded-[10px] flex flex-col items-center justify-center gap-1 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--sw-surface-soft)' : 'transparent',
                color: active ? 'var(--sw-primary)' : 'var(--sw-text-secondary)',
              }}
            >
              {item.icon}
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Accessibility Drawer Dialog */}
      {quickA11yOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="无障碍快捷设置"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="sw-card w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">无障碍快捷调节</h2>
              <button
                type="button"
                onClick={() => setQuickA11yOpen(false)}
                aria-label="关闭无障碍快捷设置"
                className="min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--sw-border)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2">视觉显示模式</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ['light', '温和标准模式'],
                      ['low-stimulus', '低刺激柔和模式'],
                      ['dark', '深色护眼模式'],
                      ['high-contrast', '高对比度模式'],
                    ] as const
                  ).map(([mode, label]) => (
                    <TouchButton
                      key={mode}
                      size="compact"
                      variant={settings.themeMode === mode ? 'primary' : 'secondary'}
                      selected={settings.themeMode === mode}
                      onClick={() => setThemeMode(mode)}
                    >
                      {label}
                    </TouchButton>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="quick-font-scale" className="text-sm font-semibold">
                    全局字体缩放
                  </label>
                  <span className="font-mono text-sm">{Math.round(settings.fontScale * 100)}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <TouchButton
                    size="compact"
                    variant="secondary"
                    onClick={() =>
                      updateSettings({ fontScale: Math.max(0.9, Number((settings.fontScale - 0.1).toFixed(2))) })
                    }
                  >
                    缩小 A-
                  </TouchButton>
                  <input
                    id="quick-font-scale"
                    type="range"
                    min={0.9}
                    max={1.4}
                    step={0.05}
                    value={settings.fontScale}
                    onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })}
                    className="flex-1 accent-[#397D76]"
                  />
                  <TouchButton
                    size="compact"
                    variant="secondary"
                    onClick={() =>
                      updateSettings({ fontScale: Math.min(1.4, Number((settings.fontScale + 0.1).toFixed(2))) })
                    }
                  >
                    放大 A+
                  </TouchButton>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="quick-key-size" className="text-sm font-semibold">
                    触控按钮尺寸
                  </label>
                  <span className="font-mono text-sm">{settings.keySizePx} px</span>
                </div>
                <input
                  id="quick-key-size"
                  type="range"
                  min={56}
                  max={92}
                  step={4}
                  value={settings.keySizePx}
                  onChange={(e) => updateSettings({ keySizePx: Number(e.target.value) })}
                  className="w-full accent-[#397D76]"
                />
              </div>

              <MotionSettings compact />

              <div className="flex flex-wrap gap-2.5 pt-2">
                <TouchButton
                  size="compact"
                  variant={settings.compensationPaused ? 'danger' : 'soft'}
                  onClick={() => updateSettings({ compensationPaused: !settings.compensationPaused })}
                >
                  {settings.compensationPaused ? '已暂停AI触控补偿（点击恢复）' : '暂停AI触控补偿'}
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="outline"
                  onClick={() => {
                    setQuickA11yOpen(false);
                    navigate('student-settings');
                  }}
                >
                  进入完整无障碍设置中心
                </TouchButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="操作帮助与说明"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="sw-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">春和有翼 · 使用指引</h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="关闭帮助弹窗"
                className="min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--sw-border)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              <li>1. 首次使用建议先完成“AI交互能力校准”，系统会根据您的点击与按压习惯生成舒适的按键大小与防抖阈值。</li>
              <li>2. 在“自适应智能输入工作台”中，任何系统补偿都支持一键撤销；出现边界歧义时，会展示大尺寸候选按钮请您确认。</li>
              <li>3. 您可以通过顶部“快捷无障碍”随时放大字体、切换高对比度或暂停AI补偿，完全由您掌控节奏。</li>
              <li>4. 所有核心按键均支持 Tab 键盘导航、屏幕阅读器语义标签以及单键开关分组扫描模式。</li>
            </ul>
            <div className="pt-2 flex justify-end">
              <TouchButton variant="primary" size="compact" onClick={() => setHelpOpen(false)}>
                我知道了
              </TouchButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
