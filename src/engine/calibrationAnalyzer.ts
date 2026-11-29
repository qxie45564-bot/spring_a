import { CalibrationRecommendation, CalibrationTargetRecord, InputMode } from '../types/platform';

export function analyzeCalibrationData(
  selectedModes: InputMode[],
  targetRecords: CalibrationTargetRecord[],
  pressDurationsMs: number[],
  tapIntervalsMs: number[]
): CalibrationRecommendation {
  const offsets = targetRecords.map((r) => r.offsetPx);
  const meanOffsetPx = offsets.length
    ? Number((offsets.reduce((a, b) => a + b, 0) / offsets.length).toFixed(1))
    : 14.5;
  const maxOffsetPx = offsets.length ? Number(Math.max(...offsets).toFixed(1)) : 28.0;

  const allDwells = [
    ...targetRecords.map((r) => r.dwellMs),
    ...pressDurationsMs,
  ].filter((d) => d > 0);
  const meanDwellMs = allDwells.length
    ? Math.round(allDwells.reduce((a, b) => a + b, 0) / allDwells.length)
    : 185;

  const shortIntervals = tapIntervalsMs.filter((ms) => ms > 0 && ms < 340);
  const repeatTapRate = tapIntervalsMs.length
    ? Number((shortIntervals.length / tapIntervalsMs.length).toFixed(2))
    : 0.12;

  // Derive individualized accessible parameters strictly from motor interaction metrics
  const recommendedKeySizePx = meanOffsetPx > 22 ? 84 : meanOffsetPx > 14 ? 74 : 64;
  const recommendedKeyGapPx = meanOffsetPx > 20 ? 18 : 14;
  const recommendedMinTouchMs = Math.max(60, Math.min(240, Math.round(meanDwellMs * 0.42)));
  const recommendedLongPressMs = Math.max(480, Math.min(1100, Math.round(meanDwellMs * 2.4)));
  const recommendedDebounceMs = shortIntervals.length > 0
    ? Math.min(480, Math.max(220, Math.round(Math.max(...shortIntervals) + 70)))
    : 240;
  const recommendedCompensationRadiusPx = Math.min(44, Math.max(18, Math.round(meanOffsetPx * 1.45)));

  let recommendedInputMode: InputMode = selectedModes[0] ?? 'adaptive_touch';
  if (selectedModes.includes('adaptive_touch') && selectedModes.includes('voice')) {
    recommendedInputMode = 'multimodal';
  }

  const candidateStrategy =
    meanOffsetPx > 18
      ? '低置信度展示3个大尺寸候选键并支持单键撤销'
      : '高置信度直接补偿 + 边界2键候选确认';

  return {
    recommendedKeySizePx,
    recommendedKeyGapPx,
    recommendedMinTouchMs,
    recommendedLongPressMs,
    recommendedDebounceMs,
    recommendedCompensationRadiusPx,
    recommendedInputMode,
    candidateStrategy,
    summary: {
      meanOffsetPx,
      maxOffsetPx,
      meanDwellMs,
      repeatTapRate,
      sampleCount: targetRecords.length + pressDurationsMs.length,
    },
  };
}
