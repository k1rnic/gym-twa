import i18next from 'i18next';

type SortOrder = 'asc' | 'desc';

const DATE_LOCALES: Record<string, string> = {
  ru: 'ru-RU',
  en: 'en-US',
};

const createDateSorter =
  <T, K extends keyof T>(field: K, order: SortOrder = 'desc') =>
  (a: T, b: T) => {
    const diff =
      new Date(a[field] as string).getTime() -
      new Date(b[field] as string).getTime();

    return order === 'asc' ? diff : -diff;
  };

export const sortByCreated = <T extends { create_dttm: string }>(
  order: SortOrder = 'desc',
) => createDateSorter<T, 'create_dttm'>('create_dttm', order);

export const sortByUpdated = <T extends { update_dttm: string }>(
  order: SortOrder = 'desc',
) => createDateSorter<T, 'update_dttm'>('update_dttm', order);

const resolveDateLocale = () => {
  const language = i18next.resolvedLanguage || i18next.language;
  return DATE_LOCALES[language] ?? language;
};

const toValidDate = (maybeDate: string | null | Date) => {
  if (!maybeDate) {
    return null;
  }

  const date = typeof maybeDate === 'string' ? new Date(maybeDate) : maybeDate;

  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (
  maybeDate: string | null | Date,
  format: 'date' | 'datetime' | 'time' = 'date',
) => {
  const locale = resolveDateLocale();

  if (!maybeDate) {
    return i18next.t('common.invalidDate');
  }

  const date = typeof maybeDate === 'string' ? new Date(maybeDate) : maybeDate;

  if (format === 'date') {
    return date.toLocaleDateString(locale);
  }
  if (format === 'datetime') {
    return date.toLocaleString(locale);
  }
  if (format === 'time') {
    return date.toLocaleTimeString(locale);
  }
};

export const formatDateTimeLong = (maybeDate: string | null | Date) => {
  const date = toValidDate(maybeDate);

  if (!date) {
    return i18next.t('common.invalidDate');
  }

  return new Intl.DateTimeFormat(resolveDateLocale(), {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
};

/**
 * Относительное время: «5 минут назад», «вчера», «3 дня назад».
 * Для дат старше недели возвращает абсолютную дату.
 */
export const formatRelativeTime = (
  maybeDate: string | null | Date,
  now: Date = new Date(),
) => {
  const date = toValidDate(maybeDate);

  if (!date) {
    return i18next.t('common.invalidDate');
  }

  const diffMinutes = Math.round((now.getTime() - date.getTime()) / 60_000);

  if (diffMinutes < 1) {
    return i18next.t('date.justNow');
  }

  if (diffMinutes < 60) {
    return i18next.t('date.minutesAgo', { count: diffMinutes });
  }

  const diffHours = Math.round(diffMinutes / 60);

  if (diffHours < 24) {
    return i18next.t('date.hoursAgo', { count: diffHours });
  }

  const diffDays = Math.round(diffHours / 24);

  if (diffDays < 7) {
    return i18next.t('date.daysAgo', { count: diffDays });
  }

  return formatDate(date, 'date');
};

/**
 * Время без даты: «14:30».
 */
export const formatTime = (maybeDate: string | null | Date) => {
  const date = toValidDate(maybeDate);

  if (!date) {
    return i18next.t('common.invalidDate');
  }

  return new Intl.DateTimeFormat(resolveDateLocale(), {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

/**
 * Короткие дата и время: «4 ноя, 14:30».
 */
export const formatDateTimeShort = (maybeDate: string | null | Date) => {
  const date = toValidDate(maybeDate);

  if (!date) {
    return i18next.t('common.invalidDate');
  }

  const day = new Intl.DateTimeFormat(resolveDateLocale(), {
    day: 'numeric',
    month: 'short',
  }).format(date);

  return `${day}, ${formatTime(date)}`;
};

export const formatMonthYear = (maybeDate: string | null | Date) => {
  const date = toValidDate(maybeDate);

  if (!date) {
    return i18next.t('common.invalidDate');
  }

  return new Intl.DateTimeFormat(resolveDateLocale(), {
    month: 'long',
    year: 'numeric',
  }).format(date);
};
