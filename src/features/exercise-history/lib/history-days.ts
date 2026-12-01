import type { ExerciseSetHistoryItem } from '@/shared/api';

import {
  calculateSessionDeltas,
  type SessionDynamics,
} from './history-dynamics';
import type { ExerciseHistoryEntry } from './to-history-entries';

export type HistoryDay = {
  key: string;
  date: Date | null;
  sets: ExerciseSetHistoryItem[];
  setsCount: number;
  /** Heaviest numeric weight of the day. */
  topWeight: number | null;
  /** Reps of the heaviest set of the day. */
  topReps: number | null;
  /** Best estimated one rep max of the day (Epley). */
  e1rm: number | null;
  /** Sum of weight * reps of the day. */
  volume: number | null;
  /** The day contains a set worked to the maximum. */
  isMaxSet: boolean;
  /** The day contains a set with an unknown reps count. */
  hasUnknownReps: boolean;
  /** Index of the heaviest set within the day. */
  bestSetIndex: number | null;
  /** Change against the previous session. The formula lives in history-dynamics.ts. */
  delta: number | null;
  /** The day holds the best weight of the current period. */
  isRecord: boolean;
  /** The day holds the best estimated one rep max of the current period. */
  isE1rmRecord: boolean;
  /** The day holds the best volume of the current period. */
  isVolumeRecord: boolean;
};

const epleyE1rm = (weight: number, reps: number) => weight * (1 + reps / 30);

type DayStats = Omit<
  HistoryDay,
  | 'key'
  | 'date'
  | 'sets'
  | 'setsCount'
  | 'delta'
  | 'isRecord'
  | 'isE1rmRecord'
  | 'isVolumeRecord'
>;

const aggregateSets = (sets: ExerciseSetHistoryItem[]): DayStats => {
  let topWeight: number | null = null;
  let topReps: number | null = null;
  let bestSetIndex: number | null = null;
  let e1rm: number | null = null;
  let volume: number | null = null;
  let isMaxSet = false;
  let hasUnknownReps = false;

  sets.forEach((set, index) => {
    if (set.weight === 'max') {
      isMaxSet = true;

      return;
    }

    if (set.reps === null) {
      hasUnknownReps = true;
    }

    const reps = set.reps ?? -1;
    const currentReps = topReps ?? -1;
    const isHeavier =
      topWeight === null ||
      set.weight > topWeight ||
      (set.weight === topWeight && reps > currentReps);

    if (isHeavier) {
      topWeight = set.weight;
      topReps = set.reps;
      bestSetIndex = index;
    }

    if (set.reps !== null) {
      const setE1rm = epleyE1rm(set.weight, set.reps);

      if (e1rm === null || setE1rm > e1rm) {
        e1rm = setE1rm;
      }

      volume = (volume ?? 0) + set.weight * set.reps;
    }
  });

  return {
    topWeight,
    topReps,
    e1rm,
    volume,
    isMaxSet,
    hasUnknownReps,
    bestSetIndex,
  };
};

/**
 * Aggregates history entries into per session view models.
 * The order follows the entries: from the newest session to the oldest one.
 */
export const toHistoryDays = (
  entries: ExerciseHistoryEntry[],
  deltas?: SessionDynamics,
): HistoryDay[] => {
  const stats = entries.map((entry) => ({
    entry,
    ...aggregateSets(entry.sets),
  }));

  /**
   * Records are scoped to the period being displayed. Entries without a date
   * are excluded, as in the summary and the chart. Entries run from the newest
   * session to the oldest one, so on a tie the record goes to the oldest one:
   * that is where it was originally set and has not been beaten ever since.
   */
  const findRecordIndex = (
    field: 'topWeight' | 'e1rm' | 'volume',
  ): number | null => {
    let best: number | null = null;
    let recordIndex: number | null = null;

    stats.forEach((item, index) => {
      if (item.entry.date === null) return;

      const value = item[field];

      if (value === null) return;
      if (best === null || value >= best) {
        best = value;
        recordIndex = index;
      }
    });

    return recordIndex;
  };

  const weightRecordIndex = findRecordIndex('topWeight');
  const e1rmRecordIndex = findRecordIndex('e1rm');
  const volumeRecordIndex = findRecordIndex('volume');

  /**
   * By default the change is calculated over the given entries, i.e. the
   * visible period. The list keeps that behaviour: every session compares to
   * the previous one in the same list.
   */
  const resolvedDeltas =
    deltas ??
    calculateSessionDeltas(
      stats.map((item) => ({
        key: item.entry.key,
        date: item.entry.date,
        e1rm: item.e1rm,
      })),
    );

  return stats.map((item, index) => {
    return {
      key: item.entry.key,
      date: item.entry.date,
      sets: item.entry.sets,
      setsCount: item.entry.sets.length,
      topWeight: item.topWeight,
      topReps: item.topReps,
      e1rm: item.e1rm,
      volume: item.volume,
      isMaxSet: item.isMaxSet,
      hasUnknownReps: item.hasUnknownReps,
      bestSetIndex: item.bestSetIndex,
      delta: resolvedDeltas.get(item.entry.key) ?? null,
      isRecord: index === weightRecordIndex,
      isE1rmRecord: index === e1rmRecordIndex,
      isVolumeRecord: index === volumeRecordIndex,
    };
  });
};
