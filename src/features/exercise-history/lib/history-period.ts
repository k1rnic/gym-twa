import type { ExerciseHistoryEntry } from './to-history-entries';

export type HistoryPeriod = 'all' | 'm3' | 'm6' | 'y1';

export const HISTORY_PERIODS: readonly HistoryPeriod[] = [
  'all',
  'm3',
  'm6',
  'y1',
];

export const HISTORY_PERIOD_LABEL_KEYS: Record<HistoryPeriod, string> = {
  all: 'exercise.history.period.all',
  m3: 'exercise.history.period.m3',
  m6: 'exercise.history.period.m6',
  y1: 'exercise.history.period.y1',
};

const PERIOD_MONTHS: Record<Exclude<HistoryPeriod, 'all'>, number> = {
  m3: 3,
  m6: 6,
  y1: 12,
};

/**
 * Keeps only the entries of the selected period.
 * Entries without a known date are always kept: they cannot be classified.
 */
export const filterEntriesByPeriod = (
  entries: ExerciseHistoryEntry[],
  period: HistoryPeriod,
  now: Date = new Date(),
): ExerciseHistoryEntry[] => {
  if (period === 'all') {
    return entries;
  }

  const months = PERIOD_MONTHS[period];
  const threshold = new Date(
    now.getFullYear(),
    now.getMonth() - months,
    now.getDate(),
  );

  return entries.filter(
    (entry) => entry.date === null || entry.date.getTime() >= threshold.getTime(),
  );
};
