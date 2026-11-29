import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Hand,
  Layers,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ToggleLeft,
} from 'lucide-react';
import { DEMO_MULTIMODAL_SCENARIOS } from '../../services/mockData';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { DemoNoticeBar, TouchButton } from '../../components/common/DesignSystemPrimitives';
import { DataFlowPath } from '../../components/motion/MotionPrimitives';

const SCAN_GROUPS = [
  ['A', 'E', 'I', 'O', 'U'],
  ['B', 'C', 'D', 'F', 'G'],
  ['H', 'J', 'K', 'L', 'M'],
  ['N', 'P', 'R', 'S', 'T'],
];

export const MultimodalInputPage: React.FC = () => {
  const { settings, appendToDocument } = useAppStore();
  const [touchEnabled, setTouchEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [switchEnabled, setSwitchEnabled] = useState(true);

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [touchTapText, setTouchTapText] = useState('坐标 (288, 168) · 按压 210ms');
  const [voiceCandidate, setVoiceCandidate] = useState('我想输入字母 D');
  const [outputBuffer, setOutputBuffer] = useState('');

  // Switch Group Scanning
  const [groupIdx, setGroupIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState<number | null>(null);
  const [scanRunning, setScanRunning] = useState(false);

  useEffect(() => {
    if (!scanRunning || !switchEnabled) return;
    const id = window.setInterval(() => {
      if (itemIdx === null) {
        setGroupIdx((g) => (g + 1) % SCAN_GROUPS.length);
      } else {
        setItemIdx((i) => ((i ?? 0) + 1) % SCAN_GROUPS[groupIdx].length);
      }
    }, settings.scanSpeedMs);
    return () => window.clearInterval(id);
  }, [scanRunning, switchEnabled, itemIdx, groupIdx, settings.scanSpeedMs]);

  const activeFusion = DEMO_MULTIMODAL_SCENARIOS[scenarioIdx];

  const handleTriggerSwitch = () => {
    if (itemIdx === null) {
      setItemIdx(0);
    } else {
      const ch = SCAN_GROUPS[groupIdx][itemIdx];
      setOutputBuffer((b) => b + ch);
      setItemIdx(null);
    }
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-5">
        <DemoNoticeBar sourceLabel="多模态融合流程展示触控、语音、辅助开关如何协同工作，用户可自主开启或关闭任意通道（默认不强制启用麦克风与摄像头）。" />

        {/* Three-Zone Multimodal Perception Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* 1. Touch Perception Zone */}
          <section className="sw-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Hand className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
                <span>触控感知区</span>
              </h2>
              <TouchButton
                size="compact"
                variant={touchEnabled ? 'primary' : 'secondary'}
                onClick={() => setTouchEnabled((v) => !v)}
              >
                {touchEnabled ? '已启用' : '已关闭'}
              </TouchButton>
            </div>

            <div className="p-3.5 rounded-[12px] text-sm space-y-2" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <p><strong>信号状态：</strong>{touchEnabled ? touchTapText : '通道已关闭'}</p>
              <p style={{ color: 'var(--sw-text-secondary)' }}>
                点击下方字母模拟带轻微偏差的触控采集：
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {['D', 'S', 'F', 'X'].map((key) => (
                  <TouchButton
                    key={key}
                    size="compact"
                    variant="secondary"
                    disabled={!touchEnabled}
                    onClick={() => {
                      setTouchTapText(`点击 ${key} · 偏移 +12px · 按压 195ms`);
                      setOutputBuffer((b) => b + key);
                    }}
                  >
                    {key}
                  </TouchButton>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Voice Perception Zone */}
          <section className="sw-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Mic className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
                <span>语音感知区</span>
              </h2>
              <TouchButton
                size="compact"
                variant={voiceEnabled ? 'primary' : 'secondary'}
                onClick={() => setVoiceEnabled((v) => !v)}
              >
                {voiceEnabled ? '已启用' : '已关闭'}
              </TouchButton>
            </div>

            <div className="p-3.5 rounded-[12px] text-sm space-y-2.5" style={{ backgroundColor: 'var(--sw-bg)' }}>
              <p><strong>识别文本：</strong>{voiceEnabled ? voiceCandidate : '麦克风未开启（保护隐私）'}</p>
              <div className="flex flex-wrap gap-2">
                <TouchButton
                  size="compact"
                  variant="soft"
                  disabled={!voiceEnabled}
                  onClick={() => setVoiceCandidate('春和有翼（置信度 93%）')}
                >
                  模拟语音听写
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="primary"
                  disabled={!voiceEnabled}
                  onClick={() => setOutputBuffer((b) => b + '春和有翼')}
                >
                  确认写入
                </TouchButton>
              </div>
            </div>
          </section>

          {/* 3. Auxiliary Switch & Reserved Head Motion */}
          <section className="sw-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <ToggleLeft className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
                <span>辅助动作与开关扫描</span>
              </h2>
              <TouchButton
                size="compact"
                variant={switchEnabled ? 'primary' : 'secondary'}
                onClick={() => setSwitchEnabled((v) => !v)}
              >
                {switchEnabled ? '已启用' : '已关闭'}
              </TouchButton>
            </div>

            <div className="space-y-2">
              {SCAN_GROUPS.map((grp, gIdx) => (
                <div
                  key={gIdx}
                  className="flex gap-1.5 p-1.5 rounded-[10px] border"
                  style={{
                    borderColor: switchEnabled && groupIdx === gIdx ? 'var(--sw-accent)' : 'var(--sw-border)',
                    backgroundColor: switchEnabled && groupIdx === gIdx ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                  }}
                >
                  {grp.map((ch, cIdx) => (
                    <span
                      key={ch}
                      className="flex-1 text-center py-1.5 rounded font-bold text-sm"
                      style={{
                        backgroundColor:
                          switchEnabled && groupIdx === gIdx && itemIdx === cIdx
                            ? 'var(--sw-primary)'
                            : 'transparent',
                        color:
                          switchEnabled && groupIdx === gIdx && itemIdx === cIdx
                            ? '#FFFFFF'
                            : 'var(--sw-text)',
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <TouchButton
                size="compact"
                variant="primary"
                disabled={!switchEnabled}
                onClick={handleTriggerSwitch}
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                {itemIdx === null ? '选中当前组' : '确认字母'}
              </TouchButton>
              <TouchButton
                size="compact"
                variant="secondary"
                disabled={!switchEnabled}
                onClick={() => setScanRunning((r) => !r)}
                icon={scanRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              >
                {scanRunning ? '暂停扫描' : '自动扫描'}
              </TouchButton>
            </div>

            <div className="text-xs flex items-center gap-2 pt-1" style={{ color: 'var(--sw-text-secondary)' }}>
              <Camera className="w-4 h-4 shrink-0" />
              <span>摄像头头部动作识别：预留扩展接口（默认关闭）</span>
            </div>
          </section>
        </div>

        {/* Multimodal Fusion Pipeline & Output Confirmation */}
        <section className="sw-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Layers className="w-5 h-5" style={{ color: 'var(--sw-primary)' }} />
              <span>多模态融合决策链路体验</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {DEMO_MULTIMODAL_SCENARIOS.slice(0, 4).map((sc, idx) => (
                <TouchButton
                  key={sc.scenarioId}
                  size="compact"
                  variant={scenarioIdx === idx ? 'primary' : 'secondary'}
                  onClick={() => setScenarioIdx(idx)}
                >
                  {sc.scenarioTitle.split('·')[0]}
                </TouchButton>
              ))}
            </div>
          </div>

          {/* Interactive Multimodal Signal Topology SVG */}
          <div className="p-3 rounded-[12px] border overflow-x-auto" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
            <svg viewBox="0 0 760 150" className="w-full min-w-[540px] h-[145px]" role="img" aria-label="多模态输入信号融合流向图">
              <DataFlowPath
                d="M 135 28 C 215 28, 235 75, 305 75"
                active={touchEnabled}
                available={touchEnabled}
                strokeWidth={Math.max(1.5, activeFusion.touch.weight * 6)}
                label={`触控 ${Math.round(activeFusion.touch.weight * 100)}%`}
                labelPos={{ x: 215, y: 24 }}
              />
              <DataFlowPath
                d="M 135 75 L 305 75"
                active={voiceEnabled}
                available={voiceEnabled}
                strokeWidth={Math.max(1.5, activeFusion.voice.weight * 6)}
                label={`语音 ${Math.round(activeFusion.voice.weight * 100)}%`}
                labelPos={{ x: 215, y: 67 }}
              />
              <DataFlowPath
                d="M 135 122 C 215 122, 235 75, 305 75"
                active={switchEnabled}
                available={switchEnabled}
                strokeWidth={Math.max(1.5, activeFusion.switchAction.weight * 6)}
                label={`辅助动作 ${Math.round(activeFusion.switchAction.weight * 100)}%`}
                labelPos={{ x: 215, y: 136 }}
              />
              <DataFlowPath
                d="M 465 75 L 580 75"
                active={touchEnabled || voiceEnabled || switchEnabled}
                strokeWidth={3}
                label="置信度加权"
                labelPos={{ x: 522, y: 65 }}
              />
              {/* Source Nodes */}
              <rect x="15" y="10" width="120" height="36" rx="8" fill="var(--sw-surface)" stroke={touchEnabled ? 'var(--sw-primary)' : 'var(--sw-border)'} strokeWidth="2" />
              <text x="75" y="33" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sw-text)">触控信号</text>
              <rect x="15" y="57" width="120" height="36" rx="8" fill="var(--sw-surface)" stroke={voiceEnabled ? 'var(--sw-primary)' : 'var(--sw-border)'} strokeWidth="2" />
              <text x="75" y="80" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sw-text)">语音信号</text>
              <rect x="15" y="104" width="120" height="36" rx="8" fill="var(--sw-surface)" stroke={switchEnabled ? 'var(--sw-primary)' : 'var(--sw-border)'} strokeWidth="2" />
              <text x="75" y="127" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sw-text)">开关 / 辅助动作</text>
              {/* Central Fusion Node */}
              <rect x="305" y="45" width="160" height="60" rx="12" fill="var(--sw-surface-soft)" stroke="var(--sw-primary)" strokeWidth="2.5" />
              <text x="385" y="72" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--sw-primary-hover)">多模态融合决策</text>
              <text x="385" y="90" textAnchor="middle" fontSize="11" fill="var(--sw-text-secondary)">个体模型协同加权</text>
              {/* User Confirm Node */}
              <rect x="580" y="51" width="160" height="48" rx="10" fill="var(--sw-primary)" />
              <text x="660" y="80" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">用户自主确认输出</text>
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-[12px] border space-y-2" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
              <p className="text-sm font-bold">当前场景策略：{activeFusion.scenarioTitle}</p>
              <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                {activeFusion.decisionStrategy}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {activeFusion.fusedCandidates.map((cand) => (
                  <TouchButton
                    key={cand.label}
                    size="compact"
                    variant="primary"
                    onClick={() => setOutputBuffer((b) => b + cand.label)}
                  >
                    确认输出：{cand.label} ({Math.round(cand.score * 100)}%)
                  </TouchButton>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-[12px] border space-y-2.5" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
              <div className="flex items-center justify-between">
                <label htmlFor="multimodal-out" className="text-sm font-bold">
                  最终确认表达区
                </label>
                <div className="flex gap-2">
                  <TouchButton size="compact" variant="secondary" onClick={() => setOutputBuffer('')} icon={<RotateCcw className="w-4 h-4" />}>
                    清空
                  </TouchButton>
                  <TouchButton size="compact" variant="soft" onClick={() => appendToDocument(outputBuffer)}>
                    同步到工作台
                  </TouchButton>
                </div>
              </div>
              <input
                id="multimodal-out"
                type="text"
                value={outputBuffer}
                onChange={(e) => setOutputBuffer(e.target.value)}
                placeholder="多模态确认后的表达将显示在此..."
                className="w-full min-h-[50px] px-3.5 rounded-[10px] border text-lg"
                style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-surface)' }}
              />
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
