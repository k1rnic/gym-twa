import { notificationApi } from '@/entities/notification';

/**
 * Отправляет заявку на прикрепление к тренеру.
 */
export const sendJoinRequest = async (params: {
  sender: number;
  recipient: number;
}) => {
  await notificationApi.sendJoinRequest(params);
};
