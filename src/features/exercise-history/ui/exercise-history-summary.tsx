import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { Typography } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { formatMetricValue } from '../lib/history-metrics';
import type { HistorySummary } from '../lib/history-summary';

export type ExerciseHistorySummaryProps = {
  summary: HistorySummary;
};

type SummaryItem = {
  key: string;
  label: string;
  value: string;
  color?: string;
};

export const ExerciseHistorySummary = ({
  summary,
}: ExerciseHistorySummaryProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const items = useMemo<SummaryItem[]>(() => {
    const { trend: trendValue } = summary;

    const trend =
      trendValue === null || trendValue === 0
        ? '—'
        : `${trendValue > 0 ? '+' : ''}${formatMetricValue(trendValue, 'e1rm', t)}`;

    const trendColor =
      trendValue === null || trendValue === 0
        ? undefined
        : trendValue > 0
          ? token.colorSuccess
          : token.colorError;

    return [
      {
        key: 'total',
        label: t('exercise.history.summary.total'),
        value: `${summary.sessionsCount} ${t('exercise.history.summary.sessions', {
          count: summary.sessionsCount,
        })}`,
      },
      {
        key: 'record',
        label: t('exercise.history.summary.record'),
        value:
          summary.bestWeight === null
            ? '—'
            : formatMetricValue(summary.bestWeight, 'weight', t),
      },
      {
        key: 'trend',
        label: t('exercise.history.summary.trend'),
        value: trend,
        color: trendColor,
      },
      {
        key: 'volume',
        label: t('exercise.history.summary.volume'),
        value:
          summary.bestVolume === null
            ? '—'
            : formatMetricValue(summary.bestVolume, 'volume', t),
      },
    ];
  }, [summary, t, token]);

  return (
    <Flex
      vertical={false}
      p={token.paddingSM}
      gap={token.paddingSM}
      wrap
      style={{
        flexShrink: 0,
        backgroundColor: token.colorBgLayout,
        borderRadius: token.borderRadiusLG,
      }}
    >
      {items.map((item) => (
        <Flex
          key={item.key}
          vertical
          flex={1}
          gap={2}
          style={{ minWidth: '45%' }}
        >
          <Typography.Text type="secondary" style={{ fontSize: token.fontSizeSM }}>
            {item.label}
          </Typography.Text>

          <Typography.Text strong style={{ color: item.color }}>
            {item.value}
          </Typography.Text>
        </Flex>
      ))}
    </Flex>
  );
};
