import type { TFunction } from 'i18next';

import type { HistoryDay } from './history-days';

export type HistoryMetric = 'weight' | 'e1rm' | 'volume';

export const HISTORY_METRICS: readonly HistoryMetric[] = [
  'weight',
  'e1rm',
  'volume',
];

export const HISTORY_METRIC_LABEL_KEYS: Record<HistoryMetric, string> = {
  weight: 'exercise.history.metric.weight',
  e1rm: 'exercise.history.metric.e1rm',
  volume: 'exercise.history.metric.volume',
};

export const getMetricValue = (
  day: HistoryDay,
  metric: HistoryMetric,
): number | null => {
  if (metric === 'weight') {
    return day.topWeight;
  }

  if (metric === 'e1rm') {
    return day.e1rm;
  }

  return day.volume;
};

export const formatMetricNumber = (value: number): string => {
  const rounded = Math.round(value * 10) / 10;

  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
};

export const formatMetricValue = (
  value: number | null,
  metric: HistoryMetric,
  t: TFunction,
): string => {
  if (value === null) {
    return '—';
  }

  if (metric === 'volume') {
    return `${formatMetricNumber(value)} ${t('exercise.history.units.volume')}`;
  }

  return `${formatMetricNumber(value)} ${t('exercise.units.kg')}`;
};
