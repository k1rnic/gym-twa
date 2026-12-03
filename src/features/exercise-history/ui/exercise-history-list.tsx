import { formatDate } from '@/shared/lib/date';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { TrendDownIcon, TrendUpIcon } from '@phosphor-icons/react';
import { Tag, Typography } from 'antd';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { formatHistorySet } from '../lib/format-history-set';
import type { HistoryDay } from '../lib/history-days';
import { formatMetricValue } from '../lib/history-metrics';

type Props = {
  days: HistoryDay[];
};

export const ExerciseHistoryList = ({ days }: Props) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  // The sticky header has to hide the content scrolling under it,
  // so it repeats the background of the drawer it lives in.
  const surface = token.colorBgLayout;

  return (
    <Flex flex={1} style={{ minHeight: 0, overflowY: 'auto' }}>
      {days.map((day) => {
        const { delta } = day;

        // "max" stays in the data, but has no agreed meaning yet: keep it
        // out of the view instead of formatting or interpreting it.
        const visibleCount = day.sets.filter(
          (set) => set.weight !== 'max',
        ).length;

        const deltaColor =
          delta === null || delta === 0
            ? undefined
            : delta > 0
              ? token.colorSuccess
              : token.colorError;

        return (
          <Fragment key={day.key}>
            <Flex
              vertical={false}
              align="center"
              justify="space-between"
              gap={token.paddingXS}
              style={{
                position: 'sticky',
                top: 0,
                zIndex: 1,
                padding: `${token.paddingXS}px 0`,
                backgroundColor: surface,
              }}
            >
              <Flex
                vertical={false}
                align="baseline"
                gap={token.paddingXS}
                style={{ minWidth: 0 }}
              >
                <Typography.Text strong>
                  {day.date ? formatDate(day.date) : day.key}
                </Typography.Text>

                {delta !== null && delta !== 0 && (
                  <Typography.Text
                    style={{ color: deltaColor, fontSize: token.fontSizeSM }}
                  >
                    {`e1RM ${delta > 0 ? '+' : ''}${formatMetricValue(delta, 'e1rm', t)}`}
                    {delta > 0 ? (
                      <TrendUpIcon
                        size={12}
                        style={{
                          marginLeft: token.paddingXS,
                          verticalAlign: 'middle',
                        }}
                      />
                    ) : (
                      <TrendDownIcon
                        size={12}
                        style={{
                          marginLeft: token.paddingXS,
                          verticalAlign: 'middle',
                        }}
                      />
                    )}
                  </Typography.Text>
                )}
              </Flex>

              <Typography.Text type="secondary" style={{ whiteSpace: 'nowrap' }}>
                {`${visibleCount} ${t('exercise.sets', {
                  count: visibleCount,
                })}`}
              </Typography.Text>

            </Flex>

            <Flex
              gap={4}
              wrap
              p={token.paddingSM}
              style={{
                flexShrink: 0,
                marginBottom: token.paddingSM,
                backgroundColor: token.colorBgLayout,
                borderRadius: token.borderRadiusLG,
              }}
            >
              {day.sets
                .filter((set) => set.weight !== 'max')
                .map((set, visibleIndex) => (
                  <Flex
                    key={`${day.key}-${visibleIndex}`}
                    vertical={false}
                    align="baseline"
                    gap={token.paddingXS}
                  >
                    <Typography.Text
                      type="secondary"
                      style={{ width: 20, flexShrink: 0 }}
                    >
                      {visibleIndex + 1}
                    </Typography.Text>

                    <Typography.Text>{formatHistorySet(set, t)}</Typography.Text>
                  </Flex>
                ))}
            </Flex>

            {(day.isE1rmRecord || day.isVolumeRecord || day.isRecord) && (
              <Flex
                vertical={false}
                align="center"
                justify="flex-start"
                gap={token.paddingXS}
                wrap
                style={{ paddingLeft: token.paddingSM, marginBottom: token.paddingSM }}
              >
                {day.isE1rmRecord && (
                  <Tag color="gold" bordered={false}>
                    {t('exercise.history.badge.e1rmRecord', {
                      value: formatMetricValue(day.e1rm, 'e1rm', t),
                    })}
                  </Tag>
                )}

                {day.isVolumeRecord && (
                  <Tag color="gold" bordered={false}>
                    {t('exercise.history.badge.volumeRecord', {
                      value: formatMetricValue(day.volume, 'volume', t),
                    })}
                  </Tag>
                )}

                {day.isRecord && (
                  <Tag color="gold" bordered={false}>
                    {t('exercise.history.badge.weightRecord', {
                      value: formatMetricValue(day.topWeight, 'weight', t),
                    })}
                  </Tag>
                )}
              </Flex>
            )}
          </Fragment>
        );
      })}
    </Flex>
  );
};
