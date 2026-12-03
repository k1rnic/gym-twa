import type { ExerciseSetHistoryItem } from '@/shared/api';
import { describe, expect, test } from 'bun:test';

import { calculateSessionTrend } from './history-dynamics';
import { toHistoryDays } from './history-days';
import { filterEntriesByPeriod } from './history-period';
import { summarizeHistory } from './history-summary';
import { toHistoryEntries } from './to-history-entries';

const set = (
  weight: ExerciseSetHistoryItem['weight'],
  reps: ExerciseSetHistoryItem['reps'],
): ExerciseSetHistoryItem => ({ weight, reps });

const summary = (history: Record<string, ExerciseSetHistoryItem[]>) =>
  summarizeHistory(toHistoryEntries(history));

describe('summarizeHistory', () => {
  test('counts the sessions', () => {
    const result = summary({
      '2026-03-01': [set(85, 5)],
      '2026-02-01': [set(80, 5)],
    });

    expect(result.sessionsCount).toBe(2);
  });

  test('finds the all time best weight with its reps', () => {
    const result = summary({
      '2026-03-01': [set(85, 5)],
      '2026-02-01': [set(90, 3)],
    });

    expect(result.bestWeight).toBe(90);
    expect(result.bestReps).toBe(3);
  });

  test('computes the e1RM trend over three sessions against the previous three', () => {
    const result = summary({
      '2026-03-06': [set(90, 5)],
      '2026-03-05': [set(84, 5)],
      '2026-03-04': [set(78, 5)],
      '2026-03-03': [set(72, 5)],
      '2026-03-02': [set(66, 5)],
      '2026-03-01': [set(60, 5)],
    });

    expect(result.trend).toBeCloseTo(21, 5);
  });

  test('has no trend for a single session', () => {
    const result = summary({
      '2026-03-01': [set(85, 5)],
    });

    expect(result.trend).toBeNull();
  });

  test('keeps the trend from the full history when the period is filtered', () => {
    const entries = toHistoryEntries({
      '2026-03-06': [set(90, 5)],
      '2026-02-06': [set(84, 5)],
      '2026-01-06': [set(78, 5)],
      '2025-12-06': [set(72, 5)],
      '2025-11-06': [set(66, 5)],
      '2025-10-06': [set(60, 5)],
    });
    const filtered = filterEntriesByPeriod(
      entries,
      'm3',
      new Date('2026-03-10'),
    );
    const fullHistoryTrend = calculateSessionTrend(toHistoryDays(entries));

    expect(summarizeHistory(filtered, fullHistoryTrend).trend).toBeCloseTo(
      21,
      5,
    );
    // Only three visible sessions would not be enough for a 3x3 trend.
    expect(summarizeHistory(filtered).trend).toBeNull();
  });

  test('finds the best volume of a single session', () => {
    const result = summary({
      '2026-03-01': [set(85, 5)],
      '2026-02-01': [set(80, 10)],
    });

    expect(result.bestVolume).toBe(800);
  });

  test('finds the best estimated one rep max', () => {
    const result = summary({
      '2026-03-01': [set(80, 3)],
      '2026-02-01': [set(70, 10)],
    });

    expect(result.bestE1rm).toBeCloseTo(93.33, 2);
  });

  test('ignores the sessions without a known date', () => {
    const result = summary({
      unknown: [set(90, 5)],
      '2026-03-01': [set(85, 5)],
    });

    expect(result.sessionsCount).toBe(1);
    expect(result.bestWeight).toBe(85);
  });

  test('returns an empty summary for an empty history', () => {
    const result = summarizeHistory([]);

    expect(result.sessionsCount).toBe(0);
    expect(result.trend).toBeNull();
  });
});
