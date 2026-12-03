import styles from './notification-dot.module.css';

export type NotificationDotProps = {
  visible: boolean;
};

/**
 * Точка-индикатор непрочитанных уведомлений.
 * Позиционируется относительно родителя (родитель должен быть `relative`).
 */
export const NotificationDot = ({ visible }: NotificationDotProps) => {
  if (!visible) return null;

  return <span className={styles.dot} />;
};
