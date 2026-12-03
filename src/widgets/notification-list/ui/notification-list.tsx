import { NotificationItem, groupNotifications } from '@/entities/notification';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { List } from '@/shared/ui/list';
import { SectionTitle } from '@/shared/ui/section-title';
import { Empty, Spin } from 'antd';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { NotificationListItem } from './notification-list-item';

export type NotificationListProps = {
  items: NotificationItem[];
  loading?: boolean;
  /** есть ли ещё страницы */
  hasMore?: boolean;
  /** идёт догрузка следующей страницы */
  loadingMore?: boolean;
  onLoadMore?: () => void;
  onSelect?: (item: NotificationItem) => void;
};

export const NotificationList = ({
  items,
  loading = false,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  onSelect,
}: NotificationListProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => groupNotifications(items), [items]);

  useEffect(() => {
    if (!hasMore || !onLoadMore) return;

    const root = scrollRef.current;
    const target = sentinelRef.current;

    if (!root || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMore();
        }
      },
      { root, rootMargin: '160px' },
    );

    observer.observe(target);

    return () => observer.disconnect();
    // items.length добавлен, чтобы observer пере-сработал, если после
    // догрузки сентинел всё ещё в зоне видимости (короткая лента).
  }, [hasMore, onLoadMore, items.length]);

  if (!loading && !items.length) {
    return (
      <Flex height="100%" align="center" justify="center">
        <Empty
          description={t('notifications.empty')}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </Flex>
    );
  }

  return (
    <Flex
      ref={scrollRef}
      height="100%"
      style={{ overflowY: 'auto' }}
      gap={token.paddingSM}
    >
      {groups.map((group) => (
        <Flex key={group.key} gap={token.paddingXS}>
          <SectionTitle style={{ margin: 0 }}>
            {t(`notifications.groups.${group.key}`)}
          </SectionTitle>

          <List
            items={group.items}
            itemKey="notification_id"
            variant="contained"
            renderItem={(item) => (
              <NotificationListItem
                item={item}
                onClick={() => onSelect?.(item)}
              />
            )}
          />
        </Flex>
      ))}

      <Flex
        ref={sentinelRef}
        align="center"
        justify="center"
        style={{ minHeight: loadingMore ? 32 : 1 }}
      >
        {loadingMore && <Spin size="small" />}
      </Flex>
    </Flex>
  );
};
