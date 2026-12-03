import { viewerModel } from '@/entities/viewer';
import { workoutModel } from '@/entities/workout';
import { Api, TaskGroupStatus } from '@/shared/api';
import { Flex } from '@/shared/ui/flex';
import { FloatButton } from '@/shared/ui/float-button';
import { WorkoutArchive, WorkoutList } from '@/widgets/workout-list';
import { PlusIcon } from '@phosphor-icons/react';
import { Segmented } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { RouteHandle, useNavigate } from 'react-router';
import { Route } from './+types/workouts';

export const handle: RouteHandle = { root: true };

const FILTERS = [
  { label: 'training.new', value: TaskGroupStatus.Planned },
  { label: 'training.current', value: TaskGroupStatus.Running },
  { label: 'training.archive', value: TaskGroupStatus.Finished },
];

export const clientLoader = async ({ params }: Route.ClientLoaderArgs) => {
  const gymmerId = +params.gId;
  const viewer = viewerModel.getViewerState()!;
  const isMe = viewer.gymer?.gymer_id === gymmerId;
  const status = params.status as TaskGroupStatus;

  const fetchWorkouts = (status: TaskGroupStatus) =>
    Api.taskGroup
      .listTaskGroup({
        gymer_id: gymmerId,
        master_id: isMe ? undefined : viewer.master?.master_id,
        status,
      })
      .catch((): workoutModel.Workout[] => []);

  // The "new" tab shows drafts next to planned workouts, but drafts are
  // visible to their owner only.
  if (status === TaskGroupStatus.Planned) {
    const [planned, drafts] = await Promise.all([
      fetchWorkouts(TaskGroupStatus.Planned),
      fetchWorkouts(TaskGroupStatus.Draft),
    ]);

    const ownDrafts = drafts.filter((w) => w.owner_id === viewer.user_id);

    return [...ownDrafts, ...planned];
  }

  return fetchWorkouts(status);
};

const Page = ({ loaderData: workouts, params }: Route.ComponentProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const viewer = viewerModel.useViewer();
  const status = params.status as TaskGroupStatus;
  const isArchive = status === TaskGroupStatus.Finished;

  const filtersLocalized = useMemo(
    () =>
      FILTERS.map((option) => ({
        ...option,
        label: t(option.label),
      })),
    [t],
  );

  const createWorkout = async () => {
    const data = await Api.taskGroup.createTaskGroup({
      master_id: viewer.master!.master_id!,
      gymer_id: +params.gId,
      title: '',
    });

    navigate(`../${TaskGroupStatus.Planned}/${data.task_group_id}`, {
      relative: 'path',
    });
  };

  const filterWorkouts = (status: TaskGroupStatus) => {
    navigate(`../${status}`, { relative: 'path' });
  };

  return (
    <Flex
      height="100%"
      gap={8}
      style={{ overflowY: 'auto', position: 'relative' }}
    >
      <Segmented
        block
        options={filtersLocalized}
        value={status}
        onChange={filterWorkouts}
      />

      {isArchive ? (
        <WorkoutArchive data={workouts} />
      ) : (
        <WorkoutList reorderEnabled data={workouts} />
      )}

      <FloatButton icon={<PlusIcon />} onClick={createWorkout} />
    </Flex>
  );
};

export default Page;
