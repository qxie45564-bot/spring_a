import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  GitCompare,
  Layers,
  Maximize2,
  Mic,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sigma,
  SkipForward,
  Sliders,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SpringWingLogo } from '../components/common/SpringWingLogo';
import { DemoNoticeBar, KaTeXFormula, TouchButton } from '../components/common/DesignSystemPrimitives';
import { RouteId } from '../types/platform';

interface DemoModule {
  id: number;
  title: string;
  subtitle: string;
  targetRoute: RouteId;
  icon: React.ReactNode;
  steps: Array<{
    stage: string;
    inputDesc: string;
    aiProcess: string;
    outputDesc: string;
    isSimulated: boolean;
  }>;
}

const SEVEN_DEMOS: DemoModule[] = [
  {
    id: 1,
    title: '演示一：AI 个体交互能力建模',
    subtitle: '从靶点点击偏差与按压时长提取特征，生成个体专属键盘参数',
    targetRoute: 'student-calibration',
    icon: <Sliders className="w-5 h-5" />,
    steps: [
      { stage: '1. 靶点感知采集', inputDesc: '6 个固定大靶点采样：平均偏移 21.4px，平均按压 245ms', aiProcess: '记录空间离散度与时间分布', outputDesc: '生成原始运动特征向量', isSimulated: false },
      { stage: '2. 个体阈值拟合', inputDesc: '检测到 2 次 <180ms 的回弹间隔', aiProcess: '分位数估计有效最小按压 103ms 与防抖窗口 250ms', outputDesc: '建议按键 74×74px · 补偿半径 +31px', isSimulated: false },
      { stage: '3. 用户自主确认', inputDesc: '学生对比默认参数与 AI 建议方案', aiProcess: '点击“应用建议方案”写入全局无障碍 CSS 变量', outputDesc: '界面按键即时放大并生效', isSimulated: false },
    ],
  },
  {
    id: 2,
    title: '演示二：触控意图识别与误触补偿',
    subtitle: '过滤震颤连击，恢复边界偏移并展示大尺寸候选确认',
    targetRoute: 'research-touch-lab',
    icon: <Cpu className="w-5 h-5" />,
    steps: [
      { stage: '1. 原始偏移触控', inputDesc: '意图按 [D]，实际落点偏右下 (Δx=+12, Δy=+30px)', aiProcess: '时空高斯核计算最近键 D/S/F 后验概率', outputDesc: '成功补偿识别为 [D]（延迟 7.9ms）', isSimulated: false },
      { stage: '2. 震颤连击保护', inputDesc: '125ms 内同一键区出现第 2 次回弹触发', aiProcess: '时序间隔 < 260ms 防抖阈值', outputDesc: '安全抑制重复字符，避免误删误输', isSimulated: false },
      { stage: '3. 边界歧义确认', inputDesc: '落点正好处于 D 与 F 中线交界', aiProcess: '最高候选差值 < 0.16，禁止擅自猜测', outputDesc: '弹出 D / F / 取消 大尺寸按钮由用户确认', isSimulated: false },
    ],
  },
  {
    id: 3,
    title: '演示三：传统输入与 AI 输入对照',
    subtitle: '同源输入事件流在传统固定键盘与春和有翼下的实时差异',
    targetRoute: 'research-comparison',
    icon: <GitCompare className="w-5 h-5" />,
    steps: [
      { stage: '1. 注入综合事件流', inputDesc: '8 次模拟触控尝试拼写 "SPRING"（含偏移与震颤）', aiProcess: '两侧引擎同步逐帧处理完全相同坐标序列', outputDesc: '事件流就绪', isSimulated: true },
      { stage: '2. 传统固定键盘结果', inputDesc: '物理框外漏击、连击重复全部上屏', aiProcess: '无防抖、无空间先验补偿', outputDesc: '输出残缺乱码 "SSH"，有效输入率偏低', isSimulated: true },
      { stage: '3. 春和有翼 AI 结果', inputDesc: '过滤擦碰与回弹，补偿偏移落点', aiProcess: '时空特征 + 个体半径模型协同处理', outputDesc: '精准还原 "SPRING"（含可撤销记录）', isSimulated: true },
    ],
  },
  {
    id: 4,
    title: '演示四：多模态融合决策',
    subtitle: '触控、非标准语音、辅助开关动态加权互补',
    targetRoute: 'research-multimodal-fusion',
    icon: <Layers className="w-5 h-5" />,
    steps: [
      { stage: '1. 单模态冲突或模糊', inputDesc: '触控落于 D/F 边界 (0.49)，语音清晰识别 /ɛf/ (0.89)', aiProcess: '通道可靠性评估动态调整语音权重至 64%', outputDesc: '将 F 置顶为第一融合候选', isSimulated: true },
      { stage: '2. 开关扫描兜底', inputDesc: '当触控与语音均不可靠或主动关闭时', aiProcess: '100% 切换至单开关分组扫描通道', outputDesc: '保障任何情况下都能稳定自主表达', isSimulated: false },
    ],
  },
  {
    id: 5,
    title: '演示五：非标准语音个性化适配',
    subtitle: '基线模型与个体适配模型的字错误率 (CER) 可视化对照',
    targetRoute: 'research-speech-models',
    icon: <Mic className="w-5 h-5" />,
    steps: [
      { stage: '1. 声学特征分析', inputDesc: '加载 16kHz 时域波形与 80 维 Mel 频谱图', aiProcess: '对比通用基线 ASR 与个体适配输出差异', outputDesc: '基线错词高亮：平房 / 等语（DEMO模拟）', isSimulated: true },
      { stage: '2. 个体适配与确认', inputDesc: '引入学科词典先验与个体声学特征映射', aiProcess: '输出准确文本“x平方加二x减三等于零”', outputDesc: '由用户最终确认后写入表达区', isSimulated: true },
    ],
  },
  {
    id: 6,
    title: '演示六：学科语义与公式转换',
    subtitle: '口述学科语言实时解析为抽象语法树与 KaTeX 渲染公式',
    targetRoute: 'student-formula',
    icon: <Sigma className="w-5 h-5" />,
    steps: [
      { stage: '1. 学科词元识别', inputDesc: '输入“x平方加二x减三等于零”', aiProcess: '识别变量 x、幂次“平方”、运算符与常数', outputDesc: '生成 9 个标准学科词元序列', isSimulated: false },
      { stage: '2. AST 与 KaTeX 渲染', inputDesc: '构建 Equation → BinaryOp → Power 抽象语法树', aiProcess: '输出 LaTeX: x^2 + 2x - 3 = 0 与 MathML', outputDesc: '支持节点级结构化微调（绝不擅自解题）', isSimulated: false },
    ],
  },
  {
    id: 7,
    title: '演示七：无障碍独立答题模式',
    subtitle: '全流程无障碍表达支持与 AI 问答严格隔离',
    targetRoute: 'student-exam',
    icon: <ClipboardCheck className="w-5 h-5" />,
    steps: [
      { stage: '1. 考前规则与权限隔离', inputDesc: '启用防抖、公式结构、受控语音转写', aiProcess: '彻底禁用 AI 自动解题、问答与网络检索', outputDesc: '安全低干扰独立表达环境就绪', isSimulated: false },
      { stage: '2. 答题保存与二次交卷确认', inputDesc: '本地自动保存每一题表达，点击交卷触发二次确认', aiProcess: '审计日志将震颤连击标记为正常防抖保护而非作弊', outputDesc: '兼顾公平公正与尊严表达', isSimulated: false },
    ],
  },
];

export const ChallengeCupDemoCenter: React.FC = () => {
  const { navigate } = useAppStore();
  const [activeDemoIdx, setActiveDemoIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const demo = SEVEN_DEMOS[activeDemoIdx];
  const step = demo.steps[Math.min(stepIdx, demo.steps.length - 1)];

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStepIdx((s) => {
        if (s + 1 < demo.steps.length) return s + 1;
        setAutoPlay(false);
        return s;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [autoPlay, demo.steps.length]);

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--sw-tech-bg)', color: 'var(--sw-text)' }}
    >
      {/* Top Showcase Header */}
      <header
        className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--sw-tech-nav)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.12)' }}
      >
        <div className="flex items-center gap-4">
          <SpringWingLogo size={38} variant="inverse" showWordmark />
          <div className="border-l pl-4 border-white/20">
            <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-[#E8B36C]" />
              <span>第二十届“挑战杯”技术演示中心</span>
            </h1>
            <p className="text-xs text-white/80">
              多模态感知与意图识别驱动的无障碍教育辅助平台 · 感知 → 建模 → 识别 → 决策 → 表达 → 反馈
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TouchButton size="compact" variant="secondary" onClick={toggleFullscreen} icon={isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}>
            {isFullscreen ? '退出全屏' : '全屏演示'}
          </TouchButton>
          <TouchButton size="compact" variant="primary" onClick={() => navigate('research-overview')} icon={<ArrowLeft className="w-4 h-4" />}>
            返回科研平台
          </TouchButton>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6 space-y-5">
        <DemoNoticeBar
          sourceLabel="竞赛现场答辩专用演示中心 · 明确区分浏览器端真实可运行算法（如个体校准分析、公式语义AST解析、时空高斯补偿）与前端模拟数据（如声学识别对照、实验批次统计）。"
        />

        {/* 7 Quick Demo Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {SEVEN_DEMOS.map((d, idx) => {
            const active = idx === activeDemoIdx;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setActiveDemoIdx(idx);
                  setStepIdx(0);
                  setAutoPlay(false);
                }}
                className="p-3 rounded-[12px] border text-left cursor-pointer space-y-1.5 transition-colors"
                style={{
                  backgroundColor: active ? 'var(--sw-tech-nav)' : 'var(--sw-surface)',
                  color: active ? '#FFFFFF' : 'var(--sw-text)',
                  borderColor: active ? 'var(--sw-accent)' : 'var(--sw-tech-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span style={{ color: active ? '#E8B36C' : 'var(--sw-primary)' }}>{d.icon}</span>
                  <span className="font-mono text-xs opacity-75">0{d.id}</span>
                </div>
                <p className="text-xs font-bold leading-snug">{d.title.replace(/^演示[一二三四五六七]：/, '')}</p>
              </button>
            );
          })}
        </div>

        {/* Active 30-Second Interactive Demo Stage */}
        <section className="sw-tech-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--sw-tech-border)' }}>
            <div>
              <h2 className="text-2xl font-bold">{demo.title}</h2>
              <p className="text-sm mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
                {demo.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TouchButton
                size="compact"
                variant={autoPlay ? 'danger' : 'primary'}
                onClick={() => setAutoPlay((p) => !p)}
                icon={autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              >
                {autoPlay ? '暂停讲解' : '30秒自动播放'}
              </TouchButton>
              <TouchButton
                size="compact"
                variant="secondary"
                onClick={() => setStepIdx((s) => (s + 1) % demo.steps.length)}
                icon={<SkipForward className="w-4 h-4" />}
              >
                下一步 ({stepIdx + 1}/{demo.steps.length})
              </TouchButton>
              <TouchButton
                size="compact"
                variant="secondary"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx(0);
                }}
                icon={<RotateCcw className="w-4 h-4" />}
              >
                重置
              </TouchButton>
              <TouchButton
                size="compact"
                variant="tech"
                onClick={() => navigate(demo.targetRoute)}
              >
                进入该模块真实交互页面 →
              </TouchButton>
            </div>
          </div>

          {/* Step Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {demo.steps.map((st, idx) => (
              <button
                key={st.stage}
                type="button"
                onClick={() => setStepIdx(idx)}
                className="p-3.5 rounded-[12px] border text-left cursor-pointer"
                style={{
                  backgroundColor: idx === stepIdx ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                  borderColor: idx === stepIdx ? 'var(--sw-primary)' : 'var(--sw-tech-border)',
                  borderWidth: idx === stepIdx ? '2px' : '1px',
                }}
              >
                <p className="text-sm font-bold flex items-center justify-between">
                  <span>{st.stage}</span>
                  {idx < stepIdx && <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--sw-success)' }} />}
                </p>
              </button>
            ))}
          </div>

          {/* 3-Stage Live Flow Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-[14px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <span className="text-xs font-bold" style={{ color: 'var(--sw-tech-blue)' }}>输入信号与数据</span>
              <p className="text-base font-semibold leading-relaxed">{step.inputDesc}</p>
            </div>
            <div className="p-5 rounded-[14px] border space-y-2" style={{ borderColor: 'var(--sw-primary)', backgroundColor: 'var(--sw-surface-soft)' }}>
              <span className="text-xs font-bold" style={{ color: 'var(--sw-primary)' }}>
                AI 核心处理（{step.isSimulated ? 'DEMO 模拟流程' : '端侧实时运行算法'}）
              </span>
              <p className="text-base font-semibold leading-relaxed">{step.aiProcess}</p>
            </div>
            <div className="p-5 rounded-[14px] border space-y-2" style={{ borderColor: 'var(--sw-tech-border)', backgroundColor: 'var(--sw-bg)' }}>
              <span className="text-xs font-bold" style={{ color: 'var(--sw-success)' }}>最终表达与闭环输出</span>
              <p className="text-base font-semibold leading-relaxed">{step.outputDesc}</p>
              {demo.id === 6 && (
                <div className="pt-2">
                  <KaTeXFormula latex="x^2 + 2x - 3 = 0" />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
