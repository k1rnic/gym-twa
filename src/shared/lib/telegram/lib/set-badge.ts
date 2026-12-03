type TelegramBadgeApi = {
  setBadge?: (value: string | number) => void;
};

const getTelegramWebApp = () => {
  const telegram = (
    window as unknown as { Telegram?: { WebApp?: TelegramBadgeApi } }
  ).Telegram;

  return telegram?.WebApp;
};

/**
 * Нативный бейдж Telegram на иконке чата.
 *
 * В `@tma.js/sdk` нет feature `badge`, поэтому обращаемся к сырому API
 * клиента и молча ничего не делаем, если он недоступен.
 */
export const setAppBadge = (count: number) => {
  const webApp = getTelegramWebApp();

  if (!webApp?.setBadge) return;

  try {
    webApp.setBadge(count > 0 ? count : '');
  } catch (error) {
    console.warn('Failed to set Telegram badge', error);
  }
};
