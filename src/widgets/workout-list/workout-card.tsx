import { ExerciseAvatar } from '@/entities/exercise';
import { UserAvatar } from '@/entities/user';
import { workoutModel } from '@/entities/workout';
import { useCopyWorkoutAction } from '@/features/copy-workout';
import { useDeleteWorkoutAction } from '@/features/delete-workout';
import { usePublishWorkout } from '@/features/publish-workout';
import { TaskGroupStatus } from '@/shared/api';
import { formatDateTimeLong } from '@/shared/lib/date';
import { useTheme } from '@/shared/lib/theme';
import { CardListItem } from '@/shared/ui/card-list';
import { Flex } from '@/shared/ui/flex';
import { List, ListItem } from '@/shared/ui/list';

import { CardProps, Tag, Typography } from 'antd';
import { ItemType } from 'antd/es/menu/interface';
import { MenuProps } from 'antd/lib';
import { PaperPlaneTiltIcon } from '@phosphor-icons/react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { resolveWorkoutDate } from './lib/group-by-month';

export type WorkoutCardProps = {
  id: Exclude<React.Key, bigint>;
  workout: workoutModel.Workout;
  collapsible?: boolean;
  collapsed?: boolean;
  showFinishedAt?: boolean;
  onClick?: () => void;
} & Pick<CardProps, 'style'>;

export const WorkoutCard = (props: WorkoutCardProps) => {
  const navigate = useNavigate();
  const { token } = useTheme();
  const { t } = useTranslation();

  const {
    id,
    workout: w,
    collapsible,
    collapsed = true,
    showFinishedAt,
    style,
    onClick,
  } = props;

  const taskCount = w.tasks?.length ?? 0;

  const copyAction = useCopyWorkoutAction(w, 'copy');
  const deleteAction = useDeleteWorkoutAction(w, 'delete');
  const publish = usePublishWorkout(w);

  const publishAction = useMemo<ItemType>(
    () =>
      publish.canPublish
        ? {
            key: 'publish',
            label: t('training.publish'),
            icon: <PaperPlaneTiltIcon />,
            disabled: publish.loading,
            onClick: publish.publish,
          }
        : null,
    [publish.canPublish, publish.loading, publish.publish, t],
  );

  const actions = useMemo<MenuProps['items']>(
    () => [publishAction, copyAction, deleteAction],
    [publishAction, copyAction, deleteAction],
  );

  const goToWorkoutExercise = (ex: workoutModel.WorkoutExercise) => {
    navigate(`${w.task_group_id}/${ex.task_id}`);
  };

  const avatar = w.owner && (
    <UserAvatar size="small" user={w.owner} compact={false} />
  );

  const description = (
    <Flex vertical align="flex-start" gap={token.paddingXXS}>
      <span>
        {`${taskCount} ${t('training.exercises', {
          count: taskCount,
        })}`}
      </span>

      {w.status === TaskGroupStatus.Draft && (
        <Tag color="warning" style={{ marginInlineEnd: 0 }}>
          {t('training.draft')}
        </Tag>
      )}
    </Flex>
  );

  const footer = showFinishedAt ? (
    <Flex
      vertical={false}
      justify="space-between"
      align="center"
      gap={token.paddingXS}
    >
      {avatar}

      <Typography.Text
        type="secondary"
        style={{ fontSize: token.fontSizeSM, textAlign: 'right' }}
      >
        {formatDateTimeLong(resolveWorkoutDate(w))}
      </Typography.Text>
    </Flex>
  ) : (
    avatar
  );

  return (
    <CardListItem
      id={id}
      title={w.title ?? t('training.titleFallback')}
      description={description}
      actions={actions}
      collapsed={collapsed}
      collapsible={collapsible}
      style={style}
      footer={footer}
      onClick={onClick}
    >
      <List
        items={w.tasks ?? []}
        itemKey="task_id"
        variant="simple"
        size="small"
        emptyText={t('training.emptyExercises')}
        renderItem={(task) => (
          <ListItem
            avatar={<ExerciseAvatar exercise={task.exercise!} size="default" />}
            header={task.exercise?.exercise_name}
            onClick={() => goToWorkoutExercise(task)}
          />
        )}
      />
    </CardListItem>
  );
};
