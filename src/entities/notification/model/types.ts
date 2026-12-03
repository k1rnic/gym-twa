import type { NotificationType, User } from '@/shared/api';

/**
 * Типы уведомлений, приходящие с бэкенда.
 *
 * Используем сгенерированный `NotificationType` из `@/shared/api`.
 * Для удобства работы на фронте маппим в строковые литералы.
 */
export type NotificationKind =
  | 'join_request'
  | 'workout_assigned'
  | 'workout_completed'
  | 'join_request_accepted'
  | 'join_request_rejected'
  | 'master_terminated_relationship'
  | 'gymer_terminated_relationship';

/** Маппинг backend enum → frontend kind. */
export const mapNotificationKind = (
  type: NotificationType,
  payload?: { status?: string } | null,
): NotificationKind => {
  switch (type) {
    case 'join_request':
      return 'join_request';
    case 'task_group_planned':
      return 'workout_assigned';
    case 'task_group_finished':
      return 'workout_completed';
    case 'close_join_request':
      return payload?.status === 'accepted'
        ? 'join_request_accepted'
        : 'join_request_rejected';
    case 'master_terminated_relationship':
      return 'master_terminated_relationship';
    case 'gymer_terminated_relationship':
      return 'gymer_terminated_relationship';
    default:
      return 'join_request'; // fallback
  }
};

/**
 * Контекст уведомления: ссылки на связанные сущности.
 *
 * Бэкенд отдаёт только `task_group_id` для workout-уведомлений
 * и `status` для close_join_request.
 */
export type NotificationPayload = {
  /** id тренировки (task_group) */
  task_group_id?: number;
  /** статус решения по заявке (для close_join_request) */
  status?: 'accepted' | 'rejected';
};

export type NotificationItem = {
  notification_id: number;
  /** frontend kind, mapped from backend `NotificationType` */
  notification_type: NotificationKind;
  recipient: number;
  sender: number;
  is_read: boolean;
  /** ISO-8601 */
  created_dttm: string;
  /** зарезервировано бэком, текст собирается на фронте */
  message?: string | null;
  payload?: NotificationPayload | null;
  sender_user?: User | null;
};

export type NotificationCounts = {
  /** все непрочитанные уведомления, включая заявки */
  unread: number;
};

/**
 * `feed` — вся лента уведомлений (все типы).
 * `requests` — только непрочитанные заявки (JoinRequest).
 */
export type NotificationScope = 'feed' | 'requests';

export type ListNotificationsParams = {
  scope: NotificationScope;
  limit?: number;
  offset?: number;
  /** переопределяет фильтр, который задаёт scope */
  isRead?: boolean;
};

/** Страница уведомлений, как её отдаёт бэкенд. */
export type NotificationPage = {
  items: NotificationItem[];
  total: number;
  limit: number;
  skip: number;
};

/**
 * Контракт домена уведомлений, который фронт запрашивает у бэкенда.
 */
export type NotificationApi = {
  /** GET /gym/notification/recipient/{user_id}/unread_count */
  getCounts(userId: number): Promise<NotificationCounts>;
  /** GET /gym/notification/recipient/{user_id}?is_read&notification_type&limit&skip */
  list(
    userId: number,
    params: ListNotificationsParams,
  ): Promise<NotificationPage>;
  /** PUT /gym/notification/mark_as_read/ { notification_ids: [...] } */
  markRead(notificationId: number): Promise<void>;
  /** PUT /gym/notification/mark_as_read/ { notification_ids: [...] } (batch) */
  markAllRead(userId: number): Promise<void>;
  /** POST /gym/notification/join_master */
  sendJoinRequest(params: {
    sender: number;
    recipient: number;
  }): Promise<void>;
  /** POST /gym/notification/close_join_request/{id}?accept_flg= */
  respondToJoinRequest(
    notificationId: number,
    accept: boolean,
  ): Promise<void>;
};

export type NotificationGroupKey = 'today' | 'yesterday' | 'earlier';

export type NotificationGroup = {
  key: NotificationGroupKey;
  items: NotificationItem[];
};
