import type { NotificationKind } from '../model/types';
import {
  BarbellIcon,
  CheckCircleIcon,
  IconProps,
  UserMinusIcon,
  UserPlusIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { ComponentType } from 'react';

export type NotificationTone = 'primary' | 'success' | 'error' | 'default';

export type NotificationMeta = {
  icon: ComponentType<IconProps>;
  /** ключ шаблона в секции `notifications.types` */
  i18nKey: string;
  tone: NotificationTone;
};

export const notificationMeta: Record<NotificationKind, NotificationMeta> = {
  join_request: {
    icon: UserPlusIcon,
    i18nKey: 'notifications.types.joinRequest',
    tone: 'primary',
  },
  workout_assigned: {
    icon: BarbellIcon,
    i18nKey: 'notifications.types.workoutAssigned',
    tone: 'primary',
  },
  workout_completed: {
    icon: CheckCircleIcon,
    i18nKey: 'notifications.types.workoutCompleted',
    tone: 'success',
  },
  join_request_accepted: {
    icon: CheckCircleIcon,
    i18nKey: 'notifications.types.joinRequestAccepted',
    tone: 'success',
  },
  join_request_rejected: {
    icon: XCircleIcon,
    i18nKey: 'notifications.types.joinRequestRejected',
    tone: 'error',
  },
  master_terminated_relationship: {
    icon: UserMinusIcon,
    i18nKey: 'notifications.types.masterTerminatedRelationship',
    tone: 'default',
  },
  gymer_terminated_relationship: {
    icon: UserMinusIcon,
    i18nKey: 'notifications.types.gymerTerminatedRelationship',
    tone: 'default',
  },
};

export const notificationToneColors: Record<
  NotificationTone,
  'colorPrimary' | 'colorSuccess' | 'colorError' | 'colorTextSecondary'
> = {
  primary: 'colorPrimary',
  success: 'colorSuccess',
  error: 'colorError',
  default: 'colorTextSecondary',
};
