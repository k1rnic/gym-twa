import { Badge } from 'antd';

export type NotificationCountProps = {
  value: number;
  /** максимальное отображаемое число, дальше показывается `99+` */
  max?: number;
};

export const NotificationCount = ({
  value,
  max = 99,
}: NotificationCountProps) => {
  if (!value) return null;

  return <Badge count={value} overflowCount={max} />;
};
