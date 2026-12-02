import type {
  NotificationGroup,
  NotificationGroupKey,
  NotificationItem,
} from '../model/types';

const DAY_MS = 86_400_000;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const sortGroup = (items: NotificationItem[]) =>
  [...items].sort(
    (a, b) =>
      Number(a.is_read) - Number(b.is_read) ||
      new Date(b.created_dttm).getTime() - new Date(a.created_dttm).getTime(),
  );

/**
 * Определяет, к какой группе относится дата: сегодня, вчера или раньше.
 */
export const getNotificationDateGroup = (
  date: Date,
  now: Date = new Date(),
): NotificationGroupKey => {
  const timestamp = date.getTime();
  const todayStart = startOfDay(now);
  const yesterdayStart = todayStart - DAY_MS;

  if (timestamp >= todayStart) return 'today';
  if (timestamp >= yesterdayStart) return 'yesterday';

  return 'earlier';
};

/**
 * Формат времени под группу: сегодня — относительный, вчера — точное время,
 * раньше — дата и время.
 */
export const getNotificationTimeFormat = (
  date: Date,
  now: Date = new Date(),
): 'relative' | 'time' | 'dateTime' => {
  switch (getNotificationDateGroup(date, now)) {
    case 'today':
      return 'relative';
    case 'yesterday':
      return 'time';
    case 'earlier':
    default:
      return 'dateTime';
  }
};

/**
 * Раскладывает ленту по группам: сегодня / вчера / раньше.
 * Внутри группы непрочитанные идут первыми.
 */
export const groupNotifications = (
  items: NotificationItem[],
  now: Date = new Date(),
): NotificationGroup[] => {
  const buckets: Record<NotificationGroupKey, NotificationItem[]> = {
    today: [],
    yesterday: [],
    earlier: [],
  };

  items.forEach((item) => {
    buckets[getNotificationDateGroup(new Date(item.created_dttm), now)].push(
      item,
    );
  });

  return (['today', 'yesterday', 'earlier'] as const)
    .filter((key) => buckets[key].length > 0)
    .map((key) => ({ key, items: sortGroup(buckets[key]) }));
};
