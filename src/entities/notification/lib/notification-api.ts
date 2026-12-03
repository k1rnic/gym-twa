import { Api } from '@/shared/api';
import type { NotificationType, NotificationUserResponse } from '@/shared/api';

import type {
  NotificationApi,
  NotificationItem,
  NotificationPayload,
} from '../model/types';
import { mapNotificationKind } from '../model/types';

const PAGE_LIMIT = 100;

/** Маппим backend item → frontend item. */
const mapBackendItem = (item: NotificationUserResponse): NotificationItem => {
  const payload = item.payload as NotificationPayload | null | undefined;

  return {
    notification_id: item.notification_id,
    notification_type: mapNotificationKind(item.notification_type, payload),
    recipient: item.recipient,
    sender: item.sender,
    is_read: item.is_read,
    created_dttm: item.created_dttm,
    message: item.message,
    payload: payload ?? null,
    sender_user: item.sender_user,
  };
};

/**
 * Адаптер к настоящему бэкенду.
 *
 * Все методы реализованы через сгенерированный клиент `Api.notification`.
 */
export const notificationApi: NotificationApi = {
  getCounts: async (userId) => {
    const unread = await Api.notification.recipientUnreadCount(userId);

    return { unread };
  },

  list: async (userId, { scope, limit = 20, offset = 0, isRead }) => {
    const is_read = isRead ?? (scope === 'requests' ? false : undefined);
    const notification_type =
      scope === 'requests' ? ('join_request' as NotificationType) : undefined;

    const resp = await Api.notification.recipientNotification(userId, {
      is_read,
      notification_type,
      limit,
      skip: offset,
    });

    return {
      items: resp.items.map(mapBackendItem),
      total: resp.total,
      limit: resp.limit,
      skip: resp.skip,
    };
  },

  markRead: async (notificationId) => {
    await Api.notification.markAsRead({
      notification_ids: [notificationId],
    });
  },

  markAllRead: async (userId) => {
    // Отдельного endpoint "read all" на бэке нет: собираем все
    // непрочитанные id постранично и помечаем их батчем mark_as_read.
    const ids: number[] = [];
    let skip = 0;

    for (;;) {
      const page = await notificationApi.list(userId, {
        scope: 'feed',
        isRead: false,
        limit: PAGE_LIMIT,
        offset: skip,
      });

      ids.push(...page.items.map((item) => item.notification_id));
      skip += page.items.length;

      if (page.items.length === 0 || skip >= page.total) break;
    }

    for (let i = 0; i < ids.length; i += PAGE_LIMIT) {
      await Api.notification.markAsRead({
        notification_ids: ids.slice(i, i + PAGE_LIMIT),
      });
    }
  },

  sendJoinRequest: async ({ sender, recipient }) => {
    await Api.notification.joinMasterRequest({ sender, recipient });
  },

  respondToJoinRequest: async (notificationId, accept) => {
    await Api.notification.closeJoinRequest(notificationId, {
      accept_flg: accept,
    });
  },
};
