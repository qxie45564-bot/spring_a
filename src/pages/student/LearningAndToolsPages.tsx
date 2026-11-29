import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Copy,
  FileText,
  Mic,
  Pause,
  Plus,
  Search,
  Send,
  Sparkles,
  User,
  Volume2,
} from 'lucide-react';
import { DEMO_LEARNING_DOCS } from '../../services/mockData';
import { AacPhrase } from '../../types/platform';
import { useAppStore } from '../../store/useAppStore';
import { AppShell } from '../../components/common/AppShell';
import { KaTeXFormula, StatusNotice, TouchButton } from '../../components/common/DesignSystemPrimitives';

/* ============================================================
   1. Accessible Learning Space Page
   ============================================================ */
export const LearningSpacePage: React.FC = () => {
  const { settings, addExpressionRecord, navigate } = useAppStore();
  const [selectedDocId, setSelectedDocId] = useState(DEMO_LEARNING_DOCS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [notes, setNotes] = useState('重点记录：一元二次方程先观察能否因式分解，再使用求根公式。');
  const [savedMsg, setSavedMsg] = useState('');

  const filteredDocs = DEMO_LEARNING_DOCS.filter(
    (d) =>
      d.title.includes(searchQuery) ||
      d.subject.includes(searchQuery) ||
      d.content.includes(searchQuery)
  );
  const activeDoc = DEMO_LEARNING_DOCS.find((d) => d.id === selectedDocId) ?? DEMO_LEARNING_DOCS[0];

  const speakDoc = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${activeDoc.title}。${activeDoc.content}`);
      u.lang = 'zh-CN';
      u.rate = settings.ttsRate;
      window.speechSynthesis.speak(u);
    }
  };

  const auxPanel = (
    <div className="space-y-4 text-sm">
      <div className="p-3 rounded-[12px]" style={{ backgroundColor: 'var(--sw-surface-soft)' }}>
        <p className="font-bold">辅助学习提示（AI生成标识）</p>
        <p className="mt-1" style={{ color: 'var(--sw-text-secondary)' }}>
          当前资料核心公式共 {activeDoc.formulas.length} 个，可在公式编辑器中按节点分步输入练习。
        </p>
      </div>
      <TouchButton size="compact" variant="primary" className="w-full" onClick={() => navigate('student-assistant')}>
        打开AI学习助手深度讲解
      </TouchButton>
      <TouchButton size="compact" variant="secondary" className="w-full" onClick={() => navigate('student-formula')}>
        在公式编辑器中练习
      </TouchButton>
    </div>
  );

  return (
    <AppShell rightPanel={auxPanel} rightPanelTitle="学习辅助">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Document List */}
        <aside className="lg:col-span-4 sw-card p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3.5" style={{ color: 'var(--sw-text-secondary)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索学习资料..."
              aria-label="搜索学习资料"
              className="w-full min-h-[44px] pl-9 pr-3 rounded-[10px] border text-sm"
              style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
            />
          </div>

          <div className="space-y-2">
            {filteredDocs.map((doc) => {
              const active = doc.id === activeDoc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className="w-full p-3.5 rounded-[12px] border text-left cursor-pointer space-y-1"
                  style={{
                    backgroundColor: active ? 'var(--sw-surface-soft)' : 'var(--sw-bg)',
                    borderColor: active ? 'var(--sw-primary)' : 'var(--sw-border)',
                  }}
                >
                  <div className="text-xs font-semibold" style={{ color: 'var(--sw-primary)' }}>
                    {doc.subject} · {doc.updatedAt}
                  </div>
                  <p className="font-bold text-base">{doc.title}</p>
                  <p className="text-xs line-clamp-2" style={{ color: 'var(--sw-text-secondary)' }}>
                    {doc.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center Reader & Accessible Notes */}
        <section className="lg:col-span-8 sw-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--sw-border)' }}>
            <div>
              <span className="text-xs font-semibold" style={{ color: 'var(--sw-primary)' }}>
                {activeDoc.subject}学习资料
              </span>
              <h2 className="text-2xl font-bold mt-0.5">{activeDoc.title}</h2>
            </div>
            <TouchButton size="compact" variant="primary" onClick={speakDoc} icon={<Volume2 className="w-4 h-4" />}>
              朗读全文
            </TouchButton>
          </div>

          <p className="text-lg leading-relaxed">{activeDoc.content}</p>

          <div className="space-y-2">
            <h3 className="text-base font-bold">核心学科公式</h3>
            <div className="flex flex-wrap gap-3">
              {activeDoc.formulas.map((f) => (
                <div key={f} className="p-3.5 rounded-[12px] border" style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}>
                  <KaTeXFormula latex={f} />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold">重点标记</h3>
            <ul className="space-y-1.5 text-sm">
              {activeDoc.highlights.map((h) => (
                <li key={h} className="p-2.5 rounded-[10px]" style={{ backgroundColor: 'var(--sw-surface-soft)' }}>
                  ★ {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--sw-border)' }}>
            <label htmlFor="learning-notes" className="block text-base font-bold">
              我的无障碍学习笔记
            </label>
            <textarea
              id="learning-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3.5 rounded-[12px] border text-base"
              style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs" style={{ color: 'var(--sw-success)' }}>{savedMsg}</span>
              <TouchButton
                size="compact"
                variant="primary"
                onClick={() => {
                  addExpressionRecord({
                    title: `${activeDoc.title} · 笔记`,
                    type: '学习笔记',
                    preview: notes.slice(0, 64),
                  });
                  setSavedMsg('✓ 已保存至个人学习记录');
                }}
              >
                保存学习笔记
              </TouchButton>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};

/* ============================================================
   2. AI Personalized Learning Assistant (Strictly Isolated from Exam Mode)
   ============================================================ */
export const AiAssistantPage: React.FC = () => {
  const { settings, addExpressionRecord } = useAppStore();
  const [question, setQuestion] = useState('请用分步骤的方式讲解为什么 Δ = b² − 4ac 能判断一元二次方程根的个数？');
  const [responses, setResponses] = useState<Array<{ q: string; steps: string[] }>>([
    {
      q: '请用分步骤的方式讲解为什么 Δ = b² − 4ac 能判断一元二次方程根的个数？',
      steps: [
        '【第一步 · 配方转换】把 ax² + bx + c = 0 配方后，可以得到 (x + b/2a)² = (b² − 4ac) / 4a²。',
        '【第二步 · 开平方条件】等号左边是一个平方数，它永远大于或等于 0。因此右边分子 Δ = b² − 4ac 的正负决定了能否开平方。',
        '【第三步 · 三种情况总结】Δ > 0 时有两个不同实根；Δ = 0 时有两个相等实根；Δ < 0 时在实数范围内无解。',
      ],
    },
  ]);

  const handleAsk = () => {
    if (!question.trim()) return;
    const reply = [
      `【概念拆解】针对你的问题“${question}”，建议先列出已知条件与目标关系式。`,
      '【结构化提示】如果涉及平方、分式或化学反应箭头，可以先在“学科公式编辑器”中搭好结构框架，再逐步填入数字。',
      '【练习建议】尝试自己口述一遍推理过程，再点击朗读核对是否顺畅。',
    ];
    setResponses((prev) => [{ q: question, steps: reply }, ...prev]);
    setQuestion('');
  };

  const speakText = (txt: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'zh-CN';
      u.rate = settings.ttsRate;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-5">
        <StatusNotice
          tone="info"
          title="学习辅助空间说明（非医疗 · 与独立答题模式严格隔离）"
          message="此助手仅用于日常概念讲解与分步骤学习提示；在“独立答题模式”中本功能将被自动禁用。下方生成内容均为AI辅助学习参考（DEMO演示）。"
        />

        <section className="sw-card p-5 space-y-3">
          <label htmlFor="ai-assist-input" className="block text-base font-bold">
            提出你的学习问题（支持文字、语音模拟或公式表达）
          </label>
          <textarea
            id="ai-assist-input"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="例如：请用简单步骤解释牛顿第二定律..."
            className="w-full p-3.5 rounded-[12px] border text-lg"
            style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
          />
          <div className="flex flex-wrap gap-2.5">
            <TouchButton variant="primary" onClick={handleAsk} icon={<Send className="w-5 h-5" />}>
              获取分步讲解
            </TouchButton>
            <TouchButton
              variant="secondary"
              onClick={() => setQuestion('牛顿第二定律 F = m·a 中，质量不变时力加倍会怎样？')}
              icon={<Mic className="w-5 h-5" />}
            >
              填入语音示例问题
            </TouchButton>
          </div>
        </section>

        <div className="space-y-4">
          {responses.map((item, idx) => (
            <article key={idx} className="sw-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold">问题：{item.q}</h3>
                <span className="text-xs font-semibold shrink-0" style={{ color: 'var(--sw-info)' }}>
                  AI辅助生成内容
                </span>
              </div>
              <div className="space-y-2.5 text-base sm:text-lg leading-relaxed">
                {item.steps.map((st, sIdx) => (
                  <p key={sIdx} className="p-3.5 rounded-[12px]" style={{ backgroundColor: 'var(--sw-bg)' }}>
                    {st}
                  </p>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <TouchButton
                  size="compact"
                  variant="soft"
                  onClick={() => speakText(item.steps.join(' '))}
                  icon={<Volume2 className="w-4 h-4" />}
                >
                  分段朗读
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="secondary"
                  onClick={() => typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.cancel()}
                  icon={<Pause className="w-4 h-4" />}
                >
                  暂停朗读
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="secondary"
                  onClick={() => navigator.clipboard?.writeText(item.steps.join('\n'))}
                  icon={<Copy className="w-4 h-4" />}
                >
                  复制内容
                </TouchButton>
                <TouchButton
                  size="compact"
                  variant="secondary"
                  onClick={() =>
                    addExpressionRecord({
                      title: `学习助手笔记：${item.q.slice(0, 18)}`,
                      type: '学习笔记',
                      preview: item.steps[0],
                    })
                  }
                  icon={<Sparkles className="w-4 h-4" />}
                >
                  保存至学习笔记
                </TouchButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

/* ============================================================
   3. AAC Assistive Communication Board
   ============================================================ */
export const AacBoardPage: React.FC = () => {
  const { aacPhrases, addAacPhrase, settings, updateSettings } = useAppStore();
  const [category, setCategory] = useState<'全部' | AacPhrase['category']>('全部');
  const [customText, setCustomText] = useState('');
  const [lastSpoken, setLastSpoken] = useState('');

  const categories: Array<'全部' | AacPhrase['category']> = [
    '全部',
    '学习需求',
    '操作帮助',
    '日常沟通',
    '课堂交流',
    '自定义短语',
  ];

  const visiblePhrases =
    category === '全部' ? aacPhrases : aacPhrases.filter((p) => p.category === category);

  const speakPhrase = (text: string) => {
    setLastSpoken(text);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = settings.ttsRate;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-5">
        <section className="sw-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">AAC 辅助沟通表达板</h2>
            <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              点击卡片即可清晰朗读并展示表达内容，支持自定义常用语句与调节语速。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="aac-rate" className="text-sm font-semibold">
              朗读语速：<span className="font-mono">{settings.ttsRate.toFixed(2)}×</span>
            </label>
            <input
              id="aac-rate"
              type="range"
              min={0.6}
              max={1.3}
              step={0.05}
              value={settings.ttsRate}
              onChange={(e) => updateSettings({ ttsRate: Number(e.target.value) })}
              className="accent-[#397D76]"
            />
          </div>
        </section>

        {lastSpoken && (
          <div className="sw-card p-4 flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--sw-surface-soft)', borderColor: 'var(--sw-primary)' }}>
            <div className="flex items-center gap-3">
              <Volume2 className="w-6 h-6" style={{ color: 'var(--sw-primary)' }} />
              <span className="text-xl font-bold">{lastSpoken}</span>
            </div>
            <TouchButton size="compact" variant="secondary" onClick={() => speakPhrase(lastSpoken)}>
              再读一次
            </TouchButton>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <TouchButton
              key={cat}
              size="compact"
              variant={category === cat ? 'primary' : 'secondary'}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </TouchButton>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePhrases.map((phrase) => (
            <button
              key={phrase.id}
              type="button"
              onClick={() => speakPhrase(phrase.text)}
              className="sw-card p-5 text-left min-h-[112px] flex flex-col justify-between gap-3 cursor-pointer hover:border-[#397D76] active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--sw-primary)' }}>
                <span className="font-semibold">{phrase.category}</span>
                <Volume2 className="w-4 h-4" />
              </div>
              <p className="text-lg font-bold leading-snug">{phrase.text}</p>
            </button>
          ))}
        </div>

        <section className="sw-card p-5 space-y-3">
          <h3 className="text-base font-bold">添加自定义沟通短语</h3>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="输入你想常用的短语，例如：我想用语音输入下一段..."
              className="flex-1 min-w-[240px] min-h-[50px] px-4 rounded-[12px] border text-base"
              style={{ borderColor: 'var(--sw-border)', backgroundColor: 'var(--sw-bg)' }}
            />
            <TouchButton
              variant="primary"
              onClick={() => {
                if (!customText.trim()) return;
                addAacPhrase({ category: '自定义短语', text: customText.trim(), iconName: 'MessageSquare' });
                setCustomText('');
                setCategory('全部');
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              添加短语卡片
            </TouchButton>
          </div>
        </section>
      </div>
    </AppShell>
  );
};

/* ============================================================
   4. Records & Personal Profile Pages
   ============================================================ */
export const RecordsPage: React.FC = () => {
  const { records, navigate } = useAppStore();
  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="sw-card p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">学习与表达记录</h2>
            <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
              保存你在输入工作台、公式编辑器与学习空间中创作的所有内容。
            </p>
          </div>
          <TouchButton size="compact" variant="primary" onClick={() => navigate('student-workbench')}>
            新建输入文档
          </TouchButton>
        </div>

        <div className="space-y-3">
          {records.map((r) => (
            <div key={r.id} className="sw-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold" style={{ color: 'var(--sw-primary)' }}>
                  {r.type} · {r.updatedAt}
                </div>
                <p className="text-lg font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>{r.title}</span>
                </p>
                <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                  {r.preview}
                </p>
              </div>
              <TouchButton
                size="compact"
                variant="soft"
                onClick={() => navigate(r.type === '学科公式' ? 'student-formula' : 'student-workbench')}
              >
                打开编辑
              </TouchButton>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export const ProfilePage: React.FC = () => {
  const { user, settings, consent, navigate } = useAppStore();
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-5">
        <section className="sw-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--sw-surface-soft)', color: 'var(--sw-primary)' }}
            >
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user.displayName}</h2>
              <p className="text-sm" style={{ color: 'var(--sw-text-secondary)' }}>
                {user.organization} · 匿名编号 <span className="font-mono">{user.anonymousCode}</span>
              </p>
            </div>
          </div>
          <TouchButton size="compact" variant="primary" onClick={() => navigate('student-calibration')}>
            更新交互能力校准
          </TouchButton>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="sw-card p-5 space-y-2 text-sm">
            <h3 className="text-base font-bold">当前交互配置摘要</h3>
            <p>按键尺寸：{settings.keySizePx} px · 间距：{settings.keyGapPx} px</p>
            <p>防抖窗口：{settings.debounceMs} ms · 偏移半径：+{settings.compensationRadiusPx} px</p>
            <p>最近校准时间：{settings.lastCalibratedAt}</p>
          </div>
          <div className="sw-card p-5 space-y-2 text-sm">
            <h3 className="text-base font-bold">隐私与授权状态</h3>
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--sw-success)' }} />
              触控特征本地适配：{consent.touchDataCollection ? '已授权' : '未授权'}
            </p>
            <p>语音样本采集：{consent.voiceSampleCollection ? '已授权' : '未授权'}</p>
            <TouchButton size="compact" variant="secondary" onClick={() => navigate('student-settings')}>
              管理授权与隐私设置
            </TouchButton>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
