import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Hand,
  Keyboard,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { InputMode, ThemeMode } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { StatusNotice, TouchButton } from '../../components/common/DesignSystemPrimitives';
import {
  AnimatePresence,
  MOTION_EASING,
  MotionSettings,
  SegmentedGlideTabs,
  useEffectiveMotion,
} from '../../components/motion/MotionPrimitives';
import { motion } from 'motion/react';

type SettingsTab = 'visual' | 'touch' | 'input' | 'ai' | 'privacy';

export const AccessibilitySettingsPage: React.FC = () => {
  const {
    settings,
    settingsHistory,
    updateSettings,
    undoSettings,
    resetSettings,
    setThemeMode,
    consent,
    updateConsent,
    clearPersonalData,
    navigate,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<SettingsTab>('visual');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const { isStatic, durationFast } = useEffectiveMotion();

  const categories: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: 'visual', label: '视觉与排版设置', icon: <Eye className="w-5 h-5" /> },
    { id: 'touch', label: '触控与防抖设置', icon: <Hand className="w-5 h-5" /> },
    { id: 'input', label: '输入与扫描设置', icon: <Keyboard className="w-5 h-5" /> },
    { id: 'ai', label: 'AI适配策略设置', icon: <Sliders className="w-5 h-5" /> },
    { id: 'privacy', label: '数据与隐私授权', icon: <Shield className="w-5 h-5" /> },
  ];

  const renderNumberAdjuster = (
    id: string,
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    unit: string,
    onChange: (next: number) => void
  ) => (
    <div className="p-4 rounded-[12px] border space-y-2.5" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="font-semibold text-base">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <TouchButton
            size="compact"
            variant="secondary"
            onClick={() => onChange(Math.max(min, Number((value - step).toFixed(2))))}
            aria-label={`减少${label}`}
          >
            −
          </TouchButton>
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(Math.min(max, Math.max(min, v)));
            }}
            className="w-24 min-h-[42px] px-2.5 rounded-[10px] border text-center font-mono font-bold"
            style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface)' }}
          />
          <span className="text-sm font-mono">{unit}</span>
          <TouchButton
            size="compact"
            variant="secondary"
            onClick={() => onChange(Math.min(max, Number((value + step).toFixed(2))))}
            aria-label={`增加${label}`}
          >
            +
          </TouchButton>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={`${label}滑块`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#397D76]"
      />
    </div>
  );

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-5">
        {notice && (
          <StatusNotice tone="success" title="设置已更新" message={notice} />
        )}

        {/* Top Undo / Reset Bar */}
        <div className="sw-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">无障碍与个体化设置中心</h2>
            <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              所有改动即时生效并呈现在右侧预览区，支持随时撤销或恢复出厂默认值。
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <TouchButton
              size="compact"
              variant="secondary"
              disabled={settingsHistory.length === 0}
              onClick={() => {
                undoSettings();
                setNotice('已撤销上一次参数修改');
              }}
              icon={<Undo2 className="w-4 h-4" />}
            >
              撤销修改
            </TouchButton>
            <TouchButton
              size="compact"
              variant="outline"
              onClick={() => {
                resetSettings();
                setNotice('已恢复系统默认无障碍参数');
              }}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              恢复默认设置
            </TouchButton>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Category Nav + Settings Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <SegmentedGlideTabs
              ariaLabel="设置分类"
              layoutId="settings-tab-glide"
              value={activeTab}
              onChange={setActiveTab}
              items={categories}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={isStatic ? false : { opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={isStatic ? undefined : { opacity: 0.4 }}
                transition={{ duration: durationFast, ease: MOTION_EASING }}
                className="sw-card p-5 space-y-4"
              >
              {activeTab === 'visual' && (
                <>
                  <h3 className="text-lg font-bold">视觉显示与排版</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        ['light', '温和标准模式'],
                        ['low-stimulus', '低刺激柔和模式'],
                        ['dark', '深色护眼模式'],
                        ['high-contrast', '高对比度模式'],
                      ] as Array<[ThemeMode, string]>
                    ).map(([mode, label]) => (
                      <TouchButton
                        key={mode}
                        size="standard"
                        variant={settings.themeMode === mode ? 'primary' : 'secondary'}
                        selected={settings.themeMode === mode}
                        onClick={() => setThemeMode(mode)}
                      >
                        {label}
                      </TouchButton>
                    ))}
                  </div>
                  {renderNumberAdjuster(
                    'set-font-scale',
                    '全局字体缩放倍率',
                    settings.fontScale,
                    0.9,
                    1.45,
                    0.05,
                    '×',
                    (v) => updateSettings({ fontScale: v })
                  )}
                  {renderNumberAdjuster(
                    'set-line-height',
                    '正文行间距',
                    settings.lineHeight,
                    1.4,
                    2.1,
                    0.05,
                    '倍',
                    (v) => updateSettings({ lineHeight: v })
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TouchButton
                      variant={settings.reduceMotion ? 'primary' : 'secondary'}
                      selected={settings.reduceMotion}
                      onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
                    >
                      {settings.reduceMotion ? '✓ 已减少动态效果' : '减少动画与过渡效果'}
                    </TouchButton>
                    <TouchButton
                      variant={settings.focusHighlight ? 'primary' : 'secondary'}
                      selected={settings.focusHighlight}
                      onClick={() => updateSettings({ focusHighlight: !settings.focusHighlight })}
                    >
                      {settings.focusHighlight ? '✓ 已增强焦点高亮框' : '增强键盘焦点高亮'}
                    </TouchButton>
                  </div>

                  <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--sw-border)' }}>
                    <h4 className="text-base font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4" style={{ color: 'var(--sw-primary)' }} />
                      <span>动态效果与无障碍动效模式</span>
                    </h4>
                    <MotionSettings />
                  </div>
                </>
              )}

              {activeTab === 'touch' && (
                <>
                  <h3 className="text-lg font-bold">触控尺寸与防误触阈值</h3>
                  {renderNumberAdjuster(
                    'set-key-size',
                    '核心按键最小尺寸',
                    settings.keySizePx,
                    56,
                    96,
                    4,
                    'px',
                    (v) => updateSettings({ keySizePx: v })
                  )}
                  {renderNumberAdjuster(
                    'set-key-gap',
                    '按键安全间距',
                    settings.keyGapPx,
                    10,
                    24,
                    2,
                    'px',
                    (v) => updateSettings({ keyGapPx: v })
                  )}
                  {renderNumberAdjuster(
                    'set-min-touch',
                    '最短有效触控时间',
                    settings.minValidTouchMs,
                    40,
                    360,
                    20,
                    'ms',
                    (v) => updateSettings({ minValidTouchMs: v })
                  )}
                  {renderNumberAdjuster(
                    'set-long-press',
                    '长按确认时长',
                    settings.longPressConfirmMs,
                    350,
                    1500,
                    50,
                    'ms',
                    (v) => updateSettings({ longPressConfirmMs: v })
                  )}
                  {renderNumberAdjuster(
                    'set-debounce',
                    '重复触碰过滤防抖窗口',
                    settings.debounceMs,
                    80,
                    600,
                    20,
                    'ms',
                    (v) => updateSettings({ debounceMs: v })
                  )}
                  {renderNumberAdjuster(
                    'set-comp-radius',
                    '触控偏移补偿半径',
                    settings.compensationRadiusPx,
                    12,
                    48,
                    2,
                    'px',
                    (v) => updateSettings({ compensationRadiusPx: v })
                  )}
                </>
              )}

              {activeTab === 'input' && (
                <>
                  <h3 className="text-lg font-bold">默认输入与辅助开关设置</h3>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">默认主要输入方式</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          ['adaptive_touch', '智能触控'],
                          ['physical_keyboard', '实体键盘'],
                          ['voice', '语音输入'],
                          ['multimodal', '多模态混合'],
                          ['switch_scan', '开关扫描'],
                        ] as Array<[InputMode, string]>
                      ).map(([mode, label]) => (
                        <TouchButton
                          key={mode}
                          size="compact"
                          variant={settings.defaultInputMode === mode ? 'primary' : 'secondary'}
                          selected={settings.defaultInputMode === mode}
                          onClick={() => updateSettings({ defaultInputMode: mode })}
                        >
                          {label}
                        </TouchButton>
                      ))}
                    </div>
                  </div>
                  {renderNumberAdjuster(
                    'set-scan-speed',
                    '分组扫描停留步频',
                    settings.scanSpeedMs,
                    600,
                    2500,
                    100,
                    'ms',
                    (v) => updateSettings({ scanSpeedMs: v })
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TouchButton
                      variant={settings.voiceEnabled ? 'primary' : 'secondary'}
                      selected={settings.voiceEnabled}
                      onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
                    >
                      {settings.voiceEnabled ? '✓ 语音输入已开启' : '开启语音辅助输入'}
                    </TouchButton>
                    <TouchButton
                      variant={settings.ttsEnabled ? 'primary' : 'secondary'}
                      selected={settings.ttsEnabled}
                      onClick={() => updateSettings({ ttsEnabled: !settings.ttsEnabled })}
                    >
                      {settings.ttsEnabled ? '✓ 文本朗读已开启' : '开启文本语音朗读'}
                    </TouchButton>
                  </div>
                </>
              )}

              {activeTab === 'ai' && (
                <>
                  <h3 className="text-lg font-bold">AI 适配与自主控制开关</h3>
                  <div className="space-y-3">
                    <TouchButton
                      variant={settings.aiAdaptationEnabled ? 'primary' : 'secondary'}
                      selected={settings.aiAdaptationEnabled}
                      className="w-full justify-between"
                      onClick={() => updateSettings({ aiAdaptationEnabled: !settings.aiAdaptationEnabled })}
                    >
                      <span>启用个体化 AI 意图适配</span>
                      <span>{settings.aiAdaptationEnabled ? '已开启' : '已关闭'}</span>
                    </TouchButton>

                    <TouchButton
                      variant={settings.compensationPaused ? 'danger' : 'soft'}
                      className="w-full justify-between"
                      onClick={() => updateSettings({ compensationPaused: !settings.compensationPaused })}
                    >
                      <span>临时暂停触控补偿（保留基础直接点击）</span>
                      <span>{settings.compensationPaused ? '已暂停补偿' : '补偿运行中'}</span>
                    </TouchButton>

                    <div className="flex items-center justify-between p-4 rounded-[12px] border" style={{ borderColor: 'var(--sw-border)' }}>
                      <span className="font-semibold text-base">低置信度候选按钮数量</span>
                      <div className="flex gap-2">
                        {([2, 3] as const).map((cnt) => (
                          <TouchButton
                            key={cnt}
                            size="compact"
                            variant={settings.candidateCount === cnt ? 'primary' : 'secondary'}
                            onClick={() => updateSettings({ candidateCount: cnt })}
                          >
                            {cnt} 个候选
                          </TouchButton>
                        ))}
                      </div>
                    </div>

                    <TouchButton
                      variant="outline"
                      className="w-full"
                      onClick={() => navigate('student-calibration')}
                    >
                      重新进入五步交互能力校准
                    </TouchButton>
                  </div>
                </>
              )}

              {activeTab === 'privacy' && (
                <>
                  <h3 className="text-lg font-bold">数据授权与隐私自主管理</h3>
                  <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                    你可以自主开启或随时撤回任意交互数据采集授权（最近更新：{consent.updatedAt}）。
                  </p>
                  <div className="space-y-2.5">
                    {(
                      [
                        ['touchDataCollection', '允许采集触控坐标与防抖时序特征（用于个体化适配）'],
                        ['voiceSampleCollection', '允许保存授权语音样本（用于构音习惯适配）'],
                        ['modelPersonalization', '允许基于历史确认生成个体化推荐参数'],
                        ['anonymizedResearchSharing', '允许脱敏匿名后用于无障碍算法对照研究'],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center justify-between gap-3 p-4 rounded-[12px] border cursor-pointer"
                        style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
                      >
                        <span className="text-sm sm:text-base font-medium">{label}</span>
                        <input
                          type="checkbox"
                          checked={consent[key]}
                          onChange={(e) => updateConsent({ [key]: e.target.checked })}
                          className="w-6 h-6 accent-[#397D76] shrink-0"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <TouchButton
                      size="compact"
                      variant="secondary"
                      onClick={() => {
                        const blob = new Blob([JSON.stringify({ settings, consent }, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'springwing-accessibility-profile.json';
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                    >
                      导出个人配置 JSON
                    </TouchButton>
                    <TouchButton
                      size="compact"
                      variant="danger"
                      onClick={() => setConfirmDeleteOpen(true)}
                      icon={<Trash2 className="w-4 h-4" />}
                    >
                      撤回授权并清除个人数据
                    </TouchButton>
                  </div>
                </>
              )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Live Preview Panel (5 cols) */}
          <aside aria-label="实时交互预览" className="lg:col-span-5 sw-card p-5 space-y-4 sticky top-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--sw-success)' }} />
              <span>实时交互效果预览</span>
            </h3>
            <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              以下文字与按键已同步应用你的字号（{Math.round(settings.fontScale * 100)}%）、按钮尺寸（{settings.keySizePx}px）与间距（{settings.keyGapPx}px）：
            </p>

            <div className="p-4 rounded-[14px] border space-y-4" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
              <p className="font-semibold">
                示例学习句子：当合外力 F 不为零时，物体加速度方向与合外力方向一致。
              </p>

              <div className="flex flex-wrap" style={{ gap: `${settings.keyGapPx}px` }}>
                {['A', 'S', 'D', '确认'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    style={{
                      minWidth: `${settings.keySizePx}px`,
                      minHeight: `${settings.keySizePx}px`,
                      backgroundColor: k === '确认' ? 'var(--sw-primary)' : 'var(--sw-surface)',
                      color: k === '确认' ? 'var(--sw-primary-text)' : 'var(--sw-text)',
                      borderColor: 'var(--sw-border)',
                    }}
                    className="px-3 rounded-[12px] border-2 font-bold text-lg cursor-pointer"
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <dl className="text-xs space-y-1.5 font-mono" style={{ color: 'var(--sw-text-secondary)' }}>
              <div className="flex justify-between">
                <dt>视觉主题</dt>
                <dd>{settings.themeMode}</dd>
              </div>
              <div className="flex justify-between">
                <dt>防抖 / 补偿半径</dt>
                <dd>{settings.debounceMs}ms / +{settings.compensationRadiusPx}px</dd>
              </div>
              <div className="flex justify-between">
                <dt>AI 补偿状态</dt>
                <dd>{settings.compensationPaused ? '已暂停' : '开启'}</dd>
              </div>
              <div className="flex justify-between">
                <dt>动效策略等级</dt>
                <dd>{settings.reduceMotion ? 'static (强制减弱)' : settings.motionLevel}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>

      {confirmDeleteOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="sw-card w-full max-w-md p-6 space-y-4">
            <h3 className="text-xl font-bold">确认撤回授权并清除数据？</h3>
            <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              这将清除当前本地保存的触控校准样本，并关闭所有数据采集授权开关。基础离线输入功能仍可继续使用。
            </p>
            <div className="flex justify-end gap-3">
              <TouchButton size="compact" variant="secondary" onClick={() => setConfirmDeleteOpen(false)}>
                取消
              </TouchButton>
              <TouchButton
                size="compact"
                variant="danger"
                onClick={() => {
                  clearPersonalData();
                  setConfirmDeleteOpen(false);
                  setNotice('已清除个人交互数据并撤回全部采集授权');
                }}
              >
                确认清除
              </TouchButton>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
