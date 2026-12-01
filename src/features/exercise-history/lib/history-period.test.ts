import type { ExerciseSetHistoryItem } from '@/shared/api';
import { describe, expect, test } from 'bun:test';

import { filterEntriesByPeriod } from './history-period';
import { toHistoryEntries } from './to-history-entries';

const set = (
  weight: ExerciseSetHistoryItem['weight'],
  reps: ExerciseSetHistoryItem['reps'],
): ExerciseSetHistoryItem => ({ weight, reps });

const now = new Date(2026, 10, 15);

const keys = (period: 'all' | 'm3' | 'm6' | 'y1') =>
  filterEntriesByPeriod(
    toHistoryEntries({
      '2026-10-01': [set(10, 5)],
      '2026-08-20': [set(20, 5)],
      '2026-05-20': [set(30, 5)],
      '2025-11-01': [set(40, 5)],
    }),
    period,
    now,
  ).map((entry) => entry.key);

describe('filterEntriesByPeriod', () => {
  test('keeps every entry for the whole history', () => {
    expect(keys('all')).toEqual([
      '2026-10-01',
      '2026-08-20',
      '2026-05-20',
      '2025-11-01',
    ]);
  });

  test('cuts the entries older than three months', () => {
    expect(keys('m3')).toEqual(['2026-10-01', '2026-08-20']);
  });

  test('cuts the entries older than six months', () => {
    expect(keys('m6')).toEqual(['2026-10-01', '2026-08-20', '2026-05-20']);
  });

  test('cuts the entries older than a year', () => {
    expect(keys('y1')).toEqual(['2026-10-01', '2026-08-20', '2026-05-20']);
  });

  test('keeps the entries without a known date', () => {
    const entries = toHistoryEntries({
      unknown: [set(10, 5)],
      '2020-01-01': [set(20, 5)],
    });

    expect(
      filterEntriesByPeriod(entries, 'm3', now).map((entry) => entry.key),
    ).toEqual(['unknown']);
  });
});
