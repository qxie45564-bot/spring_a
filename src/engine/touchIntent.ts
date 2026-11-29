import {
  AccessibilitySettings,
  KeyCandidate,
  RawTouchEvent,
  TouchIntentResult,
} from '../types/platform';

export interface VirtualKeyLayoutItem {
  key: string;
  label: string;
  row: number;
  col: number;
  cx: number; // center x in 760x300 coordinate space
  cy: number; // center y in 760x300 coordinate space
  width: number;
  height: number;
  category: 'letter' | 'number' | 'symbol' | 'action';
}

const KEY_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const KEYBOARD_CANVAS_WIDTH = 760;
export const KEYBOARD_CANVAS_HEIGHT = 280;

export function buildStandardKeyboardLayout(): VirtualKeyLayoutItem[] {
  const items: VirtualKeyLayoutItem[] = [];
  const rowHeight = 62;
  const startY = 34;

  KEY_ROWS.forEach((rowKeys, rowIndex) => {
    const keyWidth = 64;
    const gap = 8;
    const totalW = rowKeys.length * keyWidth + (rowKeys.length - 1) * gap;
    const startX = (KEYBOARD_CANVAS_WIDTH - totalW) / 2;
    const cy = startY + rowIndex * (rowHeight + 6);

    rowKeys.forEach((k, colIndex) => {
      const cx = startX + colIndex * (keyWidth + gap) + keyWidth / 2;
      items.push({
        key: k,
        label: k,
        row: rowIndex,
        col: colIndex,
        cx,
        cy,
        width: keyWidth,
        height: rowHeight - 6,
        category: rowIndex === 0 ? 'number' : 'letter',
      });
    });
  });

  return items;
}

export const STANDARD_KEY_LAYOUT = buildStandardKeyboardLayout();

export function findKeyByName(keyName: string): VirtualKeyLayoutItem | undefined {
  return STANDARD_KEY_LAYOUT.find((k) => k.key.toUpperCase() === keyName.toUpperCase());
}

/**
 * Evaluates what a traditional fixed-grid keyboard does with a raw touch event:
 * only registers if raw (x, y) strictly lands inside a key's physical bounding box,
 * without bounce filtering or spatial offset compensation.
 */
export function evaluateTraditionalTouch(event: RawTouchEvent): {
  hitKey: string | null;
  status: 'hit' | 'miss';
} {
  for (const item of STANDARD_KEY_LAYOUT) {
    const halfW = item.width / 2;
    const halfH = item.height / 2;
    if (
      event.x >= item.cx - halfW &&
      event.x <= item.cx + halfW &&
      event.y >= item.cy - halfH &&
      event.y <= item.cy + halfH
    ) {
      return { hitKey: item.key, status: 'hit' };
    }
  }
  return { hitKey: null, status: 'miss' };
}

/**
 * SpringWing AI Touch Intent Recognition & Adaptive Compensation Engine.
 * Combines:
 * 1. Temporal bounce filtering (debounceMs)
 * 2. Minimum valid dwell filtering (minValidTouchMs)
 * 3. Spatial Gaussian probability field over virtual keys with personalized sigma
 * 4. Confidence thresholding & Top-3 candidate disambiguation
 */
export function predictTouchIntent(
  event: RawTouchEvent,
  settings: Pick<
    AccessibilitySettings,
    'minValidTouchMs' | 'longPressConfirmMs' | 'debounceMs' | 'compensationRadiusPx' | 'candidateCount' | 'aiAdaptationEnabled' | 'compensationPaused'
  >,
  lastAcceptedKey: string | null,
  modelVariant: 'personalized_mlp_sim' | 'random_forest_sim' | 'bayesian_spatial_sim' = 'personalized_mlp_sim'
): TouchIntentResult {
  const traditional = evaluateTraditionalTouch(event);
  const nearestDistances = STANDARD_KEY_LAYOUT.map((item) => {
    const dx = event.x - item.cx;
    const dy = event.y - item.cy;
    const distancePx = Math.sqrt(dx * dx + dy * dy);
    return { item, distancePx };
  }).sort((a, b) => a.distancePx - b.distancePx);

  const closest = nearestDistances[0];
  const rawKey = traditional.hitKey;

  // If AI compensation is disabled or paused, degrade gracefully to basic nearest/hit input
  if (!settings.aiAdaptationEnabled || settings.compensationPaused) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: rawKey,
      compensatedPos: rawKey ? { x: closest.item.cx, y: closest.item.cy } : null,
      classification: rawKey ? 'valid' : 'short_accidental_tap',
      confidence: rawKey ? 0.99 : 0,
      candidates: rawKey
        ? [{ key: rawKey, label: rawKey, probability: 1, distancePx: Number(closest.distancePx.toFixed(1)) }]
        : [],
      requiresUserConfirm: false,
      reason: 'AI补偿已暂停，采用标准按键边界直接输入（基础降级模式）',
      inferenceLatencyMs: 1.2,
    };
  }

  // 1. Short accidental brush check
  if (event.dwellMs < settings.minValidTouchMs) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: null,
      compensatedPos: null,
      classification: 'short_accidental_tap',
      confidence: 0.91,
      candidates: nearestDistances.slice(0, settings.candidateCount).map((d) => ({
        key: d.item.key,
        label: d.item.label,
        probability: Number((1 / (1 + d.distancePx / 30)).toFixed(2)),
        distancePx: Number(d.distancePx.toFixed(1)),
      })),
      requiresUserConfirm: false,
      reason: `触控持续时长 ${event.dwellMs}ms 低于个体有效阈值 ${settings.minValidTouchMs}ms，已过滤为轻量误擦碰`,
      inferenceLatencyMs: 4.8,
    };
  }

  // 2. Debounce / repeat tap filtering
  if (
    event.deltaFromPrevMs > 0 &&
    event.deltaFromPrevMs < settings.debounceMs &&
    lastAcceptedKey &&
    closest.item.key === lastAcceptedKey
  ) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: null,
      compensatedPos: null,
      classification: 'debounced_repeat',
      confidence: 0.95,
      candidates: [
        {
          key: closest.item.key,
          label: closest.item.label,
          probability: 0.95,
          distancePx: Number(closest.distancePx.toFixed(1)),
        },
      ],
      requiresUserConfirm: false,
      reason: `相邻同键触碰间隔 ${event.deltaFromPrevMs}ms 小于防抖阈值 ${settings.debounceMs}ms，已自动抑制重复震颤输入`,
      inferenceLatencyMs: 5.4,
    };
  }

  // 3. Spatial Gaussian Softmax Likelihood across nearby keys
  const sigmaBase = Math.max(16, settings.compensationRadiusPx * 0.72);
  const sigma =
    modelVariant === 'random_forest_sim'
      ? sigmaBase * 0.94
      : modelVariant === 'bayesian_spatial_sim'
        ? sigmaBase * 1.06
        : sigmaBase;

  const topK = nearestDistances.slice(0, Math.max(3, settings.candidateCount));
  const rawScores = topK.map(({ item, distancePx }) => {
    // Dwell stability bonus: longer controlled press boosts confidence
    const dwellFactor = Math.min(1.18, 0.85 + event.dwellMs / Math.max(200, settings.longPressConfirmMs));
    const gaussian = Math.exp(-(distancePx * distancePx) / (2 * sigma * sigma));
    return { item, distancePx, score: gaussian * dwellFactor };
  });

  const sumScore = rawScores.reduce((acc, s) => acc + s.score, 0) || 1;
  const candidates: KeyCandidate[] = rawScores
    .slice(0, settings.candidateCount)
    .map((s) => ({
      key: s.item.key,
      label: s.item.label,
      probability: Number((s.score / sumScore).toFixed(3)),
      distancePx: Number(s.distancePx.toFixed(1)),
    }));

  const topCandidate = candidates[0];
  const secondCandidate = candidates[1];
  const margin = secondCandidate ? topCandidate.probability - secondCandidate.probability : topCandidate.probability;
  const maxReach = Math.max(48, settings.compensationRadiusPx + 28);

  // Outside reachable compensation zone
  if (closest.distancePx > maxReach) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: null,
      compensatedPos: null,
      classification: 'low_confidence_candidates',
      confidence: topCandidate.probability,
      candidates,
      requiresUserConfirm: true,
      reason: `触控点偏离最近按键中心 ${closest.distancePx.toFixed(1)}px，超出直接补偿半径，触发候选确认`,
      inferenceLatencyMs: 8.6,
    };
  }

  // Long press explicitly confirmed
  if (event.dwellMs >= settings.longPressConfirmMs && topCandidate.distancePx <= 38) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: topCandidate.key,
      compensatedPos: { x: closest.item.cx, y: closest.item.cy },
      classification: 'long_press_confirmed',
      confidence: Math.min(0.99, Number((topCandidate.probability + 0.12).toFixed(3))),
      candidates,
      requiresUserConfirm: false,
      reason: `按压持续 ${event.dwellMs}ms 达到长按确认标准，稳健输出 [${topCandidate.key}]`,
      inferenceLatencyMs: 6.2,
    };
  }

  // Ambiguous boundary between two adjacent keys -> show candidates for user confirmation
  if (margin < 0.16 || topCandidate.probability < 0.5) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: null,
      compensatedPos: { x: closest.item.cx, y: closest.item.cy },
      classification: 'low_confidence_candidates',
      confidence: topCandidate.probability,
      candidates,
      requiresUserConfirm: true,
      reason: `按键边界置信度差异较小（${topCandidate.key} ${(topCandidate.probability * 100).toFixed(0)}% vs ${secondCandidate?.key ?? '-'} ${((secondCandidate?.probability ?? 0) * 100).toFixed(0)}%），请求用户自主确认`,
      inferenceLatencyMs: 9.4,
    };
  }

  // Offset compensated (missed raw physical box or drifted near border, AI recovers intended key)
  if (!rawKey || rawKey !== topCandidate.key || closest.distancePx > 14) {
    return {
      eventId: event.id,
      rawX: event.x,
      rawY: event.y,
      nearestRawKey: rawKey,
      compensatedKey: topCandidate.key,
      compensatedPos: { x: closest.item.cx, y: closest.item.cy },
      classification: 'offset_compensated',
      confidence: topCandidate.probability,
      candidates,
      requiresUserConfirm: false,
      reason: `检测到 ${closest.distancePx.toFixed(1)}px 位置偏移，AI空间意图模型补偿映射至 [${topCandidate.key}]`,
      inferenceLatencyMs: 7.9,
    };
  }

  return {
    eventId: event.id,
    rawX: event.x,
    rawY: event.y,
    nearestRawKey: rawKey,
    compensatedKey: topCandidate.key,
    compensatedPos: { x: closest.item.cx, y: closest.item.cy },
    classification: 'valid',
    confidence: topCandidate.probability,
    candidates,
    requiresUserConfirm: false,
    reason: `落点位于 [${topCandidate.key}] 核心识别区，稳定输入`,
    inferenceLatencyMs: 5.1,
  };
}

export interface ComparisonSummary {
  rawEventCount: number;
  traditionalOutput: string;
  traditionalMisTouchCount: number;
  aiOutput: string;
  aiFilteredCount: number;
  aiCompensatedCount: number;
  aiConfirmNeededCount: number;
  traditionalValidRate: number;
  aiValidRate: number;
  avgLatencyMs: number;
}

export function runBatchComparison(
  events: RawTouchEvent[],
  settings: Pick<
    AccessibilitySettings,
    'minValidTouchMs' | 'longPressConfirmMs' | 'debounceMs' | 'compensationRadiusPx' | 'candidateCount' | 'aiAdaptationEnabled' | 'compensationPaused'
  >
): {
  summary: ComparisonSummary;
  steps: Array<{
    event: RawTouchEvent;
    traditionalKey: string | null;
    aiResult: TouchIntentResult;
  }>;
} {
  let traditionalOutput = '';
  let traditionalMisTouchCount = 0;
  let aiOutput = '';
  let aiFilteredCount = 0;
  let aiCompensatedCount = 0;
  let aiConfirmNeededCount = 0;
  let lastAccepted: string | null = null;
  let totalLatency = 0;

  const steps = events.map((event) => {
    const trad = evaluateTraditionalTouch(event);
    if (trad.hitKey) {
      traditionalOutput += trad.hitKey;
      if (event.targetExpected && trad.hitKey !== event.targetExpected) {
        traditionalMisTouchCount += 1;
      }
    } else {
      traditionalMisTouchCount += 1;
    }

    const aiResult = predictTouchIntent(event, settings, lastAccepted);
    totalLatency += aiResult.inferenceLatencyMs;

    if (aiResult.classification === 'debounced_repeat' || aiResult.classification === 'short_accidental_tap') {
      aiFilteredCount += 1;
    } else if (aiResult.classification === 'offset_compensated') {
      aiCompensatedCount += 1;
      if (aiResult.compensatedKey) {
        aiOutput += aiResult.compensatedKey;
        lastAccepted = aiResult.compensatedKey;
      }
    } else if (aiResult.classification === 'low_confidence_candidates') {
      aiConfirmNeededCount += 1;
      const best = aiResult.candidates[0]?.key;
      if (best) {
        aiOutput += `[${best}?]`;
      }
    } else if (aiResult.compensatedKey) {
      aiOutput += aiResult.compensatedKey;
      lastAccepted = aiResult.compensatedKey;
    }

    return {
      event,
      traditionalKey: trad.hitKey,
      aiResult,
    };
  });

  const expectedCount = events.filter((e) => Boolean(e.targetExpected)).length || events.length || 1;
  const tradMatches = steps.filter(
    (s) => s.traditionalKey && (!s.event.targetExpected || s.traditionalKey === s.event.targetExpected)
  ).length;
  const aiMatches = steps.filter((s) => {
    if (s.aiResult.classification === 'debounced_repeat' || s.aiResult.classification === 'short_accidental_tap') {
      return !s.event.targetExpected;
    }
    const chosen = s.aiResult.compensatedKey ?? s.aiResult.candidates[0]?.key;
    return chosen && (!s.event.targetExpected || chosen === s.event.targetExpected);
  }).length;

  return {
    steps,
    summary: {
      rawEventCount: events.length,
      traditionalOutput: traditionalOutput || '（无输出）',
      traditionalMisTouchCount,
      aiOutput: aiOutput || '（无输出）',
      aiFilteredCount,
      aiCompensatedCount,
      aiConfirmNeededCount,
      traditionalValidRate: Number(((tradMatches / Math.max(1, events.length)) * 100).toFixed(1)),
      aiValidRate: Number((Math.min(100, (aiMatches / Math.max(1, expectedCount)) * 100)).toFixed(1)),
      avgLatencyMs: Number((totalLatency / Math.max(1, events.length)).toFixed(2)),
    },
  };
}
