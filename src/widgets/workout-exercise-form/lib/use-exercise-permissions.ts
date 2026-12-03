import {
  getWorkoutStatus,
  useWorkoutPermissions,
  workoutModel,
} from '@/entities/workout';
import { useMemo } from 'react';

export const useExercisePermissions = (
  workout: workoutModel.Workout,
  exercise: workoutModel.WorkoutExercise,
) => {
  const permissions = useWorkoutPermissions(workout, exercise);
  const workoutStatus = getWorkoutStatus(workout.status);

  const addTaskSet = useMemo(() => {
    if (workoutStatus.isFinished) return false;
    else if (workoutStatus.isPlannedLike) {
      return permissions.isTaskOwner;
    }
    return permissions.isGymmer;
  }, [workoutStatus, permissions.isTaskOwner, permissions.isGymmer]);

  const editSetValues =
    (permissions.isGymmer && workoutStatus.isActive) ||
    (permissions.isTaskOwner && workoutStatus.isPlannedLike);

  return {
    workoutStatus,
    permissions: { ...permissions, addTaskSet, editSetValues },
  };
};
