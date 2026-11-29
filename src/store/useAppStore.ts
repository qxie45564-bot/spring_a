import { create } from 'zustand';
import {
  AacPhrase,
  AccessibilitySettings,
  AuditLogEntry,
  CalibrationRecommendation,
  CalibrationTargetRecord,
  DataConsentSettings,
  DatasetEntry,
  ExperimentRecord,
  InputMode,
  MotionLevel,
  PortalType,
  RouteId,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types/platform';
import {
  DEMO_AAC_PHRASES,
  DEMO_AUDIT_LOGS,
  DEMO_DATASETS,
  DEMO_EXPERIMENTS,
} from '../services/mockData';

function detectInitialMotionLevel(role: UserRole): MotionLevel {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem('sw-motion-level') as MotionLevel | null;
      if (saved === 'standard' || saved === 'low' || saved === 'static') {
        return saved;
      }
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return 'static';
      }
    } catch {
      // ignore storage errors
    }
  }
  return role === 'student' ? 'low' : 'standard';
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  fontScale: 1,
  uiScale: 1,
  keySizePx: 68,
  keyGapPx: 14,
  lineHeight: 1.65,
  minValidTouchMs: 80,
  longPressConfirmMs: 550,
  debounceMs: 260,
  compensationRadiusPx: 28,
  candidateCount: 3,
  themeMode: 'light',
  motionLevel: 'low',
  reduceMotion: false,
  focusHighlight: true,
  defaultInputMode: 'adaptive_touch',
  voiceEnabled: true,
  ttsEnabled: true,
  ttsRate: 0.95,
  scanEnabled: false,
  scanSpeedMs: 1100,
  aiAdaptationEnabled: true,
  compensationPaused: false,
  autoSuggestEnabled: true,
  lastCalibratedAt: '2026-11-25 15:20',
};

const DEFAULT_CONSENT: DataConsentSettings = {
  touchDataCollection: true,
  voiceSampleCollection: false,
  modelPersonalization: true,
  anonymizedResearchSharing: false,
  updatedAt: '2026-11-25',
};

export interface ExpressionRecord {
  id: string;
  title: string;
  type: '输入文档' | '学科公式' | '学习笔记' | '独立测验';
  preview: string;
  updatedAt: string;
}

interface AppState {
  isAuthenticated: boolean;
  user: UserProfile;
  route: RouteId;
  activeInputMode: InputMode;
  settings: AccessibilitySettings;
  settingsHistory: AccessibilitySettings[];
  consent: DataConsentSettings;
  networkStatus: 'online' | 'offline_demo';
  aiEngineStatus: 'ready' | 'degraded_fallback';
  micActive: boolean;
  // Workbench state
  documentTitle: string;
  documentText: string;
  undoStack: string[];
  redoStack: string[];
  lastSavedAt: string;
  // Calibration state
  calibrationRecords: CalibrationTargetRecord[];
  calibrationRecommendation: CalibrationRecommendation | null;
  // Learning & Records
  records: ExpressionRecord[];
  // Exam state
  examAnswers: Record<string, string>;
  examFlagged: Record<string, boolean>;
  examSubmitted: boolean;
  // AAC state
  aacPhrases: AacPhrase[];
  // Research / Management state
  experiments: ExperimentRecord[];
  datasets: DatasetEntry[];
  auditLogs: AuditLogEntry[];
  // Actions
  loginAs: (role: UserRole, accountName?: string, targetRoute?: RouteId) => void;
  logout: () => void;
  navigate: (route: RouteId) => void;
  setInputMode: (mode: InputMode) => void;
  updateSettings: (patch: Partial<AccessibilitySettings>) => void;
  undoSettings: () => void;
  resetSettings: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setMotionLevel: (level: MotionLevel, userExplicit?: boolean) => void;
  updateConsent: (patch: Partial<DataConsentSettings>) => void;
  clearPersonalData: () => void;
  setNetworkStatus: (status: 'online' | 'offline_demo') => void;
  setAiEngineStatus: (status: 'ready' | 'degraded_fallback') => void;
  toggleMic: () => void;
  // Workbench actions
  setDocumentTitle: (title: string) => void;
  setDocumentText: (nextText: string, recordUndo?: boolean) => void;
  appendToDocument: (chunk: string) => void;
  undoDocument: () => void;
  redoDocument: () => void;
  saveDocumentNow: () => void;
  // Calibration actions
  setCalibrationData: (records: CalibrationTargetRecord[], rec: CalibrationRecommendation) => void;
  // Exam actions
  setExamAnswer: (qId: string, text: string) => void;
  toggleExamFlag: (qId: string) => void;
  submitExamNow: () => void;
  resetExamDemo: () => void;
  // AAC & Learning
  addAacPhrase: (phrase: Omit<AacPhrase, 'id'>) => void;
  addExpressionRecord: (rec: Omit<ExpressionRecord, 'id' | 'updatedAt'>) => void;
  // Research actions
  addExperiment: (exp: ExperimentRecord) => void;
  updateDatasetSplit: (id: string, split: DatasetEntry['split']) => void;
  deleteDatasetEntry: (id: string) => void;
  reviewAuditLog: (id: string, note: string) => void;
}

export function getPortalFromRoute(route: RouteId): PortalType {
  if (route === 'demo-center') return 'demo';
  if (route.startsWith('research-')) return 'research';
  return 'student';
}

function getInitialRoute(): { route: RouteId; autostarted: boolean; role: UserRole } {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace('#', '') as RouteId;
    if (hash && hash !== 'login') {
      const role: UserRole =
        hash.startsWith('research-') || hash === 'demo-center' ? 'researcher' : 'student';
      return { route: hash, autostarted: true, role };
    }
    if (params.get('autostart') === '1') {
      return { route: 'student-home', autostarted: true, role: 'student' };
    }
  }
  return { route: 'login', autostarted: false, role: 'student' };
}

const initial = getInitialRoute();
const initialMotion = detectInitialMotionLevel(initial.role);

export const useAppStore = create<AppState>((set, get) => ({
  isAuthenticated: initial.autostarted,
  user: initial.role === 'researcher'
    ? {
        id: 'user-researcher-01',
        anonymousCode: 'SW-R008',
        displayName: '张研究员',
        role: 'researcher',
        organization: '多模态AI人机交互实验室',
        inputPreferenceLabel: '多模态AI人机交互实验室工作台',
      }
    : {
        id: 'user-student-01',
        anonymousCode: 'SW-U014',
        displayName: '林同学',
        role: 'student',
        organization: '春和融合教育实验班',
        inputPreferenceLabel: '自适应触控 + 语音辅助',
      },
  route: initial.route,
  activeInputMode: 'adaptive_touch',
  settings: {
    ...DEFAULT_ACCESSIBILITY_SETTINGS,
    motionLevel: initialMotion,
    reduceMotion: initialMotion === 'static',
  },
  settingsHistory: [],
  consent: DEFAULT_CONSENT,
  networkStatus: 'online',
  aiEngineStatus: 'ready',
  micActive: false,

  documentTitle: '今日物理受力分析与数学练习笔记',
  documentText: '今天我将使用自适应输入完成牛顿第二定律的推导笔记：\nF = m · a\n',
  undoStack: [],
  redoStack: [],
  lastSavedAt: '刚刚自动保存',

  calibrationRecords: [],
  calibrationRecommendation: null,

  records: [
    {
      id: 'rec-1',
      title: '二次方程求根练习文档',
      type: '输入文档',
      preview: '已知 x² + 2x − 3 = 0，因式分解得 (x + 3)(x − 1) = 0...',
      updatedAt: '今天 09:45',
    },
    {
      id: 'rec-2',
      title: '牛顿第二定律结构化公式',
      type: '学科公式',
      preview: 'F = m · a，单位：N = kg · m/s²',
      updatedAt: '昨天 16:20',
    },
    {
      id: 'rec-3',
      title: '一元二次方程判别式笔记',
      type: '学习笔记',
      preview: '当 Δ = b² − 4ac ≥ 0 时方程有实数根',
      updatedAt: '11-26 14:10',
    },
  ],

  examAnswers: {},
  examFlagged: {},
  examSubmitted: false,

  aacPhrases: DEMO_AAC_PHRASES,
  experiments: DEMO_EXPERIMENTS,
  datasets: DEMO_DATASETS,
  auditLogs: DEMO_AUDIT_LOGS,

  loginAs: (role, accountName, targetRoute) => {
    const roleDefaults: Record<UserRole, { name: string; org: string; code: string; defaultRoute: RouteId }> = {
      student: {
        name: accountName?.trim() || '林同学',
        org: '春和融合教育实验班',
        code: 'SW-U014',
        defaultRoute: 'student-home',
      },
      teacher: {
        name: accountName?.trim() || '陈老师',
        org: '特殊教育支持中心',
        code: 'SW-T003',
        defaultRoute: 'research-teacher',
      },
      researcher: {
        name: accountName?.trim() || '张研究员',
        org: '多模态AI人机交互实验室',
        code: 'SW-R008',
        defaultRoute: 'research-overview',
      },
      admin: {
        name: accountName?.trim() || '系统管理员',
        org: '平台安全与审计组',
        code: 'SW-A001',
        defaultRoute: 'research-audit',
      },
    };
    const meta = roleDefaults[role];
    const nextRoute = targetRoute ?? meta.defaultRoute;
    if (typeof window !== 'undefined') {
      window.location.hash = nextRoute;
    }
    const hasSavedMotion =
      typeof window !== 'undefined' && Boolean(window.localStorage.getItem('sw-motion-level'));
    const sysReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const autoPortalMotion: MotionLevel = sysReduced
      ? 'static'
      : role === 'student'
        ? 'low'
        : 'standard';

    set({
      isAuthenticated: true,
      route: nextRoute,
      settings: hasSavedMotion
        ? get().settings
        : {
            ...get().settings,
            motionLevel: autoPortalMotion,
            reduceMotion: autoPortalMotion === 'static',
          },
      user: {
        id: `user-${role}-01`,
        anonymousCode: meta.code,
        displayName: meta.name,
        role,
        organization: meta.org,
        inputPreferenceLabel: role === 'student' ? '自适应触控 + 语音辅助' : `${meta.org}工作台`,
      },
    });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      window.location.hash = 'login';
    }
    set({ isAuthenticated: false, route: 'login' });
  },

  navigate: (route) => {
    if (typeof window !== 'undefined') {
      window.location.hash = route;
    }
    set({ route });
  },

  setInputMode: (mode) => set({ activeInputMode: mode }),

  updateSettings: (patch) => {
    const prev = get().settings;
    set({
      settings: { ...prev, ...patch },
      settingsHistory: [...get().settingsHistory.slice(-14), prev],
    });
  },

  undoSettings: () => {
    const hist = get().settingsHistory;
    if (hist.length === 0) return;
    const previous = hist[hist.length - 1];
    set({
      settings: previous,
      settingsHistory: hist.slice(0, -1),
    });
  },

  resetSettings: () => {
    const prev = get().settings;
    set({
      settings: DEFAULT_ACCESSIBILITY_SETTINGS,
      settingsHistory: [...get().settingsHistory.slice(-14), prev],
    });
  },

  setThemeMode: (themeMode) => {
    get().updateSettings({ themeMode });
  },

  setMotionLevel: (motionLevel, userExplicit = true) => {
    if (userExplicit && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('sw-motion-level', motionLevel);
      } catch {
        // ignore storage errors
      }
    }
    get().updateSettings({
      motionLevel,
      reduceMotion: motionLevel === 'static',
    });
  },

  updateConsent: (patch) => {
    set({
      consent: {
        ...get().consent,
        ...patch,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    });
  },

  clearPersonalData: () => {
    set({
      calibrationRecords: [],
      calibrationRecommendation: null,
      consent: {
        touchDataCollection: false,
        voiceSampleCollection: false,
        modelPersonalization: false,
        anonymizedResearchSharing: false,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    });
  },

  setNetworkStatus: (networkStatus) => set({ networkStatus }),
  setAiEngineStatus: (aiEngineStatus) => set({ aiEngineStatus }),
  toggleMic: () => set((s) => ({ micActive: !s.micActive })),

  setDocumentTitle: (documentTitle) => set({ documentTitle }),
  setDocumentText: (nextText, recordUndo = true) => {
    const current = get().documentText;
    if (nextText === current) return;
    set({
      documentText: nextText,
      undoStack: recordUndo ? [...get().undoStack.slice(-30), current] : get().undoStack,
      redoStack: recordUndo ? [] : get().redoStack,
      lastSavedAt: '已本地缓存',
    });
  },

  appendToDocument: (chunk) => {
    const current = get().documentText;
    get().setDocumentText(current + chunk, true);
  },

  undoDocument: () => {
    const stack = get().undoStack;
    if (stack.length === 0) return;
    const previous = stack[stack.length - 1];
    set({
      documentText: previous,
      undoStack: stack.slice(0, -1),
      redoStack: [...get().redoStack, get().documentText],
      lastSavedAt: '已撤销并缓存',
    });
  },

  redoDocument: () => {
    const rStack = get().redoStack;
    if (rStack.length === 0) return;
    const next = rStack[rStack.length - 1];
    set({
      documentText: next,
      undoStack: [...get().undoStack, get().documentText],
      redoStack: rStack.slice(0, -1),
      lastSavedAt: '已恢复并缓存',
    });
  },

  saveDocumentNow: () => {
    const title = get().documentTitle;
    const text = get().documentText;
    set({ lastSavedAt: `已保存于 ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}` });
    get().addExpressionRecord({
      title,
      type: '输入文档',
      preview: text.slice(0, 68) || '空白文档',
    });
  },

  setCalibrationData: (calibrationRecords, calibrationRecommendation) =>
    set({ calibrationRecords, calibrationRecommendation }),

  setExamAnswer: (qId, text) =>
    set((s) => ({ examAnswers: { ...s.examAnswers, [qId]: text } })),

  toggleExamFlag: (qId) =>
    set((s) => ({ examFlagged: { ...s.examFlagged, [qId]: !s.examFlagged[qId] } })),

  submitExamNow: () => set({ examSubmitted: true }),
  resetExamDemo: () => set({ examAnswers: {}, examFlagged: {}, examSubmitted: false }),

  addAacPhrase: (phrase) =>
    set((s) => ({
      aacPhrases: [{ ...phrase, id: `aac-${Date.now()}` }, ...s.aacPhrases],
    })),

  addExpressionRecord: (rec) =>
    set((s) => ({
      records: [
        {
          ...rec,
          id: `rec-${Date.now()}`,
          updatedAt: '刚刚',
        },
        ...s.records.filter((r) => r.title !== rec.title),
      ],
    })),

  addExperiment: (exp) => set((s) => ({ experiments: [exp, ...s.experiments] })),

  updateDatasetSplit: (id, split) =>
    set((s) => ({
      datasets: s.datasets.map((d) => (d.id === id ? { ...d, split } : d)),
    })),

  deleteDatasetEntry: (id) =>
    set((s) => ({
      datasets: s.datasets.filter((d) => d.id !== id),
    })),

  reviewAuditLog: (id, note) =>
    set((s) => ({
      auditLogs: s.auditLogs.map((log) =>
        log.id === id ? { ...log, needsManualReview: false, reviewerNote: note } : log
      ),
    })),
}));
