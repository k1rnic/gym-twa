import { useSyncExternalStore } from 'react';

import { notificationService } from '../lib/notification-service';

export const useNotifications = () => {
  const snapshot = useSyncExternalStore(
    notificationService.subscribe,
    notificationService.getSnapshot,
    notificationService.getSnapshot,
  );

  return {
    ...snapshot,
    loadFeed: notificationService.loadFeed,
    refreshFeed: notificationService.refreshFeed,
    loadMore: notificationService.loadMore,
    loadCounts: notificationService.loadCounts,
    markRead: notificationService.markRead,
    markAllRead: notificationService.markAllRead,
  };
};
