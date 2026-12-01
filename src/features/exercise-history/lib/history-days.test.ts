import type { ExerciseSetHistoryItem } from '@/shared/api';
import { describe, expect, test } from 'bun:test';

import { toHistoryDays } from './history-days';
import { filterEntriesByPeriod } from './history-period';
import { toHistoryEntries } from './to-history-entries';

const set = (
  weight: ExerciseSetHistoryItem['weight'],
  reps: ExerciseSetHistoryItem['reps'],
): ExerciseSetHistoryItem => ({ weight, reps });

const days = (history: Record<string, ExerciseSetHistoryItem[]>) =>
  toHistoryDays(toHistoryEntries(history));

describe('toHistoryDays', () => {
  test('picks the heaviest set of the day', () => {
    const [day] = days({
      '2026-03-01': [set(60, 10), set(80, 8), set(75, 5)],
    });

    expect(day.topWeight).toBe(80);
    expect(day.topReps).toBe(8);
    expect(day.bestSetIndex).toBe(1);
  });

  test('breaks a weight tie by reps', () => {
    const [day] = days({
      '2026-03-01': [set(80, 5), set(80, 12)],
    });

    expect(day.topWeight).toBe(80);
    expect(day.topReps).toBe(12);
    expect(day.bestSetIndex).toBe(1);
  });

  test('keeps a numeric weight with unknown reps as the top set', () => {
    const [day] = days({
      '2026-03-01': [set(80, null), set(70, 10)],
    });

    expect(day.topWeight).toBe(80);
    expect(day.topReps).toBeNull();
    expect(day.bestSetIndex).toBe(0);
    expect(day.hasUnknownReps).toBe(true);
  });

  test('excludes max sets from the metrics but flags them', () => {
    const [day] = days({
      '2026-03-01': [set('max', 3), set(70, 10)],
    });

    expect(day.isMaxSet).toBe(true);
    expect(day.topWeight).toBe(70);
    expect(day.volume).toBe(700);
  });

  test('sums the volume of the numeric sets only', () => {
    const [day] = days({
      '2026-03-01': [set(80, 10), set(50, 4), set('max', 2), set(60, null)],
    });

    expect(day.volume).toBe(1000);
  });

  test('keeps the best estimated one rep max of the day', () => {
    const [day] = days({
      '2026-03-01': [set(80, 3), set(70, 10)],
    });

    // 70 x 10 gives a higher estimate than the heavier 80 x 3 set
    expect(day.topWeight).toBe(80);
    expect(day.e1rm).toBeCloseTo(93.33, 2);
  });

  test('has no estimated one rep max without reps', () => {
    const [day] = days({
      '2026-03-01': [set(80, null)],
    });

    expect(day.e1rm).toBeNull();
    expect(day.volume).toBeNull();
  });

  test('computes the e1RM delta against the previous session', () => {
    const [newest, previous] = days({
      '2026-03-01': [set(85, 5)],
      '2026-02-01': [set(80, 5)],
    });

    expect(newest.delta).toBeCloseTo(5.83, 2);
    expect(previous.delta).toBeNull();
  });

  test('has no delta when the previous session has no e1RM', () => {
    const [newest] = days({
      '2026-03-01': [set(85, 5)],
      '2026-02-01': [set('max', 5)],
    });

    expect(newest.delta).toBeNull();
  });

  test('lets more reps outweigh a lower weight', () => {
    const [newest] = days({
      '2026-03-01': [set(90, 10)],
      '2026-02-01': [set(100, 1)],
    });

    expect(newest.delta).toBeCloseTo(16.67, 2);
  });

  test('marks the session with the all time best weight as a record', () => {
    const [newest, previous] = days({
      '2026-03-01': [set(80, 5)],
      '2026-02-01': [set(90, 5)],
    });

    expect(newest.isRecord).toBe(false);
    expect(previous.isRecord).toBe(true);
  });

  test('awards a tied record to the oldest session that set it', () => {
    const [newest, older] = days({
      '2026-03-01': [set(80, 5)],
      '2026-02-01': [set(80, 5)],
    });

    expect(newest.isRecord).toBe(false);
    expect(older.isRecord).toBe(true);
    expect(newest.isE1rmRecord).toBe(false);
    expect(older.isE1rmRecord).toBe(true);
    expect(newest.isVolumeRecord).toBe(false);
    expect(older.isVolumeRecord).toBe(true);
  });

  test('does not award records to entries without a date', () => {
    const [dated, undated] = days({
      '2026-03-01': [set(80, 5)],
      unknown: [set(100, 5)],
    });

    expect(dated.isRecord).toBe(true);
    expect(undated.isRecord).toBe(false);
  });

  test('recalculates records for the selected period', () => {
    const entries = toHistoryEntries({
      '2026-03-01': [set(80, 5)],
      '2025-03-01': [set(120, 5)],
    });

    const [record] = toHistoryDays(
      filterEntriesByPeriod(entries, 'm3', new Date('2026-03-05')),
    );

    expect(record.topWeight).toBe(80);
    expect(record.isRecord).toBe(true);
  });

  test('keeps the entries order from the newest session to the oldest one', () => {
    const result = days({
      '2026-01-01': [set(10, 5)],
      '2026-03-01': [set(20, 3)],
      '2026-02-01': [set(30, 4)],
    });

    expect(result.map((day) => day.key)).toEqual([
      '2026-03-01',
      '2026-02-01',
      '2026-01-01',
    ]);
  });
});
