import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { ChartLineUpIcon, ListBulletsIcon } from '@phosphor-icons/react';
import { Select } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  HISTORY_PERIODS,
  HISTORY_PERIOD_LABEL_KEYS,
  type HistoryPeriod,
} from '../lib/history-period';
import type { HistoryViewMode } from '../lib/use-history-view';
import { ExerciseHistorySegmented } from './exercise-history-segmented';
import classes from './exercise-history-toolbar-styles.module.css';

export type ExerciseHistoryToolbarProps = {
  mode: HistoryViewMode;
  onModeChange: (mode: HistoryViewMode) => void;
  period: HistoryPeriod;
  onPeriodChange: (period: HistoryPeriod) => void;
};

/**
 * Keeps the icon centered in the segmented item both ways.
 */
const ModeIcon = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <span
    role="img"
    aria-label={label}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: 1,
      height: '100%',
    }}
  >
    {children}
  </span>
);

export const ExerciseHistoryToolbar = ({
  mode,
  onModeChange,
  period,
  onPeriodChange,
}: ExerciseHistoryToolbarProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  return (
    <Flex
      vertical={false}
      align="center"
      gap={token.paddingSM}
      style={{ flexShrink: 0 }}
    >
      <ExerciseHistorySegmented
        value={mode}
        onChange={(value) => onModeChange(value as HistoryViewMode)}
        options={[
          {
            label: (
              <ModeIcon label={t('exercise.history.mode.list')}>
                <ListBulletsIcon size={18} />
              </ModeIcon>
            ),
            value: 'list',
            title: t('exercise.history.mode.list'),
            className: classes.modeItem,
          },
          {
            label: (
              <ModeIcon label={t('exercise.history.mode.chart')}>
                <ChartLineUpIcon size={18} />
              </ModeIcon>
            ),
            value: 'chart',
            title: t('exercise.history.mode.chart'),
            className: classes.modeItem,
          },
        ]}
      />

      <Select<HistoryPeriod>
        value={period}
        onChange={onPeriodChange}
        options={HISTORY_PERIODS.map((value) => ({
          label: t(HISTORY_PERIOD_LABEL_KEYS[value]),
          value,
        }))}
        style={{ flex: 1, minWidth: 0 }}
      />
    </Flex>
  );
};
