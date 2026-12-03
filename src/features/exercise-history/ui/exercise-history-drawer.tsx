import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { XIcon } from '@phosphor-icons/react';
import { Button, Drawer, Empty, Skeleton, Typography } from 'antd';
import { lazy, Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { toHistoryDays } from '../lib/history-days';
import {
  calculateSessionTrend,
  DEFAULT_DYNAMICS_CONFIG,
  resolveDynamicsDays,
} from '../lib/history-dynamics';
import type { HistoryMetric } from '../lib/history-metrics';
import { filterEntriesByPeriod, type HistoryPeriod } from '../lib/history-period';
import { summarizeHistory } from '../lib/history-summary';
import { useExerciseHistory } from '../lib/use-exercise-history';
import { useHistoryView, type HistoryViewMode } from '../lib/use-history-view';
import { ExerciseHistoryList } from './exercise-history-list';
import { ExerciseHistorySummary } from './exercise-history-summary';
import { ExerciseHistoryToolbar } from './exercise-history-toolbar';

const ExerciseHistoryChart = lazy(() =>
  import('./exercise-history-chart').then((module) => ({
    default: module.ExerciseHistoryChart,
  })),
);

export type ExerciseHistoryDrawerProps = {
  open: boolean;
  exerciseId: number;
  gymerId: number;
  onClose: () => void;
};

type ContentProps = {
  exerciseId: number;
  gymerId: number;
  enabled: boolean;
  mode: HistoryViewMode;
  metric: HistoryMetric;
  onMetricChange: (metric: HistoryMetric) => void;
  period: HistoryPeriod;
};

const Content = ({
  exerciseId,
  gymerId,
  enabled,
  mode,
  metric,
  onMetricChange,
  period,
}: ContentProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const { entries, loading, error, retry } = useExerciseHistory(
    exerciseId,
    gymerId,
    enabled,
  );

  const filtered = useMemo(
    () => filterEntriesByPeriod(entries, period),
    [entries, period],
  );

  const days = useMemo(() => toHistoryDays(filtered), [filtered]);

  // The list compares every session to the previous visible one. The summary
  // trend is calculated separately and may use the full history.
  const allDays = useMemo(() => toHistoryDays(entries), [entries]);
  const trend = useMemo(
    () =>
      calculateSessionTrend(
        resolveDynamicsDays(DEFAULT_DYNAMICS_CONFIG.scope, {
          all: allDays,
          period: days,
        }),
      ),
    [allDays, days],
  );

  const summary = useMemo(
    () => summarizeHistory(filtered, trend),
    [filtered, trend],
  );

  if (loading) {
    return (
      <Flex flex={1} style={{ minHeight: 0, overflow: 'hidden' }}>
        <Skeleton active title paragraph={{ rows: 6 }} />
      </Flex>
    );
  }

  if (error) {
    return (
      <Flex flex={1} align="center" justify="center" style={{ minHeight: 0 }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={t('exercise.history.error')}
        >
          <Button type="primary" onClick={retry}>
            {t('exercise.history.retry')}
          </Button>
        </Empty>
      </Flex>
    );
  }

  if (!days.length) {
    return (
      <Flex flex={1} align="center" justify="center" style={{ minHeight: 0 }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={t('exercise.history.empty')}
        />
      </Flex>
    );
  }

  return (
    <Flex
      vertical
      flex={1}
      style={{ minHeight: 0, gap: token.paddingSM }}
    >
      <ExerciseHistorySummary summary={summary} />

      {mode === 'chart' ? (
        <Suspense
          fallback={
            <Skeleton active title paragraph={{ rows: 6 }} />
          }
        >
          <ExerciseHistoryChart
            days={days}
            metric={metric}
            onMetricChange={onMetricChange}
          />
        </Suspense>
      ) : (
        <ExerciseHistoryList days={days} />
      )}
    </Flex>
  );
};

export const ExerciseHistoryDrawer = ({
  open,
  exerciseId,
  gymerId,
  onClose,
}: ExerciseHistoryDrawerProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const { mode, setMode, metric, setMetric, period, setPeriod } =
    useHistoryView();

  return (
    <Drawer
      destroyOnHidden
      placement="bottom"
      height="85%"
      open={open}
      closable={false}
      onClose={onClose}
      styles={{
        header: { padding: 0 },
        body: {
          padding: token.paddingSM,
          paddingTop: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
      title={
        <Flex
          vertical={false}
          align="center"
          justify="space-between"
          style={{ textAlign: 'center' }}
          py={token.padding}
          px={token.paddingSM}
        >
          <span style={{ width: 40 }} />

          <Flex vertical align="center" flex={1} style={{ minWidth: 0 }}>
            <Typography.Title
              level={5}
              ellipsis
              style={{ margin: 0, maxWidth: '100%' }}
            >
              {t('exercise.history.title')}
            </Typography.Title>
          </Flex>

          <Button
            type="text"
            icon={<XIcon />}
            aria-label={t('common.close')}
            onClick={onClose}
          />
        </Flex>
      }
    >
      <Flex vertical flex={1} style={{ minHeight: 0, gap: token.paddingSM }}>
        <ExerciseHistoryToolbar
          mode={mode}
          onModeChange={setMode}
          period={period}
          onPeriodChange={setPeriod}
        />

        <Content
          exerciseId={exerciseId}
          gymerId={gymerId}
          enabled={open}
          mode={mode}
          metric={metric}
          onMetricChange={setMetric}
          period={period}
        />
      </Flex>
    </Drawer>
  );
};
