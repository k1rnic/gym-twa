import { useLocalStorage } from '@/shared/lib/hooks';

import type { HistoryMetric } from './history-metrics';
import type { HistoryPeriod } from './history-period';

export type HistoryViewMode = 'list' | 'chart';

export const HISTORY_VIEW_MODES: readonly HistoryViewMode[] = ['list', 'chart'];

const MODE_KEY = 'exercise-history/mode';
const METRIC_KEY = 'exercise-history/metric';
const PERIOD_KEY = 'exercise-history/period';

export const useHistoryView = () => {
  const [mode, setMode] = useLocalStorage<HistoryViewMode>(MODE_KEY, 'list');
  const [metric, setMetric] = useLocalStorage<HistoryMetric>(
    METRIC_KEY,
    'weight',
  );
  const [period, setPeriod] = useLocalStorage<HistoryPeriod>(PERIOD_KEY, 'all');

  return { mode, setMode, metric, setMetric, period, setPeriod };
};
