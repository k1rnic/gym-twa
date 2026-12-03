import {
  NotificationItem,
  getNotificationTimeFormat,
  notificationMeta,
  notificationToneColors,
} from '@/entities/notification';
import { UserAvatar, formatUserFullName } from '@/entities/user';
import {
  formatDateTimeShort,
  formatRelativeTime,
  formatTime,
} from '@/shared/lib/date';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import { ListItem } from '@/shared/ui/list';
import { Typography } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './notification-list-item.module.css';

/** Место под иконку типа уведомления справа. */
const ICON_SPACE = 44;

export type NotificationListItemProps = {
  item: NotificationItem;
  onClick?: (item: NotificationItem) => void;
};

export const NotificationListItem = ({
  item,
  onClick,
}: NotificationListItemProps) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const meta = notificationMeta[item.notification_type];

  const senderName =
    (item.sender_user ? formatUserFullName(item.sender_user) : '') ||
    t('common.unknownName');

  const text = useMemo(
    () => t(meta.i18nKey, { name: senderName }),
    [meta.i18nKey, senderName, t],
  );

  const time = useMemo(() => {
    const date = new Date(item.created_dttm);

    switch (getNotificationTimeFormat(date)) {
      case 'time':
        return formatTime(date);
      case 'dateTime':
        return formatDateTimeShort(date);
      case 'relative':
      default:
        return formatRelativeTime(date);
    }
  }, [item.created_dttm]);

  const toneColor = token[notificationToneColors[meta.tone]];

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <ListItem
        avatar={
          item.sender_user ? (
            <Flex style={{ position: 'relative' }}>
              <UserAvatar size="large" user={item.sender_user} />

              {!item.is_read && (
                <span
                  className={styles.badge}
                  style={{ boxShadow: `0 0 0 2px ${token.colorBgLayout}` }}
                />
              )}
            </Flex>
          ) : undefined
        }
        header={
          <Typography.Text strong={!item.is_read}>{text}</Typography.Text>
        }
        description={<Typography.Text type="secondary">{time}</Typography.Text>}
        style={{ paddingRight: ICON_SPACE }}
        onClick={() => onClick?.(item)}
      />

      <Flex
        align="center"
        justify="center"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          right: token.paddingSM,
          pointerEvents: 'none',
        }}
      >
        <meta.icon size={26} color={toneColor} weight="fill" />
      </Flex>
    </div>
  );
};
