import { viewerModel } from '@/entities/viewer';

import type { NotificationItem } from '../model/types';
import { notificationApi } from './notification-api';

const PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export type NotificationSnapshot = {
  /** лента уведомлений */
  feed: NotificationItem[];
  /** общее количество уведомлений в ленте (для пагинации) */
  feedTotal: number;
  /** есть ли ещё страницы в ленте */
  feedHasMore: boolean;
  /** количество непрочитанных уведомлений */
  unread: number;
  /** количество заявок, по которым ещё не принято решение */
  pendingRequests: number;
  feedLoading: boolean;
  feedLoadingMore: boolean;
  feedLoaded: boolean;
};

let snapshot: NotificationSnapshot = {
  feed: [],
  feedTotal: 0,
  feedHasMore: false,
  unread: 0,
  pendingRequests: 0,
  feedLoading: false,
  feedLoadingMore: false,
  feedLoaded: false,
};

const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

const setSnapshot = (patch: Partial<NotificationSnapshot>) => {
  snapshot = { ...snapshot, ...patch };
  emit();
};

const currentUserId = () => viewerModel.getViewerState()?.user_id;

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => snapshot;

const loadCounts = async () => {
  const userId = currentUserId();

  if (!userId) return;

  try {
    // Бэкенд отдаёт только общее число непрочитанных.
    // pendingRequests считаем отдельным запросом заявок.
    const [counts, requests] = await Promise.all([
      notificationApi.getCounts(userId),
      notificationApi.list(userId, {
        scope: 'requests',
        limit: MAX_PAGE_SIZE,
      }),
    ]);

    setSnapshot({
      unread: counts.unread,
      pendingRequests: requests.total,
    });
  } catch (error) {
    console.error('Failed to load notification counts', error);
  }
};

/** Загружает первую страницу ленты, сбрасывая предыдущее состояние. */
const loadFeed = async () => {
  const userId = currentUserId();

  if (!userId) return;

  setSnapshot({ feedLoading: true });

  try {
    const page = await notificationApi.list(userId, {
      scope: 'feed',
      limit: PAGE_SIZE,
      offset: 0,
    });

    setSnapshot({
      feed: page.items,
      feedTotal: page.total,
      feedHasMore: page.items.length < page.total,
      feedLoaded: true,
    });
  } catch (error) {
    console.error('Failed to load notifications feed', error);
  } finally {
    setSnapshot({ feedLoading: false });
  }
};

/**
 * Тихое обновление ленты (для поллинга): тянет первую страницу
 * и мёржит её с уже загруженными, не сбрасывая прокрутку.
 */
const refreshFeed = async () => {
  const userId = currentUserId();

  if (!userId || !snapshot.feedLoaded) return;

  try {
    const limit = Math.min(
      Math.max(PAGE_SIZE, snapshot.feed.length),
      MAX_PAGE_SIZE,
    );

    const page = await notificationApi.list(userId, {
      scope: 'feed',
      limit,
      offset: 0,
    });

    const freshIds = new Set(page.items.map((item) => item.notification_id));

    const merged = [
      ...page.items,
      ...snapshot.feed.filter((item) => !freshIds.has(item.notification_id)),
    ];

    setSnapshot({
      feed: merged,
      feedTotal: page.total,
      feedHasMore: merged.length < page.total,
    });
  } catch (error) {
    console.error('Failed to refresh notifications feed', error);
  }
};

/** Догружает следующую страницу ленты (infinite scroll). */
const loadMore = async () => {
  const userId = currentUserId();

  if (
    !userId ||
    !snapshot.feedHasMore ||
    snapshot.feedLoadingMore ||
    snapshot.feedLoading
  ) {
    return;
  }

  setSnapshot({ feedLoadingMore: true });

  try {
    const page = await notificationApi.list(userId, {
      scope: 'feed',
      limit: PAGE_SIZE,
      offset: snapshot.feed.length,
    });

    // Дедупликация на случай, если наверх прилетели новые уведомления.
    const existingIds = new Set(
      snapshot.feed.map((item) => item.notification_id),
    );

    const nextFeed = [
      ...snapshot.feed,
      ...page.items.filter((item) => !existingIds.has(item.notification_id)),
    ];

    setSnapshot({
      feed: nextFeed,
      feedTotal: page.total,
      feedHasMore: nextFeed.length < page.total,
    });
  } catch (error) {
    console.error('Failed to load more notifications', error);
  } finally {
    setSnapshot({ feedLoadingMore: false });
  }
};

const markRead = async (notificationId: number) => {
  const userId = currentUserId();

  if (!userId) return;

  setSnapshot({
    feed: snapshot.feed.map((item) =>
      item.notification_id === notificationId
        ? { ...item, is_read: true }
        : item,
    ),
  });

  try {
    await notificationApi.markRead(notificationId);
  } catch (error) {
    console.error('Failed to mark notification as read', error);
  } finally {
    await loadCounts();
  }
};

const markAllRead = async () => {
  const userId = currentUserId();

  if (!userId) return;

  setSnapshot({
    feed: snapshot.feed.map((item) => ({ ...item, is_read: true })),
  });

  try {
    await notificationApi.markAllRead(userId);
  } catch (error) {
    console.error('Failed to mark all notifications as read', error);
  } finally {
    await loadCounts();
  }
};

const respondToJoinRequest = async (
  notificationId: number,
  accept: boolean,
) => {
  try {
    await notificationApi.respondToJoinRequest(notificationId, accept);
  } finally {
    await loadCounts();
  }
};

export const notificationService = {
  subscribe,
  getSnapshot,
  loadFeed,
  refreshFeed,
  loadMore,
  loadCounts,
  markRead,
  markAllRead,
  respondToJoinRequest,
};
