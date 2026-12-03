import { notificationService } from '@/entities/notification';

/**
 * Принимает или отклоняет заявку на прикрепление.
 */
export const respondToJoinRequest = async (
  notificationId: number,
  accept: boolean,
) => {
  await notificationService.respondToJoinRequest(notificationId, accept);
};
