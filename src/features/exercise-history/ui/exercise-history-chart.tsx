import { formatDate } from '@/shared/lib/date';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { Empty, Typography } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { HistoryDay } from '../lib/history-days';
import {
  formatMetricValue,
  getMetricValue,
  HISTORY_METRIC_LABEL_KEYS,
  HISTORY_METRICS,
  type HistoryMetric,
} from '../lib/history-metrics';
import { ExerciseHistorySegmented } from './exercise-history-segmented';

type ChartPoint = {
  key: string;
  label: string;
  value: number | null;
  setsCount: number;
};

export type ExerciseHistoryChartProps = {
  days: HistoryDay[];
  metric: HistoryMetric;
  onMetricChange: (metric: HistoryMetric) => void;
};

const MAX_TICKS = 5;
const MIN_CHART_HEIGHT = 180;

type ChartTooltipProps = {
  metric: HistoryMetric;
  active?: boolean;
  payload?: Array<{ payload?: ChartPoint }>;
};

const ChartTooltip = ({ metric, active, payload }: ChartTooltipProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <Flex
      vertical
      gap={2}
      p={token.paddingXS}
      style={{
        backgroundColor: token.colorBgElevated,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
      }}
    >
      <Typography.Text type="secondary" style={{ fontSize: token.fontSizeSM }}>
        {point.label}
      </Typography.Text>

      <Typography.Text strong>
        {formatMetricValue(point.value, metric, t)}
      </Typography.Text>

      <Typography.Text type="secondary" style={{ fontSize: token.fontSizeSM }}>
        {`${point.setsCount} ${t('exercise.sets', { count: point.setsCount })}`}
      </Typography.Text>
    </Flex>
  );
};

export const ExerciseHistoryChart = ({
  days,
  metric,
  onMetricChange,
}: ExerciseHistoryChartProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const points = useMemo<ChartPoint[]>(
    () =>
      days
        .filter((day) => day.date !== null)
        .reverse()
        .map((day) => ({
          key: day.key,
          label: day.date ? formatDate(day.date) ?? day.key : day.key,
          value: getMetricValue(day, metric),
          setsCount: day.sets.filter((set) => set.weight !== 'max').length,
        })),
    [days, metric],
  );

  const tickKeys = useMemo(() => {
    if (points.length <= MAX_TICKS) {
      return points.map((point) => point.key);
    }

    const lastIndex = points.length - 1;
    const step = Math.ceil(lastIndex / (MAX_TICKS - 1));

    const indices: number[] = [];

    for (let index = 0; index < lastIndex; index += step) {
      indices.push(index);
    }

    indices.push(lastIndex);

    // The label of the last point is always shown, so the tick right before it
    // is dropped when the two would overlap.
    const previous = indices[indices.length - 2];

    if (previous !== undefined && lastIndex - previous < step / 2) {
      indices.splice(indices.length - 2, 1);
    }

    return indices
      .map((index) => points[index]?.key)
      .filter((key): key is string => Boolean(key));
  }, [points]);

  const hasValues = points.some((point) => point.value !== null);

  const renderChart = () => {
    if (!points.length || !hasValues) {
      return (
        <Flex flex={1} align="center" justify="center" style={{ minHeight: 0 }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('exercise.history.chart.empty')}
          />
        </Flex>
      );
    }

    if (points.length < 2) {
      return (
        <Flex
          vertical
          flex={1}
          align="center"
          justify="center"
          gap={token.paddingXS}
          style={{ minHeight: 0 }}
        >
          <Typography.Text type="secondary">
            {t('exercise.history.chart.single')}
          </Typography.Text>

          <Typography.Text strong style={{ fontSize: token.fontSizeHeading2 }}>
            {formatMetricValue(points[0]?.value ?? null, metric, t)}
          </Typography.Text>
        </Flex>
      );
    }

    /**
     * The volume depends on the amount of the sets done that day, so it is
     * shown as bars: a line would pretend there is a trend where there is
     * only a different amount of work per session.
     */
    const isVolume = metric === 'volume';

    /**
     * Recharts paints the bar cursor with a hardcoded `#ccc` fill, which reads
     * as a white band on dark themes. The line cursor is drawn as a curve, so
     * it only needs a themed stroke.
     */
    const cursor = isVolume
      ? { fill: token.colorFillSecondary, stroke: 'none' }
      : { stroke: token.colorSplit, fill: 'none' };

    const axes = (
      <>
        <CartesianGrid
          stroke={token.colorSplit}
          strokeDasharray="3 3"
          vertical={false}
        />

        <XAxis
          dataKey="key"
          type="category"
          ticks={tickKeys}
          interval={0}
          tickLine={false}
          axisLine={{ stroke: token.colorSplit }}
          tick={{
            fontSize: 10,
            fill: token.colorTextSecondary,
            fontFamily: token.fontFamily,
          }}
          tickFormatter={(value: string) =>
            points.find((point) => point.key === value)?.label ?? ''
          }
        />

        <YAxis
          width={52}
          tickLine={false}
          axisLine={false}
          domain={['auto', 'auto']}
          tick={{
            fontSize: 10,
            fill: token.colorTextSecondary,
            fontFamily: token.fontFamily,
          }}
        />

        <Tooltip content={<ChartTooltip metric={metric} />} cursor={cursor} />
      </>
    );

    return (
      <div style={{ width: '100%', flex: 1, minHeight: MIN_CHART_HEIGHT }}>
        <ResponsiveContainer width="100%" height="100%">
          {isVolume ? (
            <BarChart
              data={points}
              margin={{ top: 8, right: 30, left: 0, bottom: 0 }}
            >
              {axes}

              <Bar
                dataKey="value"
                fill={token.colorPrimary}
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
                isAnimationActive={false}
              />
            </BarChart>
          ) : (
            <LineChart
              data={points}
              margin={{ top: 8, right: 30, left: 0, bottom: 0 }}
            >
              {axes}

              <Line
                dataKey="value"
                type="monotone"
                stroke={token.colorPrimary}
                strokeWidth={2}
                dot={{ r: 3, fill: token.colorPrimary, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <Flex vertical flex={1} style={{ minHeight: 0 }} gap={token.paddingSM}>
      <ExerciseHistorySegmented
        block
        value={metric}
        onChange={(value) => onMetricChange(value as HistoryMetric)}
        options={HISTORY_METRICS.map((value) => ({
          label: t(HISTORY_METRIC_LABEL_KEYS[value]),
          value,
        }))}
      />

      {renderChart()}
    </Flex>
  );
};
