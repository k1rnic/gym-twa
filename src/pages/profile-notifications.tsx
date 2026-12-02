import {
  NotificationItem,
  notificationModel,
  NOTIFICATION_POLL_INTERVAL_MS,
  resolveNotificationLink,
} from '@/entities/notification';
import { viewerModel } from '@/entities/viewer';
import { useViewport } from '@/shared/lib/telegram';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { PageLayout } from '@/shared/ui/page-layout';
import { NotificationList } from '@/widgets/notification-list';
import { Button } from 'antd';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

export default function Page() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useTheme();
  const { contentSafeAreaInsetTop } = useViewport();
  const viewer = viewerModel.useViewer();

  const {
    feed,
    feedLoading,
    feedHasMore,
    feedLoadingMore,
    unread,
    loadFeed,
    refreshFeed,
    loadMore,
    markRead,
    markAllRead,
  } = notificationModel.useNotifications();

  useEffect(() => {
    loadFeed();

    // Поллинг тихо мёржит первую страницу, не сбрасывая прокрутку.
    const timer = window.setInterval(() => {
      refreshFeed();
    }, NOTIFICATION_POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [loadFeed, refreshFeed]);

  const handleSelect = (item: NotificationItem) => {
    const link = resolveNotificationLink(item, viewer.gymer?.gymer_id);

    // Отмечаем прочитанным в фоне: переход не должен ждать ответа API.
    void markRead(item.notification_id);

    if (link) {
      navigate(link);
    }
  };

  return (
    <PageLayout contentStyle={{ padding: 0 }}>
      <Flex
        height="100%"
        gap={token.paddingSM}
        style={{ paddingBottom: token.padding }}
      >
        <Flex
          vertical={false}
          justify="flex-end"
          px={token.padding}
          style={{ paddingTop: token.padding }}
        >
          <Button
            type="text"
            size="small"
            disabled={!unread}
            style={{
              color: unread ? token.colorInfo : token.colorTextDisabled,
            }}
            onClick={() => markAllRead()}
          >
            {t('notifications.markAllRead')}
          </Button>
        </Flex>

        <Flex flex={1} px={token.padding} style={{ overflow: 'hidden' }}>
          <NotificationList
            items={feed}
            loading={feedLoading}
            hasMore={feedHasMore}
            loadingMore={feedLoadingMore}
            onLoadMore={loadMore}
            onSelect={handleSelect}
          />
        </Flex>
      </Flex>
    </PageLayout>
  );
}
