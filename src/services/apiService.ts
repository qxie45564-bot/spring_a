import {
  AccessibilitySettings,
  AuditLogEntry,
  CalibrationRecommendation,
  CalibrationTargetRecord,
  DataConsentSettings,
  DatasetEntry,
  ExperimentRecord,
  FormulaParseResult,
  InputMode,
  RawTouchEvent,
  TouchIntentResult,
  UserProfile,
  UserRole,
} from '../types/platform';
import { predictTouchIntent } from '../engine/touchIntent';
import { parseSubjectFormula } from '../engine/formulaSemantic';
import { analyzeCalibrationData } from '../engine/calibrationAnalyzer';
import {
  DEMO_AUDIT_LOGS,
  DEMO_DATASETS,
  DEMO_EXAM_TASK,
  DEMO_EXPERIMENTS,
  DEMO_MODELS,
} from './mockData';

/**
 * SpringWing AI API Service Layer
 * Reserved FastAPI backend endpoints (/api/*) with deterministic Mock fallback mode.
 * Clearly distinguishes MOCK_DEMO mode vs live backend mode.
 */
export const API_SERVICE_MODE: 'MOCK_DEMO' | 'LIVE_BACKEND' = 'MOCK_DEMO';

export interface ApiEnvelope<T> {
  ok: boolean;
  mode: 'MOCK_DEMO' | 'LIVE_BACKEND';
  endpoint: string;
  data: T;
  timestamp: string;
}

function wrapMock<T>(endpoint: string, data: T): ApiEnvelope<T> {
  return {
    ok: true,
    mode: API_SERVICE_MODE,
    endpoint,
    data,
    timestamp: new Date().toISOString(),
  };
}

export const apiService = {
  // POST /api/auth/login
  async login(payload: { account: string; role: UserRole }) {
    const roleLabelMap: Record<UserRole, { name: string; org: string; code: string }> = {
      student: { name: payload.account || '林同学', org: '春和融合教育实验班', code: 'SW-U014' },
      teacher: { name: payload.account || '陈老师', org: '特殊教育支持中心', code: 'SW-T003' },
      researcher: { name: payload.account || '张研究员', org: '人机交互与无障碍AI实验室', code: 'SW-R008' },
      admin: { name: payload.account || '系统管理员', org: '平台安全与审计组', code: 'SW-A001' },
    };
    const info = roleLabelMap[payload.role];
    const profile: UserProfile = {
      id: `user-${payload.role}-01`,
      anonymousCode: info.code,
      displayName: info.name,
      role: payload.role,
      organization: info.org,
      inputPreferenceLabel: '自适应触控 + 语音混合输入',
    };
    return wrapMock('/api/auth/login', { profile, token: 'demo-session-token' });
  },

  // GET /api/user/profile
  async getUserProfile(role: UserRole) {
    return this.login({ account: '', role });
  },

  // GET & PUT /api/accessibility/settings
  async getAccessibilitySettings(current: AccessibilitySettings) {
    return wrapMock('/api/accessibility/settings', current);
  },

  async saveAccessibilitySettings(next: AccessibilitySettings) {
    return wrapMock('/api/accessibility/settings', next);
  },

  // POST /api/calibration/touch & /api/calibration/speech & /api/calibration/complete
  async submitTouchCalibration(records: CalibrationTargetRecord[]) {
    return wrapMock('/api/calibration/touch', { recordedCount: records.length });
  },

  async submitSpeechCalibration(sampleText: string) {
    return wrapMock('/api/calibration/speech', {
      sampleText,
      recognized: sampleText,
      confidence: 0.92,
    });
  },

  async completeCalibration(
    selectedModes: InputMode[],
    targetRecords: CalibrationTargetRecord[],
    pressDurations: number[],
    tapIntervals: number[]
  ): Promise<ApiEnvelope<CalibrationRecommendation>> {
    const recommendation = analyzeCalibrationData(
      selectedModes,
      targetRecords,
      pressDurations,
      tapIntervals
    );
    return wrapMock('/api/calibration/complete', recommendation);
  },

  // POST /api/ai/touch/predict & /api/ai/touch/feedback
  async predictTouch(
    event: RawTouchEvent,
    settings: AccessibilitySettings,
    lastKey: string | null
  ): Promise<ApiEnvelope<TouchIntentResult>> {
    const result = predictTouchIntent(event, settings, lastKey);
    return wrapMock('/api/ai/touch/predict', result);
  },

  async sendTouchFeedback(eventId: string, confirmedKey: string) {
    return wrapMock('/api/ai/touch/feedback', { eventId, confirmedKey, updatedPrior: true });
  },

  // POST /api/ai/speech/transcribe
  async transcribeSpeech(simulatedPhrase: string, personalized: boolean) {
    const baseline = simulatedPhrase.replace('平方', '平房').replace('等于', '等语');
    return wrapMock('/api/ai/speech/transcribe', {
      baselineText: baseline,
      personalizedText: simulatedPhrase,
      confidence: personalized ? 0.94 : 0.72,
      latencyMs: personalized ? 26 : 31,
    });
  },

  // POST /api/ai/formula/parse & /api/ai/formula/feedback
  async parseFormula(rawInput: string, subject?: 'math' | 'physics' | 'chemistry'): Promise<ApiEnvelope<FormulaParseResult>> {
    return wrapMock('/api/ai/formula/parse', parseSubjectFormula(rawInput, subject));
  },

  async sendFormulaFeedback(rawInput: string, confirmedLatex: string) {
    return wrapMock('/api/ai/formula/feedback', { rawInput, confirmedLatex });
  },

  // GET /api/models & /api/models/metrics
  async getModels() {
    return wrapMock('/api/models', DEMO_MODELS);
  },

  // GET & POST /api/experiments
  async getExperiments(): Promise<ApiEnvelope<ExperimentRecord[]>> {
    return wrapMock('/api/experiments', DEMO_EXPERIMENTS);
  },

  // GET /api/datasets
  async getDatasets(): Promise<ApiEnvelope<DatasetEntry[]>> {
    return wrapMock('/api/datasets', DEMO_DATASETS);
  },

  // GET & POST /api/exams/*
  async getExamTask() {
    return wrapMock('/api/exams', DEMO_EXAM_TASK);
  },

  async saveExamDraft(examId: string, answers: Record<string, string>) {
    return wrapMock('/api/exams/save', { examId, savedCount: Object.keys(answers).length });
  },

  async submitExam(examId: string, answers: Record<string, string>) {
    return wrapMock('/api/exams/submit', { examId, submittedAt: new Date().toISOString(), answersCount: Object.keys(answers).length });
  },

  // GET /api/audit/logs
  async getAuditLogs(): Promise<ApiEnvelope<AuditLogEntry[]>> {
    return wrapMock('/api/audit/logs', DEMO_AUDIT_LOGS);
  },

  // POST /api/privacy/consent & DELETE /api/privacy/user-data
  async updatePrivacyConsent(consent: DataConsentSettings) {
    return wrapMock('/api/privacy/consent', consent);
  },

  async deleteUserData() {
    return wrapMock('/api/privacy/user-data', { deleted: true });
  },
};
