import { NotificationDot, notificationModel } from '@/entities/notification';
import { useTheme } from '@/shared/lib/theme';
import { Flex } from '@/shared/ui/flex';
import {
  BarbellIcon,
  IconProps,
  NotepadIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { Segmented } from 'antd';
import { ComponentType, ReactNode, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import styles from './app-toolbar-styles.module.css';

const IconContainer = ({ Icon }: { Icon: ComponentType<IconProps> }) => (
  <Flex>
    <Icon size={24} weight="fill" />
  </Flex>
);

interface Item {
  label: ReactNode;
  value: string;
  className?: string;
}

export type AppToolbarProps = {
  hidden?: boolean;
};

export const AppToolbar = ({ hidden = false }: AppToolbarProps) => {
  const { token } = useTheme();
  const { pathname } = useLocation();

  const { unread, pendingRequests } = notificationModel.useNotifications();

  const isProfileRoute = pathname.startsWith('/profile');
  const hasUnread = unread > 0 || pendingRequests > 0;

  const items: Item[] = useMemo(
    () => [
      {
        value: '/workouts',
        label: <IconContainer Icon={BarbellIcon} />,
        className: styles.segmentedItem,
      },
      {
        value: '/exercises',
        label: <IconContainer Icon={NotepadIcon} />,
        className: styles.segmentedItem,
      },
      {
        value: '/profile',
        label: (
          <Flex align="center" justify="center" style={{ position: 'relative' }}>
            <IconContainer Icon={UserIcon} />
            <NotificationDot visible={hasUnread && !isProfileRoute} />
          </Flex>
        ),
        className: styles.segmentedItem,
      },
    ],
    [hasUnread, isProfileRoute],
  );

  const defaultActiveItem = items[0].value;

  const activeItem = useMemo(
    () => items.find((item) => pathname.startsWith(item.value)),
    [items, pathname],
  );

  const navigate = useNavigate();
  const handleChange = (value: string) => navigate(value);

  return (
    <Flex hidden={hidden} px={token.padding} className={styles.container}>
      <Segmented
        block
        shape="round"
        size="large"
        className={styles.segmented}
        options={items}
        value={activeItem?.value ?? defaultActiveItem}
        onChange={handleChange}
      />
    </Flex>
  );
};
