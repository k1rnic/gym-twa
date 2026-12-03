import { useWorkoutPermissions, workoutModel } from '@/entities/workout';
import { usePublishWorkout } from '@/features/publish-workout';
import { Api, TaskGroupStatus } from '@/shared/api';
import { notify } from '@/shared/lib/notification';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { FloatButton } from '@/shared/ui/float-button';
import { PageLayout } from '@/shared/ui/page-layout';
import { SectionTitle } from '@/shared/ui/section-title';
import { WorkoutExerciseList } from '@/widgets/workout-exercise-list';
import { PauseIcon, PlayIcon } from '@phosphor-icons/react';
import { Button, Form, Input } from 'antd';
import i18next from 'i18next';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { redirect, useRevalidator } from 'react-router';
import { Route } from './+types/workout-by-id';

type FormValues = workoutModel.Workout;

export const clientLoader = async ({ params }: Route.ClientLoaderArgs) => {
  const workout = await Api.taskGroup
    .taskGroupById(+params.wId)
    .catch(() => null);

  if (!workout) {
    notify.error(i18next.t('training.workoutNotFound'));
    throw redirect(`/workouts/${params.gId}/${params.status}`);
  }

  return workout;
};

const Page = ({ loaderData: workout }: Route.ComponentProps) => {
  const { t } = useTranslation();

  const { revalidate } = useRevalidator();

  const { token } = useTheme();

  const permissions = useWorkoutPermissions(workout!);
  const publish = usePublishWorkout(workout!);

  const [form] = Form.useForm<FormValues>();

  const initialData = useMemo<DeepPartial<FormValues>>(
    () => ({ ...workout }),
    [workout],
  );

  const changeWorkoutStatus = async (status: TaskGroupStatus) => {
    try {
      await Api.taskGroup.updateTaskGroupStatus(workout!.task_group_id, {
        status,
      });
      revalidate();
    } catch (e) {
      console.error(e);
    }
  };

  const startWorkout = () => changeWorkoutStatus(TaskGroupStatus.Running);
  const finishWorkout = () => changeWorkoutStatus(TaskGroupStatus.Finished);

  const submitChanges = async () => {
    try {
      const changed = form.getFieldValue('title') !== workout?.title;

      if (changed) {
        await Api.taskGroup.updateTaskGroupTitle(workout!.task_group_id, {
          title: form.getFieldValue('title') || t('training.titleFallback'),
        });
        revalidate();
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    return () => {
      submitChanges();
    };
  }, []);

  return (
    <PageLayout>
      {workout && (
        <Flex
          height="100%"
          style={{ overflow: 'hidden', position: 'relative' }}
        >
          <Form<FormValues>
            form={form}
            initialValues={initialData}
            size="middle"
            disabled={!permissions.modifyWorkout}
          >
            <Form.Item<FormValues> name="title" label={t('exercise.name')}>
              <Input
                style={{ width: '100%' }}
                placeholder={t('training.titlePlaceholder')}
                size="large"
              />
            </Form.Item>
          </Form>

          <Flex flex={1} gap={token.paddingXS} style={{ overflow: 'hidden' }}>
            <SectionTitle>{t('training.exercisesSection')}</SectionTitle>
            <WorkoutExerciseList
              w={workout}
              data={workout.tasks ?? []}
              groups={workout.groups ?? []}
              reorderEnabled={permissions.isOwner || permissions.isGymmer}
              canModifyWorkout={permissions.modifyWorkout}
            />
          </Flex>

          {publish.canPublish && (
            <Button
              type="primary"
              size="large"
              block
              loading={publish.loading}
              onClick={publish.publish}
              style={{ flexShrink: 0 }}
            >
              {t('training.publish')}
            </Button>
          )}

          <FloatButton
            icon={<PlayIcon weight="fill" />}
            hidden={!permissions.runWorkout}
            onClick={startWorkout}
          />

          <FloatButton
            danger
            icon={<PauseIcon weight="fill" />}
            hidden={!permissions.finishWorkout}
            onClick={finishWorkout}
          />
        </Flex>
      )}
    </PageLayout>
  );
};

export default Page;
