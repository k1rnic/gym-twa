import { describe, expect, test } from 'bun:test';

import {
  calculateSessionDeltas,
  calculateSessionTrend,
  DEFAULT_DYNAMICS_CONFIG,
  resolveDynamicsDays,
  type DynamicsDay,
} from './history-dynamics';
import { parseHistoryDate } from './to-history-entries';

const day = (key: string, e1rm: number | null): DynamicsDay => ({
  key,
  date: parseHistoryDate(key),
  e1rm,
});

const dated = (...values: (number | null)[]): DynamicsDay[] =>
  values.map((value, index) =>
    day(`2026-03-${String(values.length - index).padStart(2, '0')}`, value),
  );

describe('calculateSessionDeltas', () => {
  test('subtracts the previous session', () => {
    const deltas = calculateSessionDeltas(dated(120, 118, 116));

    expect(deltas.get('2026-03-03')).toBe(2);
    expect(deltas.get('2026-03-02')).toBe(2);
    expect(deltas.get('2026-03-01')).toBeNull();
  });

  test('has no delta without a known e1RM', () => {
    const deltas = calculateSessionDeltas(dated(120, null));

    expect(deltas.get('2026-03-02')).toBeNull();
  });

  test('keeps entries without a date in the chain', () => {
    const deltas = calculateSessionDeltas([
      day('2026-03-02', 120),
      { key: 'unknown', date: null, e1rm: 110 },
    ]);

    expect(deltas.get('2026-03-02')).toBe(10);
  });
});

describe('calculateSessionTrend', () => {
  test('compares the average of three sessions with the previous three', () => {
    const trend = calculateSessionTrend(dated(120, 118, 116, 110, 108, 106));

    expect(trend.get('2026-03-06')).toBeCloseTo(10, 5);
  });

  test('gives every session its own rolling window', () => {
    const trend = calculateSessionTrend(dated(120, 100, 80, 70, 60, 50, 40));

    // (120 + 100 + 80) / 3 = 100 against (70 + 60 + 50) / 3 = 60.
    expect(trend.get('2026-03-07')).toBeCloseTo(40, 5);
    // (100 + 80 + 70) / 3 = 83.33 against (60 + 50 + 40) / 3 = 50.
    expect(trend.get('2026-03-06')).toBeCloseTo(33.33, 2);
  });

  test('has no trend until both windows are full', () => {
    const trend = calculateSessionTrend(dated(120, 100, 80));

    expect([...trend.values()]).toEqual([null, null, null]);
  });

  test('has no trend when a session in the window has no e1RM', () => {
    const trend = calculateSessionTrend(dated(120, 100, null, 70, 60, 50));

    expect(trend.get('2026-03-06')).toBeNull();
  });

  test('skips entries without a known date', () => {
    const trend = calculateSessionTrend([
      day('2026-03-06', 120),
      day('2026-03-05', 110),
      day('2026-03-04', 100),
      { key: 'unknown', date: null, e1rm: 999 },
      day('2026-03-03', 90),
      day('2026-03-02', 80),
      day('2026-03-01', 70),
    ]);

    expect(trend.get('2026-03-06')).toBeCloseTo(30, 5);
    expect(trend.has('unknown')).toBe(false);
  });

  test('supports a different window size', () => {
    const trend = calculateSessionTrend(dated(120, 110, 100, 90), {
      ...DEFAULT_DYNAMICS_CONFIG,
      windowSize: 2,
    });

    // (120 + 110) / 2 = 115 against (100 + 90) / 2 = 95.
    expect(trend.get('2026-03-04')).toBeCloseTo(20, 5);
  });
});

describe('resolveDynamicsDays', () => {
  test('uses the full history for the all scope', () => {
    const all = [day('2026-03-01', 100)];
    const period = [day('2026-03-02', 100)];

    expect(resolveDynamicsDays('all', { all, period })).toBe(all);
  });

  test('uses the visible period for the period scope', () => {
    const all = [day('2026-03-01', 100)];
    const period = [day('2026-03-02', 100)];

    expect(resolveDynamicsDays('period', { all, period })).toBe(period);
  });
});
