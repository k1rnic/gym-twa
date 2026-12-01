import type { ExerciseSetHistoryItem } from '@/shared/api';
import { describe, expect, test } from 'bun:test';

import { toHistoryDays } from './history-days';
import { formatMetricNumber, getMetricValue } from './history-metrics';
import { toHistoryEntries } from './to-history-entries';

const set = (
  weight: ExerciseSetHistoryItem['weight'],
  reps: ExerciseSetHistoryItem['reps'],
): ExerciseSetHistoryItem => ({ weight, reps });

const day = (weight: number, reps: number) =>
  toHistoryDays(toHistoryEntries({ '2026-03-01': [set(weight, reps)] }))[0];

const dayWithTwoSets = toHistoryDays(
  toHistoryEntries({ '2026-03-01': [set(80, 10), set(60, 10)] }),
)[0];

describe('getMetricValue', () => {
  test('returns the top weight for the weight metric', () => {
    expect(getMetricValue(day(80, 10), 'weight')).toBe(80);
  });

  test('returns the estimated one rep max for the e1rm metric', () => {
    expect(getMetricValue(day(80, 10), 'e1rm')).toBeCloseTo(106.67, 2);
  });

  test('returns the volume for the volume metric', () => {
    expect(getMetricValue(dayWithTwoSets, 'volume')).toBe(1400);
  });
});

describe('formatMetricNumber', () => {
  test('drops the fractional part of a whole number', () => {
    expect(formatMetricNumber(80)).toBe('80');
  });

  test('keeps a single decimal', () => {
    expect(formatMetricNumber(82.5)).toBe('82.5');
  });
});
