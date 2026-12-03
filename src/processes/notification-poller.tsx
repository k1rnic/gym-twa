import { NOTIFICATION_POLL_INTERVAL_MS, notificationModel } from '@/entities/notification';
import { setAppBadge } from '@/shared/lib/telegram';
import { useEffect } from 'react';

/**
 * Периодически опрашивает счётчики уведомлений и обновляет
 * нативный бейдж Telegram. В свёрнутом приложении опрос не идёт.
 */
export const NotificationPoller = () => {
  const { loadCounts, unread } = notificationModel.useNotifications();

  useEffect(() => {
    let timer: number | undefined;

    const stop = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };

    const start = () => {
      stop();
      timer = window.setInterval(() => {
        void loadCounts();
      }, NOTIFICATION_POLL_INTERVAL_MS);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop();
        return;
      }

      void loadCounts();
      start();
    };

    void loadCounts();

    if (!document.hidden) {
      start();
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadCounts]);

  useEffect(() => {
    setAppBadge(unread);
  }, [unread]);

  return null;
};
