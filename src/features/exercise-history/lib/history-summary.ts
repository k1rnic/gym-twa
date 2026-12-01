import {
  calculateSessionTrend,
  type SessionDynamics,
} from './history-dynamics';
import { toHistoryDays, type HistoryDay } from './history-days';
import type { ExerciseHistoryEntry } from './to-history-entries';

export type HistorySummary = {
  /** Amount of sessions with a known date. */
  sessionsCount: number;
  /** All time best weight and its reps. */
  bestWeight: number | null;
  bestReps: number | null;
  bestE1rm: number | null;
  /** Best volume of a single session. */
  bestVolume: number | null;
  /** Rolling trend of the latest session, from the dynamics strategy. */
  trend: number | null;
};

const EMPTY_SUMMARY: HistorySummary = {
  sessionsCount: 0,
  bestWeight: null,
  bestReps: null,
  bestE1rm: null,
  bestVolume: null,
  trend: null,
};

const findBestBy = (
  days: HistoryDay[],
  field: 'topWeight' | 'e1rm' | 'volume',
): HistoryDay | null =>
  days.reduce<HistoryDay | null>((best, day) => {
    const value = day[field];

    if (value === null) {
      return best;
    }

    if (!best || best[field] === null || value > best[field]) {
      return day;
    }

    return best;
  }, null);

export const summarizeHistory = (
  entries: ExerciseHistoryEntry[],
  trend?: SessionDynamics,
): HistorySummary => {
  const days = toHistoryDays(entries).filter((day) => day.date !== null);

  if (!days.length) {
    return EMPTY_SUMMARY;
  }

  const last = days[0];
  const bestByWeight = findBestBy(days, 'topWeight');
  const bestByE1rm = findBestBy(days, 'e1rm');
  const bestByVolume = findBestBy(days, 'volume');
  const resolvedTrend = trend ?? calculateSessionTrend(days);

  return {
    sessionsCount: days.length,
    bestWeight: bestByWeight?.topWeight ?? null,
    bestReps: bestByWeight?.topReps ?? null,
    bestE1rm: bestByE1rm?.e1rm ?? null,
    bestVolume: bestByVolume?.volume ?? null,
    trend: resolvedTrend.get(last.key) ?? null,
  };
};
