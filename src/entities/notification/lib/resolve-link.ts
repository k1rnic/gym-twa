import type { NotificationItem } from '../model/types';

/**
 * Резолвит маршрут, куда ведёт клик по уведомлению.
 *
 * Возвращает `null`, если перейти некуда — тогда клик просто отмечает
 * уведомление прочитанным.
 *
 * @param viewerGymerId — gymer_id текущего пользователя (для ссылок на тренировки,
 *   когда бэкенд не отдаёт gymer_id в payload).
 *
 * @todo Профиль тренера: страница `/profile/masters/:masterId` сейчас ищет
 *   мастера по `master_id` (см. `pages/master-by-id.tsx`). Если перейдём на
 *   `user_id` — поправить здесь и в `master-by-id.tsx`.
 */
export const resolveNotificationLink = (
  item: NotificationItem,
  viewerGymerId?: number,
): string | null => {
  const { payload, sender_user } = item;

  switch (item.notification_type) {
    case 'workout_assigned':
    case 'workout_completed': {
      const taskGroupId = payload?.task_group_id;
      const gymerId = sender_user?.gymer?.gymer_id ?? viewerGymerId;

      if (!taskGroupId || !gymerId) return null;

      const status =
        item.notification_type === 'workout_completed'
          ? 'finished'
          : 'planned';

      return `/workouts/${gymerId}/${status}/${taskGroupId}`;
    }

    case 'join_request': {
      // Роут `/profile/gymmers/:userId` ждёт именно user_id.
      const userId = sender_user?.user_id;

      return userId ? `/profile/gymmers/${userId}` : null;
    }

    case 'join_request_accepted':
    case 'join_request_rejected':
    case 'master_terminated_relationship': {
      const masterId = sender_user?.master?.master_id;

      return masterId ? `/profile/masters/${masterId}` : null;
    }

    case 'gymer_terminated_relationship': {
      // Роут `/profile/gymmers/:userId` ждёт именно user_id.
      const userId = sender_user?.user_id;

      return userId ? `/profile/gymmers/${userId}` : null;
    }

    default:
      return null;
  }
};
