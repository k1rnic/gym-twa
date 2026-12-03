import { useWorkoutPermissions, workoutModel } from '@/entities/workout';
import { Api, TaskGroupStatus } from '@/shared/api';
import { notify } from '@/shared/lib/notification';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRevalidator } from 'react-router';

export const usePublishWorkout = (w: workoutModel.Workout) => {
  const { t } = useTranslation();
  const { revalidate } = useRevalidator();
  const permissions = useWorkoutPermissions(w);

  const [loading, setLoading] = useState(false);

  const canPublish =
    permissions.isOwner && w.status === TaskGroupStatus.Draft;

  const publish = useCallback(async () => {
    if (loading) return;

    setLoading(true);

    try {
      await Api.taskGroup.publishTaskGroup(w.task_group_id);
      notify.success(t('training.publishSuccess'));
      revalidate();
    } catch (e) {
      console.error(e);
      notify.error(t('training.publishFailed'));
    } finally {
      setLoading(false);
    }
  }, [w.task_group_id, loading, revalidate, t]);

  return { canPublish, publish, loading };
};
