export type UserRole = 'student' | 'teacher' | 'researcher' | 'admin';

export type PortalType = 'student' | 'research' | 'demo';

export type RouteId =
  | 'login'
  // Student portal
  | 'student-home'
  | 'student-calibration'
  | 'student-workbench'
  | 'student-multimodal'
  | 'student-formula'
  | 'student-learning'
  | 'student-assistant'
  | 'student-exam'
  | 'student-aac'
  | 'student-records'
  | 'student-settings'
  | 'student-profile'
  // Research & Management portal
  | 'research-overview'
  | 'research-profiles'
  | 'research-touch-lab'
  | 'research-multimodal-fusion'
  | 'research-speech-models'
  | 'research-semantic-engine'
  | 'research-experiments'
  | 'research-comparison'
  | 'research-datasets'
  | 'research-teacher'
  | 'research-audit'
  | 'research-models'
  | 'research-system'
  // Challenge Cup showcase
  | 'demo-center';

export type InputMode =
  | 'adaptive_touch'
  | 'physical_keyboard'
  | 'voice'
  | 'multimodal'
  | 'switch_scan';

export type ThemeMode = 'light' | 'dark' | 'high-contrast' | 'low-stimulus';

export type MotionLevel = 'standard' | 'low' | 'static';

export interface AccessibilitySettings {
  fontScale: number; // 0.9 - 1.5
  uiScale: number; // 0.9 - 1.25
  keySizePx: number; // 56 - 96
  keyGapPx: number; // 10 - 24
  lineHeight: number; // 1.4 - 2.1
  minValidTouchMs: number; // 40 - 400
  longPressConfirmMs: number; // 350 - 1500
  debounceMs: number; // 80 - 600
  compensationRadiusPx: number; // 12 - 48
  candidateCount: 2 | 3;
  themeMode: ThemeMode;
  motionLevel: MotionLevel;
  reduceMotion: boolean;
  focusHighlight: boolean;
  defaultInputMode: InputMode;
  voiceEnabled: boolean;
  ttsEnabled: boolean;
  ttsRate: number;
  scanEnabled: boolean;
  scanSpeedMs: number; // 600 - 2500
  aiAdaptationEnabled: boolean;
  compensationPaused: boolean;
  autoSuggestEnabled: boolean;
  lastCalibratedAt: string;
}

export interface DataConsentSettings {
  touchDataCollection: boolean;
  voiceSampleCollection: boolean;
  modelPersonalization: boolean;
  anonymizedResearchSharing: boolean;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  anonymousCode: string;
  displayName: string;
  role: UserRole;
  organization: string;
  inputPreferenceLabel: string;
}

export interface RawTouchEvent {
  id: string;
  timestampMs: number;
  x: number; // relative to keyboard/canvas 0..760
  y: number; // relative to keyboard/canvas 0..320
  dwellMs: number;
  pressure?: number;
  targetExpected?: string;
  deltaFromPrevMs: number;
  source: 'pointer' | 'simulated';
}

export interface KeyCandidate {
  key: string;
  label: string;
  probability: number;
  distancePx: number;
}

export type TouchClassification =
  | 'valid'
  | 'offset_compensated'
  | 'low_confidence_candidates'
  | 'debounced_repeat'
  | 'short_accidental_tap'
  | 'long_press_confirmed';

export interface TouchIntentResult {
  eventId: string;
  rawX: number;
  rawY: number;
  nearestRawKey: string | null;
  compensatedKey: string | null;
  compensatedPos: { x: number; y: number } | null;
  classification: TouchClassification;
  confidence: number;
  candidates: KeyCandidate[];
  requiresUserConfirm: boolean;
  reason: string;
  inferenceLatencyMs: number;
}

export interface CalibrationTargetRecord {
  targetIndex: number;
  targetX: number;
  targetY: number;
  clickX: number;
  clickY: number;
  offsetPx: number;
  dwellMs: number;
  intervalMs: number;
}

export interface CalibrationRecommendation {
  recommendedKeySizePx: number;
  recommendedKeyGapPx: number;
  recommendedMinTouchMs: number;
  recommendedLongPressMs: number;
  recommendedDebounceMs: number;
  recommendedCompensationRadiusPx: number;
  recommendedInputMode: InputMode;
  candidateStrategy: string;
  summary: {
    meanOffsetPx: number;
    maxOffsetPx: number;
    meanDwellMs: number;
    repeatTapRate: number;
    sampleCount: number;
  };
}

export interface FormulaToken {
  id: string;
  raw: string;
  normalized: string;
  tokenType: 'variable' | 'number' | 'operator' | 'power' | 'fraction' | 'root' | 'relation' | 'chem' | 'unit' | 'function';
  symbol: string;
}

export interface FormulaAstNode {
  id: string;
  type: 'Equation' | 'BinaryOp' | 'Power' | 'Fraction' | 'Root' | 'Subscript' | 'Identifier' | 'Number' | 'Chemical';
  label: string;
  value?: string;
  latex: string;
  children?: FormulaAstNode[];
}

export interface FormulaParseResult {
  rawInput: string;
  normalizedText: string;
  subject: 'math' | 'physics' | 'chemistry';
  tokens: FormulaToken[];
  ast: FormulaAstNode;
  latex: string;
  mathml: string;
  parseTimeMs: number;
  confidence: number;
  warnings: string[];
}

export interface MultimodalFusionSnapshot {
  scenarioId: string;
  scenarioTitle: string;
  touch: {
    available: boolean;
    rawSignal: string;
    candidate: string;
    confidence: number;
    weight: number;
    status: string;
  };
  voice: {
    available: boolean;
    rawSignal: string;
    candidate: string;
    confidence: number;
    weight: number;
    status: string;
  };
  switchAction: {
    available: boolean;
    rawSignal: string;
    candidate: string;
    confidence: number;
    weight: number;
    status: string;
  };
  fusedCandidates: Array<{ label: string; score: number; sourceSupport: string }>;
  decisionStrategy: string;
  requiresConfirmation: boolean;
  fusionLatencyMs: number;
}

export interface ExperimentRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  controlGroup: string;
  treatmentGroup: string;
  sampleCode: string;
  sampleCount: number;
  taskType: string;
  modelVersion: string;
  dataSource: 'DEMO_SIMULATED' | 'ANONYMIZED_PILOT';
  environment: string;
  timestamp: string;
  metrics: {
    misTouchRateControl: number;
    misTouchRateAi: number;
    validInputRateControl: number;
    validInputRateAi: number;
    intentAccuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    cerControl: number;
    cerAi: number;
    formulaAccuracy: number;
    avgInputSecondsControl: number;
    avgInputSecondsAi: number;
    avgOpsControl: number;
    avgOpsAi: number;
    confirmCount: number;
    completionRate: number;
    inferenceLatencyMs: number;
  };
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  examTitle: string;
  anonymousStudent: string;
  eventCategory: 'normal' | 'system_fault' | 'repeat_tap' | 'involuntary_pending' | 'manual_check';
  inputMode: string;
  targetObject: string;
  systemResult: string;
  needsManualReview: boolean;
  reviewerNote?: string;
}

export interface AiModelEntry {
  id: string;
  name: string;
  category: 'touch_intent' | 'user_profile' | 'multimodal' | 'speech' | 'semantic_formula';
  source: string;
  version: string;
  sizeLabel: string;
  inputFeatures: string;
  outputClasses: string;
  deployEnv: string;
  status: 'active_demo' | 'experimental_mock' | 'reserved_interface';
  updatedAt: string;
  validationState: string;
  metrics: { label: string; value: string }[];
}

export interface DatasetEntry {
  id: string;
  anonymousUser: string;
  consentStatus: 'authorized' | 'partial' | 'revoked';
  touchSamples: number;
  voiceSamples: number;
  collectedAt: string;
  annotationStatus: 'annotated' | 'pending' | 'verified';
  qualityStatus: 'high' | 'medium' | 'needs_clean';
  split: 'train' | 'val' | 'test' | 'unassigned';
  purpose: string;
  deletionRequested: boolean;
}

export interface LearningDoc {
  id: string;
  title: string;
  subject: '数学' | '物理' | '化学' | '语文' | '英语';
  updatedAt: string;
  summary: string;
  content: string;
  formulas: string[];
  highlights: string[];
}

export interface ExamQuestion {
  id: string;
  number: number;
  subject: string;
  prompt: string;
  hintFormula?: string;
  type: 'text' | 'formula_text';
}

export interface ExamTask {
  id: string;
  title: string;
  course: string;
  durationMinutes: number;
  allowedTools: string[];
  disabledTools: string[];
  rules: string[];
  questions: ExamQuestion[];
}

export interface AacPhrase {
  id: string;
  category: '学习需求' | '操作帮助' | '日常沟通' | '课堂交流' | '自定义短语';
  text: string;
  iconName: string;
}
