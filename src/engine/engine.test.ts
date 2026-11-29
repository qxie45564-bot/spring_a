import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STANDARD_KEY_LAYOUT,
  evaluateTraditionalTouch,
  predictTouchIntent,
  runBatchComparison,
} from './touchIntent';
import { parseSubjectFormula } from './formulaSemantic';
import { analyzeCalibrationData } from './calibrationAnalyzer';

const defaultSettings = {
  minValidTouchMs: 80,
  longPressConfirmMs: 550,
  debounceMs: 260,
  compensationRadiusPx: 28,
  candidateCount: 3 as const,
  aiAdaptationEnabled: true,
  compensationPaused: false,
};

test('predictTouchIntent filters short accidental brush taps', () => {
  const keyD = STANDARD_KEY_LAYOUT.find((k) => k.key === 'D')!;
  const res = predictTouchIntent(
    {
      id: 'e1',
      timestampMs: 1000,
      x: keyD.cx,
      y: keyD.cy,
      dwellMs: 35,
      deltaFromPrevMs: 800,
      source: 'simulated',
    },
    defaultSettings,
    null
  );
  assert.equal(res.classification, 'short_accidental_tap');
  assert.equal(res.compensatedKey, null);
});

test('predictTouchIntent suppresses tremor repeat taps within debounceMs', () => {
  const keyD = STANDARD_KEY_LAYOUT.find((k) => k.key === 'D')!;
  const res = predictTouchIntent(
    {
      id: 'e2',
      timestampMs: 1120,
      x: keyD.cx + 4,
      y: keyD.cy + 2,
      dwellMs: 140,
      deltaFromPrevMs: 120,
      source: 'simulated',
    },
    defaultSettings,
    'D'
  );
  assert.equal(res.classification, 'debounced_repeat');
  assert.equal(res.compensatedKey, null);
});

test('predictTouchIntent recovers slightly drifted misses that traditional keyboard drops', () => {
  const keyD = STANDARD_KEY_LAYOUT.find((k) => k.key === 'D')!;
  // Drifted just outside physical key boundary (height/2 is ~28)
  const driftedEvent = {
    id: 'e3',
    timestampMs: 2000,
    x: keyD.cx + 12,
    y: keyD.cy + 31,
    dwellMs: 190,
    deltaFromPrevMs: 800,
    targetExpected: 'D',
    source: 'simulated' as const,
  };
  const trad = evaluateTraditionalTouch(driftedEvent);
  const ai = predictTouchIntent(driftedEvent, defaultSettings, null);
  assert.equal(trad.hitKey, null);
  assert.equal(ai.compensatedKey, 'D');
  assert.equal(ai.classification, 'offset_compensated');
});

test('predictTouchIntent degrades gracefully when AI compensation is paused', () => {
  const keyS = STANDARD_KEY_LAYOUT.find((k) => k.key === 'S')!;
  const res = predictTouchIntent(
    {
      id: 'e4',
      timestampMs: 2500,
      x: keyS.cx,
      y: keyS.cy,
      dwellMs: 160,
      deltaFromPrevMs: 500,
      source: 'simulated',
    },
    { ...defaultSettings, compensationPaused: true },
    null
  );
  assert.equal(res.compensatedKey, 'S');
  assert.equal(res.classification, 'valid');
});

test('runBatchComparison improves valid input rate over traditional input on offset + repeat stream', () => {
  const keyS = STANDARD_KEY_LAYOUT.find((k) => k.key === 'S')!;
  const keyW = STANDARD_KEY_LAYOUT.find((k) => k.key === 'W')!;
  const events = [
    { id: '1', timestampMs: 100, x: keyS.cx + 10, y: keyS.cy + 30, dwellMs: 180, deltaFromPrevMs: 600, targetExpected: 'S', source: 'simulated' as const },
    { id: '2', timestampMs: 210, x: keyS.cx + 6, y: keyS.cy + 4, dwellMs: 130, deltaFromPrevMs: 110, source: 'simulated' as const },
    { id: '3', timestampMs: 900, x: keyW.cx, y: keyW.cy, dwellMs: 210, deltaFromPrevMs: 690, targetExpected: 'W', source: 'simulated' as const },
  ];
  const { summary } = runBatchComparison(events, defaultSettings);
  assert.equal(summary.aiOutput, 'SW');
  assert.equal(summary.aiFilteredCount, 1);
  assert.ok(summary.aiValidRate > summary.traditionalValidRate);
});

test('parseSubjectFormula parses Chinese quadratic expression into LaTeX & AST', () => {
  const parsed = parseSubjectFormula('x平方加二x减三等于零');
  assert.equal(parsed.latex, 'x^2 + 2x - 3 = 0');
  assert.equal(parsed.ast.type, 'Equation');
  assert.ok(parsed.tokens.length >= 7);
});

test('parseSubjectFormula parses general Chinese fractions and roots', () => {
  const parsed = parseSubjectFormula('四分之三加根号五等于a');
  assert.ok(parsed.latex.includes('\\frac{3}{4}'));
  assert.ok(parsed.latex.includes('\\sqrt{5}'));
});

test('analyzeCalibrationData computes individualized key size and debounce thresholds', () => {
  const rec = analyzeCalibrationData(
    ['adaptive_touch', 'voice'],
    [
      { targetIndex: 0, targetX: 100, targetY: 100, clickX: 120, clickY: 112, offsetPx: 23.3, dwellMs: 260, intervalMs: 700 },
      { targetIndex: 1, targetX: 250, targetY: 100, clickX: 270, clickY: 108, offsetPx: 21.5, dwellMs: 240, intervalMs: 650 },
    ],
    [250, 270],
    [180, 210, 620]
  );
  assert.equal(rec.recommendedKeySizePx, 84);
  assert.equal(rec.recommendedInputMode, 'multimodal');
  assert.ok(rec.recommendedDebounceMs >= 260);
});
